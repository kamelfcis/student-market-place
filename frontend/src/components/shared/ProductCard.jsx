import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Star, MapPin } from 'lucide-react'
import { Badge } from '../ui/badge'
import { formatPrice, timeAgo } from '../../lib/utils'
import { favoritesApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useState } from 'react'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=400&q=60'

const statusConfig = {
  active: { variant: 'active', label: 'Available' },
  sold: { variant: 'sold', label: 'Sold' },
  inactive: { variant: 'inactive', label: 'Inactive' },
}

export default function ProductCard({ product, onFavoriteChange, isFavorited: initialFav = false }) {
  const { user } = useAuth()
  const [faved, setFaved] = useState(initialFav)
  const [favLoading, setFavLoading] = useState(false)

  const image = product.images?.[0]?.image_url || PLACEHOLDER
  const status = statusConfig[product.status] || statusConfig.active

  const toggleFavorite = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { toast.error('Login to save favorites'); return }
    if (favLoading) return

    setFavLoading(true)
    try {
      if (faved) {
        await favoritesApi.remove(product.id)
        setFaved(false)
        toast.success('Removed from favorites')
      } else {
        await favoritesApi.add(product.id)
        setFaved(true)
        toast.success('Added to favorites')
      }
      onFavoriteChange?.()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setFavLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/products/${product.id}`} className="block group">
        <div className="glass-card rounded-2xl overflow-hidden cursor-pointer">
          {/* Image */}
          <div className="relative h-48 overflow-hidden bg-bg-card">
            <img
              src={image}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => { e.target.src = PLACEHOLDER }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Status badge */}
            <div className="absolute top-3 left-3">
              <Badge variant={status.variant} className="text-xs">
                {status.label}
              </Badge>
            </div>

            {/* Favorite button */}
            <button
              onClick={toggleFavorite}
              className={`absolute top-3 right-3 p-2 rounded-xl transition-all duration-300 ${
                faved
                  ? 'bg-red-500/30 text-red-400 border border-red-500/40'
                  : 'bg-black/40 backdrop-blur-sm text-white/70 border border-white/10 hover:bg-red-500/20 hover:text-red-400'
              }`}
            >
              <Heart className={`h-4 w-4 ${faved ? 'fill-current' : ''}`} />
            </button>

            {/* Multiple images indicator */}
            {product.images?.length > 1 && (
              <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
                +{product.images.length - 1} more
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-primary text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {product.title}
              </h3>
            </div>

            {product.category_name && (
              <div className="mb-2">
                <Badge variant="secondary" className="text-xs">
                  {product.category_name}
                </Badge>
              </div>
            )}

            {product.description && (
              <p className="text-xs text-text-muted line-clamp-2 mb-3">
                {product.description}
              </p>
            )}

            <div className="flex items-center justify-between">
              <span className="text-lg font-bold gradient-text">
                {formatPrice(product.price)}
              </span>
              <div className="flex items-center gap-1 text-xs text-text-muted">
                <ShoppingBag className="h-3 w-3" />
                <span>{timeAgo(product.created_at)}</span>
              </div>
            </div>

            {product.seller_name && (
              <div className="mt-3 pt-3 border-t border-border flex items-center gap-2">
                <div className="h-5 w-5 rounded-full bg-gradient-to-br from-primary-dark to-violet flex items-center justify-center text-white text-xs font-bold">
                  {product.seller_name[0]?.toUpperCase()}
                </div>
                <span className="text-xs text-text-muted">{product.seller_name}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
