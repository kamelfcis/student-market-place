import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import ProductCard from '../components/shared/ProductCard'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { productsApi, categoriesApi } from '../services/api'
import toast from 'react-hot-toast'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
]

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState(null)
  const [sort, setSort] = useState('newest')
  const [showFilters, setShowFilters] = useState(false)
  const [statusFilter, setStatusFilter] = useState('active')

  useEffect(() => {
    Promise.all([productsApi.getAll(), categoriesApi.getAll()])
      .then(([prodRes, catRes]) => {
        setProducts(prodRes.data.data || [])
        setCategories(catRes.data.data || [])
      })
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    let list = [...products]

    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter)
    if (selectedCat) list = list.filter((p) => p.category_id === selectedCat)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category_name?.toLowerCase().includes(q)
      )
    }

    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price)
    else list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

    return list
  }, [products, search, selectedCat, sort, statusFilter])

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="relative py-12 px-4 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-primary/8 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 mb-3"
          >
            <div className="h-px w-8 bg-primary/60" />
            <span className="text-xs font-semibold text-primary uppercase tracking-widest">Marketplace</span>
            <div className="h-px w-8 bg-primary/60" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-bold text-4xl text-text-primary mb-4"
          >
            Browse <span className="gradient-text">Listings</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-text-secondary max-w-xl mx-auto"
          >
            {products.length > 0 ? `${products.length} items from students on campus` : 'Find what you need from fellow students'}
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Search + Filter bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search products, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-cyber pl-11 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {(selectedCat || statusFilter !== 'active') && (
              <span className="h-2 w-2 rounded-full bg-primary" />
            )}
          </Button>
          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input-cyber pr-10 appearance-none cursor-pointer min-w-[160px]"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value} className="bg-bg-elevated">
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
          </div>
        </motion.div>

        {/* Filters panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card rounded-2xl p-5 mb-6"
          >
            <div className="flex flex-wrap gap-6">
              {/* Status filter */}
              <div>
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Status</p>
                <div className="flex gap-2">
                  {[
                    { value: 'all', label: 'All' },
                    { value: 'active', label: 'Available' },
                    { value: 'sold', label: 'Sold' },
                  ].map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStatusFilter(s.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                        statusFilter === s.value
                          ? 'bg-primary/20 text-primary border border-primary/40'
                          : 'text-text-muted border border-border hover:text-text-primary hover:border-border-bright'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category filter */}
              {categories.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Category</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedCat(null)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                        !selectedCat
                          ? 'bg-primary/20 text-primary border border-primary/40'
                          : 'text-text-muted border border-border hover:text-text-primary hover:border-border-bright'
                      }`}
                    >
                      All
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCat(cat.id === selectedCat ? null : cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                          selectedCat === cat.id
                            ? 'bg-primary/20 text-primary border border-primary/40'
                            : 'text-text-muted border border-border hover:text-text-primary hover:border-border-bright'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Active filters */}
        {(selectedCat || search) && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-xs text-text-muted">Active filters:</span>
            {selectedCat && (
              <Badge variant="default" className="cursor-pointer gap-1" onClick={() => setSelectedCat(null)}>
                {categories.find((c) => c.id === selectedCat)?.name}
                <X className="h-3 w-3" />
              </Badge>
            )}
            {search && (
              <Badge variant="secondary" className="cursor-pointer gap-1" onClick={() => setSearch('')}>
                "{search}"
                <X className="h-3 w-3" />
              </Badge>
            )}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-24">
            <LoadingSpinner size="lg" text="Loading products..." />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="h-16 w-16 rounded-2xl bg-bg-elevated border border-border flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-text-muted" />
            </div>
            <h3 className="font-display font-semibold text-text-primary mb-2">No products found</h3>
            <p className="text-text-muted text-sm">Try adjusting your filters or search query</p>
            <Button variant="outline" className="mt-4" onClick={() => { setSearch(''); setSelectedCat(null); setStatusFilter('active') }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <p className="text-xs text-text-muted mb-4">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filtered.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
