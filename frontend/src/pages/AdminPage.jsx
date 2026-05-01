import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Layers, Users, Star,
  TrendingUp, ShoppingBag, CheckCircle, XCircle,
  Clock, Search, Trash2, Edit, ChevronDown, ChevronUp,
  RefreshCw, Plus, Eye, BarChart2, Activity, Shield,
  AlertTriangle, Filter, X, ArrowUpRight, Sparkles
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import StarRating from '../components/shared/StarRating'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { productsApi, categoriesApi, ratingsApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { isAdmin } from '../lib/config'
import { formatPrice, formatDate, timeAgo, getInitials, truncate } from '../lib/utils'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'ratings', label: 'Ratings', icon: Star },
]

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', variant: 'active' },
  { value: 'sold', label: 'Sold', variant: 'sold' },
  { value: 'inactive', label: 'Inactive', variant: 'inactive' },
]

// ────────── STAT CARD ──────────
function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`glass-card rounded-2xl p-5 border ${color.border} group hover:shadow-${color.shadow} transition-all duration-300`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`h-10 w-10 rounded-xl ${color.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
          <Icon className={`h-5 w-5 ${color.icon}`} />
        </div>
        <ArrowUpRight className={`h-4 w-4 ${color.icon} opacity-0 group-hover:opacity-100 transition-opacity`} />
      </div>
      <div className="font-display font-bold text-3xl text-text-primary mb-0.5">{value}</div>
      <div className="text-sm text-text-secondary">{label}</div>
      {sub && <div className={`text-xs mt-1 ${color.icon}`}>{sub}</div>}
    </motion.div>
  )
}

// ────────── PRODUCTS TABLE ──────────
function ProductsTab({ products, categories, onRefresh }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [sortField, setSortField] = useState('created_at')
  const [sortDir, setSortDir] = useState('desc')
  const [updating, setUpdating] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [page, setPage] = useState(1)
  const PER_PAGE = 10

  const filtered = useMemo(() => {
    let list = [...products]
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter)
    if (catFilter !== 'all') list = list.filter((p) => String(p.category_id) === catFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((p) => p.title?.toLowerCase().includes(q) || p.seller_name?.toLowerCase().includes(q))
    }
    list.sort((a, b) => {
      let va = a[sortField], vb = b[sortField]
      if (sortField === 'price') { va = Number(va); vb = Number(vb) }
      if (sortField === 'created_at') { va = new Date(va); vb = new Date(vb) }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [products, search, statusFilter, catFilter, sortField, sortDir])

  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortField(field); setSortDir('desc') }
  }

  const updateStatus = async (id, status) => {
    setUpdating(id)
    try {
      await productsApi.update(id, { status })
      toast.success(`Status → ${status}`)
      onRefresh()
    } catch { toast.error('Failed to update') } finally { setUpdating(null) }
  }

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    setDeleting(id)
    try {
      await productsApi.delete(id)
      toast.success('Product deleted')
      onRefresh()
    } catch { toast.error('Failed to delete') } finally { setDeleting(null) }
  }

  const SortIcon = ({ field }) => sortField === field
    ? (sortDir === 'asc' ? <ChevronUp className="h-3 w-3 text-primary" /> : <ChevronDown className="h-3 w-3 text-primary" />)
    : <ChevronDown className="h-3 w-3 text-text-muted opacity-40" />

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input className="input-cyber pl-10 text-sm" placeholder="Search title or seller…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="input-cyber text-sm pr-8 appearance-none cursor-pointer min-w-[130px]"
        >
          <option value="all" className="bg-bg-elevated">All Status</option>
          {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value} className="bg-bg-elevated">{s.label}</option>)}
        </select>
        <select
          value={catFilter}
          onChange={(e) => { setCatFilter(e.target.value); setPage(1) }}
          className="input-cyber text-sm pr-8 appearance-none cursor-pointer min-w-[140px]"
        >
          <option value="all" className="bg-bg-elevated">All Categories</option>
          {categories.map((c) => <option key={c.id} value={String(c.id)} className="bg-bg-elevated">{c.name}</option>)}
        </select>
        <Button variant="ghost" size="sm" onClick={onRefresh} className="gap-1.5">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-bg-elevated/50">
                {[
                  { label: 'Product', field: 'title' },
                  { label: 'Seller', field: 'seller_name' },
                  { label: 'Category', field: null },
                  { label: 'Price', field: 'price' },
                  { label: 'Status', field: 'status' },
                  { label: 'Listed', field: 'created_at' },
                  { label: 'Actions', field: null },
                ].map(({ label, field }) => (
                  <th
                    key={label}
                    onClick={() => field && toggleSort(field)}
                    className={`text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap ${field ? 'cursor-pointer hover:text-text-primary select-none' : ''}`}
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {field && <SortIcon field={field} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-text-muted text-sm">
                    No products match the current filters
                  </td>
                </tr>
              ) : (
                paged.map((p) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-bg-elevated/50 transition-colors"
                  >
                    {/* Product */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-bg-card overflow-hidden shrink-0">
                          {p.images?.[0]?.image_url ? (
                            <img src={p.images[0].image_url} alt="" className="w-full h-full object-cover"
                              onError={(e) => { e.target.style.display = 'none' }} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="h-5 w-5 text-text-muted" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-text-primary text-sm truncate max-w-[180px]">{p.title}</p>
                          <p className="text-xs text-text-muted">#{p.id}</p>
                        </div>
                      </div>
                    </td>
                    {/* Seller */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">{getInitials(p.seller_name)}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-text-secondary">{p.seller_name || '—'}</span>
                      </div>
                    </td>
                    {/* Category */}
                    <td className="px-4 py-3">
                      <span className="text-sm text-text-secondary">{p.category_name || <span className="text-text-muted italic">None</span>}</span>
                    </td>
                    {/* Price */}
                    <td className="px-4 py-3">
                      <span className="font-semibold text-primary text-sm">{formatPrice(p.price)}</span>
                    </td>
                    {/* Status */}
                    <td className="px-4 py-3">
                      <select
                        value={p.status}
                        onChange={(e) => updateStatus(p.id, e.target.value)}
                        disabled={updating === p.id}
                        className={`text-xs font-medium rounded-lg px-2 py-1 border cursor-pointer outline-none transition-colors ${
                          p.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                          p.status === 'sold' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                          'bg-gray-500/10 text-gray-400 border-gray-500/30'
                        }`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s.value} value={s.value} className="bg-bg-elevated text-text-primary">{s.label}</option>
                        ))}
                      </select>
                    </td>
                    {/* Listed */}
                    <td className="px-4 py-3">
                      <span className="text-xs text-text-muted">{timeAgo(p.created_at)}</span>
                    </td>
                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => window.open(`/products/${p.id}`, '_blank')}
                          className="h-8 w-8 rounded-xl border border-border text-text-muted hover:text-cyan hover:border-cyan/40 flex items-center justify-center transition-all"
                          title="View"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => navigate(`/sell/edit/${p.id}`)}
                          className="h-8 w-8 rounded-xl border border-border text-text-muted hover:text-primary hover:border-primary/40 flex items-center justify-center transition-all"
                          title="Edit"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          disabled={deleting === p.id}
                          className="h-8 w-8 rounded-xl border border-red-500/20 text-red-400/60 hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10 flex items-center justify-center transition-all"
                          title="Delete"
                        >
                          {deleting === p.id
                            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="h-3.5 w-3.5 rounded-full border-2 border-red-400/30 border-t-red-400" />
                            : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-text-muted">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-lg text-xs font-medium transition-all ${
                    page === p
                      ? 'bg-primary/20 text-primary border border-primary/40'
                      : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-text-muted">{filtered.length} product{filtered.length !== 1 ? 's' : ''} total</p>
    </div>
  )
}

// ────────── CATEGORIES TAB ──────────
function CategoriesTab({ categories, onRefresh }) {
  const [dialog, setDialog] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const openCreate = () => { setEditItem(null); setName(''); setDialog(true) }
  const openEdit = (cat) => { setEditItem(cat); setName(cat.name); setDialog(true) }

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Name required'); return }
    setSaving(true)
    try {
      if (editItem) { await categoriesApi.update(editItem.id, { name: name.trim() }); toast.success('Updated') }
      else { await categoriesApi.create({ name: name.trim() }); toast.success('Created') }
      setDialog(false)
      onRefresh()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete category?')) return
    setDeleting(id)
    try {
      await categoriesApi.delete(id)
      toast.success('Deleted')
      onRefresh()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed — may have products attached') } finally { setDeleting(null) }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-text-secondary">{categories.length} categories</p>
        <Button variant="cyber" size="sm" className="gap-1.5" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-bg-elevated/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">#</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Name</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Created</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-text-muted text-sm">No categories yet</td>
              </tr>
            ) : (
              categories.map((cat, i) => (
                <motion.tr key={cat.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className="hover:bg-bg-elevated/50 transition-colors">
                  <td className="px-5 py-3 text-sm text-text-muted">{i + 1}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-2 rounded-full bg-gradient-to-r from-primary to-cyan" />
                      <span className="font-medium text-text-primary">{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-text-muted">{formatDate(cat.created_at)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(cat)}
                        className="h-8 w-8 rounded-xl border border-border text-text-muted hover:text-primary hover:border-primary/40 flex items-center justify-center transition-all">
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(cat.id)} disabled={deleting === cat.id}
                        className="h-8 w-8 rounded-xl border border-red-500/20 text-red-400/60 hover:text-red-400 hover:border-red-500/40 flex items-center justify-center transition-all">
                        {deleting === cat.id
                          ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="h-3.5 w-3.5 rounded-full border-2 border-red-400/30 border-t-red-400" />
                          : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Category' : 'New Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <Input placeholder="Category name…" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSave()} autoFocus />
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setDialog(false)}>Cancel</Button>
              <Button variant="cyber" className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : editItem ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ────────── RATINGS TAB ──────────
function RatingsTab({ products }) {
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (loaded) return
    // Fetch ratings for each unique seller
    const sellerIds = [...new Set(products.map((p) => p.seller_id).filter(Boolean))]
    Promise.all(sellerIds.slice(0, 20).map((id) => ratingsApi.getForUser(id).then((r) => r.data.data || []).catch(() => [])))
      .then((all) => setRatings(all.flat().sort((a, b) => new Date(b.created_at) - new Date(a.created_at))))
      .finally(() => { setLoading(false); setLoaded(true) })
  }, [products, loaded])

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner text="Loading ratings…" /></div>

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary">{ratings.length} rating{ratings.length !== 1 ? 's' : ''} collected</p>
      {ratings.length === 0 ? (
        <div className="text-center py-16">
          <Star className="h-12 w-12 text-text-muted mx-auto mb-3" />
          <p className="text-text-secondary">No ratings yet</p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-bg-elevated/50">
                  {['Rater', 'Rated User', 'Stars', 'Comment', 'Date'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {ratings.map((r, i) => (
                  <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-bg-elevated/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{getInitials(r.rater_name)}</AvatarFallback></Avatar>
                        <span className="text-sm text-text-primary">{r.rater_name || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-text-secondary">User #{r.rated_user_id}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <StarRating value={r.stars} size="sm" />
                        <span className="text-xs text-text-muted">({r.stars}/5)</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-text-secondary">{truncate(r.comment, 60) || <span className="italic text-text-muted">No comment</span>}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-text-muted">{timeAgo(r.created_at)}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ────────── OVERVIEW TAB ──────────
function OverviewTab({ products, categories }) {
  const active = products.filter((p) => p.status === 'active').length
  const sold = products.filter((p) => p.status === 'sold').length
  const inactive = products.filter((p) => p.status === 'inactive').length
  const recent = [...products].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 8)
  const topSellers = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      if (!p.seller_id) return
      if (!map[p.seller_id]) map[p.seller_id] = { name: p.seller_name, count: 0, revenue: 0 }
      map[p.seller_id].count++
      if (p.status === 'sold') map[p.seller_id].revenue += Number(p.price)
    })
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5)
  }, [products])

  const stats = [
    { icon: Package, label: 'Total Products', value: products.length, sub: `${active} active`, color: { bg: 'bg-primary/15', icon: 'text-primary', border: 'border-primary/15', shadow: 'glow' } },
    { icon: CheckCircle, label: 'Active Listings', value: active, sub: `${Math.round((active / (products.length || 1)) * 100)}% of all`, color: { bg: 'bg-emerald-500/15', icon: 'text-emerald-400', border: 'border-emerald-500/15', shadow: '' } },
    { icon: ShoppingBag, label: 'Sold Items', value: sold, sub: `${inactive} inactive`, color: { bg: 'bg-red-500/15', icon: 'text-red-400', border: 'border-red-500/15', shadow: '' } },
    { icon: Layers, label: 'Categories', value: categories.length, sub: 'product groups', color: { bg: 'bg-violet/15', icon: 'text-violet', border: 'border-violet/15', shadow: '' } },
  ]

  return (
    <div className="space-y-8">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => <StatCard key={i} {...s} delay={i * 0.08} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Products */}
        <div className="lg:col-span-2">
          <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-cyan" />
            Recent Listings
          </h3>
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="divide-y divide-border/50">
              {recent.map((p, i) => (
                <motion.a
                  key={p.id}
                  href={`/products/${p.id}`}
                  target="_blank"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-4 hover:bg-bg-elevated/60 transition-colors"
                >
                  <div className="h-10 w-10 rounded-xl bg-bg-card overflow-hidden shrink-0">
                    {p.images?.[0]?.image_url ? (
                      <img src={p.images[0].image_url} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
                    ) : <Package className="h-5 w-5 text-text-muted m-2.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{p.title}</p>
                    <p className="text-xs text-text-muted">{p.seller_name} · {timeAgo(p.created_at)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-semibold text-sm text-primary">{formatPrice(p.price)}</div>
                    <Badge variant={p.status} className="text-xs">{p.status}</Badge>
                  </div>
                </motion.a>
              ))}
              {recent.length === 0 && <div className="text-center py-10 text-text-muted text-sm">No products yet</div>}
            </div>
          </div>
        </div>

        {/* Top Sellers */}
        <div>
          <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-violet" />
            Top Sellers
          </h3>
          <div className="glass-card rounded-2xl p-4 space-y-3">
            {topSellers.length === 0
              ? <p className="text-center text-text-muted text-sm py-6">No data yet</p>
              : topSellers.map((seller, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{getInitials(seller.name)}</AvatarFallback>
                    </Avatar>
                    {i === 0 && (
                      <div className="absolute -top-1 -right-1 h-4 w-4 bg-amber-400 rounded-full flex items-center justify-center">
                        <span className="text-[8px] font-bold text-black">1</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{seller.name}</p>
                    <div className="flex items-center gap-1">
                      <div className="h-1 rounded-full bg-primary/20 flex-1">
                        <div
                          className="h-1 rounded-full bg-gradient-to-r from-primary to-cyan"
                          style={{ width: `${(seller.count / (topSellers[0]?.count || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-semibold text-text-primary">{seller.count} listings</span>
                  </div>
                </div>
              ))}
          </div>

          {/* Status breakdown */}
          <h3 className="font-display font-semibold text-text-primary mt-6 mb-4 flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-primary" />
            Status Breakdown
          </h3>
          <div className="glass-card rounded-2xl p-4 space-y-3">
            {[
              { label: 'Active', value: active, total: products.length, color: 'bg-emerald-500' },
              { label: 'Sold', value: sold, total: products.length, color: 'bg-red-500' },
              { label: 'Inactive', value: inactive, total: products.length, color: 'bg-gray-500' },
            ].map(({ label, value, total, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-text-secondary">{label}</span>
                  <span className="font-semibold text-text-primary">{value} <span className="text-text-muted font-normal">({total > 0 ? Math.round((value / total) * 100) : 0}%)</span></span>
                </div>
                <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${total > 0 ? (value / total) * 100 : 0}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className={`h-full rounded-full ${color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ────────── ACCESS DENIED ──────────
function AccessDenied({ user }) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-3xl border border-red-500/20 p-10 text-center max-w-md w-full"
      >
        <div className="h-16 w-16 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto mb-5">
          <Shield className="h-8 w-8 text-red-400" />
        </div>
        <h1 className="font-display font-bold text-2xl text-text-primary mb-2">Access Denied</h1>
        <p className="text-text-secondary text-sm mb-1">
          Your account <span className="text-text-primary font-medium">{user?.email}</span> does not have admin privileges.
        </p>
        <p className="text-text-muted text-xs mb-6">
          Log in with <span className="text-primary">admin@unimarket.com</span> to access the admin dashboard.
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={() => navigate('/')}>Go Home</Button>
          <Button variant="cyber" className="flex-1" onClick={() => navigate('/login')}>Switch Account</Button>
        </div>
        {user && (
          <p className="mt-4 text-xs text-text-muted">
            User ID: {user.id} · Email: {user.email}
          </p>
        )}
      </motion.div>
    </div>
  )
}

// ────────── MAIN PAGE ──────────
export default function AdminPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (authLoading) return  // wait for auth to finish loading
    if (!user) { navigate('/login'); return }
    // if not admin: show AccessDenied (handled below), don't redirect silently
  }, [user, authLoading])

  useEffect(() => {
    if (!user || !isAdmin(user)) return
    setLoading(true)
    Promise.all([productsApi.getAll(), categoriesApi.getAll()])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data || [])
        setCategories(cRes.data.data || [])
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false))
  }, [refreshKey, user])

  const refresh = () => setRefreshKey((k) => k + 1)

  // Show nothing while auth is resolving
  if (authLoading) return null

  // Not logged in → ProtectedRoute handles redirect, but just in case
  if (!user) return null

  // Logged in but not admin → show clear access denied page
  if (!isAdmin(user)) return <AccessDenied user={user} />

  return (
    <div className="min-h-screen pt-16 bg-bg">
      {/* Admin header banner */}
      <div className="border-b border-primary/20 bg-primary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
          <Shield className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">Admin Dashboard</span>
          <div className="ml-auto flex items-center gap-2 text-xs text-text-muted">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Logged in as <span className="text-text-secondary font-medium">{user.full_name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page title */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-dark to-violet shadow-glow flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-3xl text-text-primary">UniMarket Admin</h1>
              <p className="text-text-muted text-sm">Manage your marketplace</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={refresh}>
            <RefreshCw className="h-4 w-4" />
            Refresh Data
          </Button>
        </motion.div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === id
                  ? 'bg-primary/15 text-primary border border-primary/30 shadow-[0_0_12px_rgba(99,102,241,0.2)]'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === 'products' && products.length > 0 && (
                <span className={`ml-1 text-xs rounded-full px-1.5 py-0.5 ${activeTab === id ? 'bg-primary/20' : 'bg-bg-elevated'}`}>
                  {products.length}
                </span>
              )}
              {id === 'categories' && categories.length > 0 && (
                <span className={`ml-1 text-xs rounded-full px-1.5 py-0.5 ${activeTab === id ? 'bg-primary/20' : 'bg-bg-elevated'}`}>
                  {categories.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-24">
            <LoadingSpinner size="lg" text="Loading dashboard data…" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && <OverviewTab products={products} categories={categories} />}
              {activeTab === 'products' && <ProductsTab products={products} categories={categories} onRefresh={refresh} />}
              {activeTab === 'categories' && <CategoriesTab categories={categories} onRefresh={refresh} />}
              {activeTab === 'ratings' && <RatingsTab products={products} />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
