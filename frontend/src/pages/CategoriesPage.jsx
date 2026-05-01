import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Layers, Plus, Edit, Trash2, ArrowRight } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { categoriesApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../lib/utils'
import toast from 'react-hot-toast'

const CATEGORY_IMAGES = [
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&w=300&q=70',
  'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=300&q=70',
]

export default function CategoriesPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialog, setDialog] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    categoriesApi.getAll()
      .then((r) => setCategories(r.data.data || []))
      .catch(() => toast.error('Failed to load categories'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditItem(null); setName(''); setDialog(true) }
  const openEdit = (cat) => { setEditItem(cat); setName(cat.name); setDialog(true) }

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      if (editItem) {
        await categoriesApi.update(editItem.id, { name: name.trim() })
        toast.success('Category updated')
      } else {
        await categoriesApi.create({ name: name.trim() })
        toast.success('Category created')
      }
      setDialog(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return
    try {
      await categoriesApi.delete(id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
      toast.success('Category deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <LoadingSpinner size="lg" text="Loading categories..." />
    </div>
  )

  return (
    <div className="min-h-screen pt-16 pb-20">
      {/* Header */}
      <div className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 mb-3">
                <Layers className="h-5 w-5 text-violet" />
                <span className="text-xs font-semibold text-violet uppercase tracking-widest">All Categories</span>
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display font-bold text-4xl text-text-primary">
                Browse by <span className="gradient-text">Category</span>
              </motion.h1>
            </div>
            {user && (
              <Button variant="cyber" size="sm" className="gap-2" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                New Category
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="group relative"
            >
              <Link
                to={`/products`}
                state={{ category: cat.id }}
                className="block"
              >
                <div className="relative h-40 rounded-2xl overflow-hidden bg-bg-card">
                  <img
                    src={CATEGORY_IMAGES[i % CATEGORY_IMAGES.length]}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl group-hover:ring-primary/40 transition-all" />

                  <div className="absolute inset-0 flex flex-col items-center justify-end p-3 text-center">
                    <h3 className="text-white font-semibold text-sm font-display">{cat.name}</h3>
                    <p className="text-white/60 text-xs mt-0.5">{formatDate(cat.created_at)}</p>
                  </div>
                </div>
              </Link>

              {/* Actions for logged-in users */}
              {user && (
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <button
                    onClick={(e) => { e.preventDefault(); openEdit(cat) }}
                    className="h-7 w-7 bg-bg-surface/90 backdrop-blur-sm border border-border rounded-lg flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                  >
                    <Edit className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => { e.preventDefault(); handleDelete(cat.id) }}
                    className="h-7 w-7 bg-bg-surface/90 backdrop-blur-sm border border-red-500/30 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-20">
            <Layers className="h-16 w-16 text-text-muted mx-auto mb-4" />
            <h3 className="font-display font-semibold text-xl text-text-primary mb-2">No categories yet</h3>
            {user && (
              <Button variant="cyber" className="mt-4" onClick={openCreate}>
                <Plus className="h-4 w-4 mr-2" />Create First Category
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Category' : 'New Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <label className="text-xs text-text-muted uppercase tracking-wider">Category Name</label>
              <Input
                placeholder="e.g. Electronics, Textbooks..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setDialog(false)}>Cancel</Button>
              <Button variant="cyber" className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editItem ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
