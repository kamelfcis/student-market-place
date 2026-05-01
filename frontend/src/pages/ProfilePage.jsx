import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import {
  User, Mail, Phone, Calendar, Package, Star, Plus,
  Edit, Trash2, ShoppingBag, Settings, LogOut
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs'
import ProductCard from '../components/shared/ProductCard'
import StarRating from '../components/shared/StarRating'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { usersApi, productsApi, ratingsApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate, getInitials } from '../lib/utils'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [myProducts, setMyProducts] = useState([])
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    Promise.all([
      usersApi.getProfile(),
      productsApi.getAll(),
      ratingsApi.getForUser(user.id),
    ])
      .then(([profileRes, prodRes, ratRes]) => {
        setProfile(profileRes.data.data)
        const mine = (prodRes.data.data || []).filter((p) => p.seller_id === user.id)
        setMyProducts(mine)
        setRatings(ratRes.data.data || [])
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [user])

  const handleDelete = async (productId) => {
    if (!confirm('Delete this product?')) return
    try {
      await productsApi.delete(productId)
      setMyProducts((prev) => prev.filter((p) => p.id !== productId))
      toast.success('Product deleted')
    } catch { toast.error('Failed to delete') }
  }

  const avgRating = ratings.length > 0
    ? (ratings.reduce((s, r) => s + r.stars, 0) / ratings.length).toFixed(1)
    : null

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <LoadingSpinner size="lg" text="Loading profile..." />
    </div>
  )

  return (
    <div className="min-h-screen pt-16 pb-20">
      {/* Profile Header */}
      <div className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-6"
          >
            {/* Avatar */}
            <div className="relative">
              <Avatar className="h-24 w-24 border-4 border-primary/30 shadow-glow">
                <AvatarFallback className="text-3xl font-bold">{getInitials(profile?.full_name)}</AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 border-2 border-bg flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <h1 className="font-display font-bold text-3xl text-text-primary">{profile?.full_name}</h1>
              <div className="flex flex-wrap gap-4 mt-2">
                <div className="flex items-center gap-1.5 text-sm text-text-muted">
                  <Mail className="h-4 w-4" />
                  {profile?.email}
                </div>
                {profile?.phone && (
                  <div className="flex items-center gap-1.5 text-sm text-text-muted">
                    <Phone className="h-4 w-4" />
                    {profile.phone}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-sm text-text-muted">
                  <Calendar className="h-4 w-4" />
                  Joined {formatDate(profile?.created_at)}
                </div>
              </div>

              {/* Stats row */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2 glass rounded-xl px-3 py-1.5">
                  <Package className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold text-text-primary">{myProducts.length}</span>
                  <span className="text-xs text-text-muted">listings</span>
                </div>
                {avgRating && (
                  <div className="flex items-center gap-2 glass rounded-xl px-3 py-1.5">
                    <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                    <span className="text-sm font-semibold text-text-primary">{avgRating}</span>
                    <span className="text-xs text-text-muted">({ratings.length} reviews)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button variant="cyber" size="sm" className="gap-1.5" onClick={() => navigate('/sell')}>
                <Plus className="h-4 w-4" />
                New Listing
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-400 hover:bg-red-500/10 gap-1.5"
                onClick={() => { logout(); navigate('/') }}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Tabs defaultValue="listings">
          <TabsList className="mb-6">
            <TabsTrigger value="listings" className="gap-2">
              <Package className="h-4 w-4" />
              My Listings ({myProducts.length})
            </TabsTrigger>
            <TabsTrigger value="ratings" className="gap-2">
              <Star className="h-4 w-4" />
              Reviews ({ratings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            {myProducts.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                <ShoppingBag className="h-16 w-16 text-text-muted mx-auto mb-4" />
                <h3 className="font-display font-semibold text-xl text-text-primary mb-2">No listings yet</h3>
                <p className="text-text-secondary mb-6">Start selling by creating your first listing.</p>
                <Button variant="cyber" asChild>
                  <Link to="/sell" className="gap-2">
                    <Plus className="h-4 w-4" /> Create Listing
                  </Link>
                </Button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {myProducts.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="relative group"
                  >
                    <ProductCard product={product} />
                    {/* Edit/Delete overlay */}
                    <div className="absolute top-3 left-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <button
                        onClick={() => navigate(`/sell/edit/${product.id}`)}
                        className="h-8 w-8 bg-bg-surface/90 backdrop-blur-sm border border-border rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="h-8 w-8 bg-bg-surface/90 backdrop-blur-sm border border-red-500/30 rounded-xl flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ratings">
            {ratings.length === 0 ? (
              <div className="text-center py-16">
                <Star className="h-16 w-16 text-text-muted mx-auto mb-4" />
                <h3 className="font-display font-semibold text-xl text-text-primary mb-2">No reviews yet</h3>
                <p className="text-text-secondary">Complete transactions to receive reviews.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ratings.map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="glass-card rounded-2xl p-5"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="text-xs">{getInitials(r.rater_name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-text-primary text-sm">{r.rater_name || 'Anonymous'}</p>
                        <p className="text-xs text-text-muted">{formatDate(r.created_at)}</p>
                      </div>
                      <div className="ml-auto">
                        <StarRating value={r.stars} size="sm" />
                      </div>
                    </div>
                    {r.comment && <p className="text-sm text-text-secondary leading-relaxed">{r.comment}</p>}
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
