import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, ArrowRight } from 'lucide-react'
import { Button } from '../components/ui/button'
import ProductCard from '../components/shared/ProductCard'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { favoritesApi } from '../services/api'
import toast from 'react-hot-toast'

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  const loadFavorites = () => {
    favoritesApi.getAll()
      .then((r) => setFavorites(r.data.data || []))
      .catch(() => toast.error('Failed to load favorites'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadFavorites() }, [])

  const handleFavoriteChange = () => {
    setLoading(true)
    loadFavorites()
  }

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <LoadingSpinner size="lg" text="Loading favorites..." />
    </div>
  )

  return (
    <div className="min-h-screen pt-16 pb-20">
      {/* Header */}
      <div className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-red-500/6 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 border border-red-500/30 mb-4 mx-auto">
            <Heart className="h-7 w-7 text-red-400 fill-current" />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display font-bold text-4xl text-text-primary mb-2">
            My Favorites
          </motion.h1>
          <p className="text-text-secondary">{favorites.length} saved item{favorites.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {favorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="h-24 w-24 rounded-full bg-bg-elevated border-2 border-border flex items-center justify-center mx-auto mb-6">
              <Heart className="h-12 w-12 text-text-muted" />
            </div>
            <h3 className="font-display font-semibold text-xl text-text-primary mb-3">No favorites yet</h3>
            <p className="text-text-secondary mb-6 max-w-sm mx-auto">
              Browse the marketplace and tap the heart icon on products you love.
            </p>
            <Button variant="cyber" asChild>
              <Link to="/products" className="gap-2">
                Browse Items <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {favorites.map(({ product, favorite_id }, i) => (
              <motion.div
                key={favorite_id || product?.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                {product && (
                  <ProductCard
                    product={product}
                    isFavorited
                    onFavoriteChange={handleFavoriteChange}
                  />
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
