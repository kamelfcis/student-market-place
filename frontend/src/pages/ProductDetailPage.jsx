import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart, ShoppingBag, MessageSquare, ArrowLeft, Share2,
  Star, User, Calendar, Package, ChevronLeft, ChevronRight,
  Edit, Trash2, CheckCircle, AlertCircle
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog'
import { Textarea } from '../components/ui/textarea'
import StarRating from '../components/shared/StarRating'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { productsApi, favoritesApi, ordersApi, ratingsApi, messagesApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatPrice, formatDate, timeAgo, getInitials } from '../lib/utils'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=70'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [product, setProduct] = useState(null)
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [imgIdx, setImgIdx] = useState(0)
  const [faved, setFaved] = useState(false)
  const [orderDialog, setOrderDialog] = useState(false)
  const [messageDialog, setMessageDialog] = useState(false)
  const [ratingDialog, setRatingDialog] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [orderQty, setOrderQty] = useState(1)
  const [messageText, setMessageText] = useState('')
  const [ratingStars, setRatingStars] = useState(5)
  const [ratingComment, setRatingComment] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const isOwner = user?.id === product?.seller_id

  useEffect(() => {
    Promise.all([
      productsApi.getOne(id),
      user ? favoritesApi.getAll() : Promise.resolve(null),
    ])
      .then(([prodRes, favRes]) => {
        const p = prodRes.data.data
        setProduct(p)
        if (favRes) {
          const favs = favRes.data.data || []
          setFaved(favs.some((f) => f.product?.id === Number(id) || f.product_id === Number(id)))
        }
        if (p.seller_id) {
          ratingsApi.getForUser(p.seller_id).then((r) => setRatings(r.data.data || [])).catch(() => {})
        }
      })
      .catch(() => { toast.error('Product not found'); navigate('/products') })
      .finally(() => setLoading(false))
  }, [id, user])

  const toggleFav = async () => {
    if (!user) { toast.error('Login to save favorites'); return }
    try {
      if (faved) { await favoritesApi.remove(id); setFaved(false); toast.success('Removed from favorites') }
      else { await favoritesApi.add(id); setFaved(true); toast.success('Added to favorites') }
    } catch { toast.error('Failed to update favorites') }
  }

  const handleOrder = async () => {
    if (!user) { toast.error('Please log in first'); return }
    setActionLoading(true)
    try {
      await ordersApi.create({ product_id: Number(id), quantity: orderQty })
      toast.success('Order placed successfully!')
      setOrderDialog(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order')
    } finally {
      setActionLoading(false)
    }
  }

  const handleMessage = async () => {
    if (!user) { toast.error('Please log in first'); return }
    if (!messageText.trim()) { toast.error('Write a message first'); return }
    setActionLoading(true)
    try {
      await messagesApi.send({ receiver_id: product.seller_id, body: messageText, product_id: Number(id) })
      toast.success('Message sent!')
      setMessageDialog(false)
      setMessageText('')
      navigate('/messages')
    } catch { toast.error('Failed to send message') } finally { setActionLoading(false) }
  }

  const handleRating = async () => {
    setActionLoading(true)
    try {
      await ratingsApi.add({ rated_user_id: product.seller_id, stars: ratingStars, comment: ratingComment, product_id: Number(id) })
      toast.success('Rating submitted!')
      setRatingDialog(false)
      const r = await ratingsApi.getForUser(product.seller_id)
      setRatings(r.data.data || [])
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit rating') } finally { setActionLoading(false) }
  }

  const handleDelete = async () => {
    setActionLoading(true)
    try {
      await productsApi.delete(id)
      toast.success('Product deleted')
      navigate('/products')
    } catch { toast.error('Failed to delete product') } finally { setActionLoading(false) }
  }

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <LoadingSpinner size="lg" text="Loading product..." />
    </div>
  )
  if (!product) return null

  const images = product.images?.length > 0 ? product.images : [{ image_url: PLACEHOLDER }]
  const avgRating = ratings.length > 0 ? (ratings.reduce((s, r) => s + r.stars, 0) / ratings.length).toFixed(1) : null
  const statusVariant = { active: 'active', sold: 'sold', inactive: 'inactive' }[product.status]

  return (
    <div className="min-h-screen pt-16 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Images */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="relative rounded-2xl overflow-hidden bg-bg-card aspect-square group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={imgIdx}
                  src={images[imgIdx]?.image_url || PLACEHOLDER}
                  alt={product.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = PLACEHOLDER }}
                />
              </AnimatePresence>

              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronLeft className="h-5 w-5 text-white" />
                  </button>
                  <button onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className="h-5 w-5 text-white" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => (
                      <button key={i} onClick={() => setImgIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${i === imgIdx ? 'w-6 bg-primary' : 'w-1.5 bg-white/40'}`} />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 mt-3">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`relative h-16 w-16 rounded-xl overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-primary shadow-glow' : 'border-border'}`}>
                    <img src={img.image_url} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.src = PLACEHOLDER }} />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-5">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant={statusVariant}>{product.status}</Badge>
                {product.category_name && <Badge variant="secondary">{product.category_name}</Badge>}
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-text-primary leading-tight mb-2">
                {product.title}
              </h1>
              <div className="flex items-center gap-4">
                <span className="font-display font-bold text-4xl gradient-text">
                  {formatPrice(product.price)}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-text-muted">
                  <Calendar className="h-3.5 w-3.5" />
                  {timeAgo(product.created_at)}
                </div>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="glass-card rounded-2xl p-4">
                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Description</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Seller */}
            <div className="glass-card rounded-2xl p-4">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Seller</h3>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{getInitials(product.seller_name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-text-primary text-sm">{product.seller_name}</p>
                  <p className="text-xs text-text-muted">{product.seller_email}</p>
                </div>
                {avgRating && (
                  <div className="ml-auto flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-text-primary text-sm">{avgRating}</span>
                    <span className="text-xs text-text-muted">({ratings.length})</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            {isOwner ? (
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 gap-2" onClick={() => navigate(`/sell/edit/${id}`)}>
                  <Edit className="h-4 w-4" />Edit
                </Button>
                <Button variant="destructive" className="flex-1 gap-2" onClick={() => setDeleteDialog(true)}>
                  <Trash2 className="h-4 w-4" />Delete
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {product.status === 'active' && (
                  <Button size="lg" variant="cyber" className="w-full gap-2" onClick={() => user ? setOrderDialog(true) : navigate('/login')}>
                    <ShoppingBag className="h-5 w-5" />
                    Buy Now
                  </Button>
                )}
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1 gap-2" onClick={() => user ? setMessageDialog(true) : navigate('/login')}>
                    <MessageSquare className="h-4 w-4" />Message
                  </Button>
                  <Button
                    variant={faved ? 'destructive' : 'outline'}
                    size="icon"
                    onClick={toggleFav}
                    className={faved ? '' : 'hover:text-red-400 hover:border-red-500/40'}
                  >
                    <Heart className={`h-4 w-4 ${faved ? 'fill-current' : ''}`} />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => setRatingDialog(true)}>
                    <Star className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Meta */}
            <div className="flex gap-4 text-xs text-text-muted pt-1">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Listed {formatDate(product.created_at)}
              </div>
              <div className="flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5" />
                Product #{product.id}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Ratings section */}
        {ratings.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-12">
            <h2 className="font-display font-bold text-xl text-text-primary mb-6">
              Seller Ratings <span className="text-text-muted text-sm font-normal">({ratings.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ratings.slice(0, 6).map((r) => (
                <div key={r.id} className="glass-card rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{getInitials(r.rater_name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-text-primary">{r.rater_name}</p>
                      <p className="text-xs text-text-muted">{formatDate(r.created_at)}</p>
                    </div>
                    <div className="ml-auto">
                      <StarRating value={r.stars} size="sm" />
                    </div>
                  </div>
                  {r.comment && <p className="text-sm text-text-secondary">{r.comment}</p>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Order Dialog */}
      <Dialog open={orderDialog} onOpenChange={setOrderDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Place Order</DialogTitle>
            <DialogDescription>Confirm your order for {product.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4 flex gap-3">
              <img src={images[0]?.image_url || PLACEHOLDER} alt="" className="h-16 w-16 rounded-lg object-cover" onError={(e) => { e.target.src = PLACEHOLDER }} />
              <div>
                <p className="font-medium text-text-primary text-sm">{product.title}</p>
                <p className="text-xl font-bold gradient-text mt-1">{formatPrice(product.price)}</p>
              </div>
            </div>
            <div>
              <label className="text-xs text-text-muted uppercase tracking-wider block mb-2">Quantity</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setOrderQty(Math.max(1, orderQty - 1))} className="h-9 w-9 rounded-xl border border-border text-text-secondary hover:text-text-primary hover:border-border-bright transition-colors">−</button>
                <span className="text-lg font-bold text-text-primary w-8 text-center">{orderQty}</span>
                <button onClick={() => setOrderQty(orderQty + 1)} className="h-9 w-9 rounded-xl border border-border text-text-secondary hover:text-text-primary hover:border-border-bright transition-colors">+</button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm font-semibold py-3 border-t border-border">
              <span className="text-text-secondary">Total</span>
              <span className="gradient-text text-lg">{formatPrice(product.price * orderQty)}</span>
            </div>
            <Button size="lg" variant="cyber" className="w-full gap-2" onClick={handleOrder} disabled={actionLoading}>
              {actionLoading ? 'Processing...' : <><CheckCircle className="h-5 w-5" />Confirm Order</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Message Dialog */}
      <Dialog open={messageDialog} onOpenChange={setMessageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Message Seller</DialogTitle>
            <DialogDescription>Send a message to {product.seller_name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder={`Hi, is this ${product.title} still available?`}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={4}
            />
            <Button size="lg" variant="cyber" className="w-full gap-2" onClick={handleMessage} disabled={actionLoading}>
              {actionLoading ? 'Sending...' : <><MessageSquare className="h-5 w-5" />Send Message</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rating Dialog */}
      <Dialog open={ratingDialog} onOpenChange={setRatingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Seller</DialogTitle>
            <DialogDescription>Share your experience with {product.seller_name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-3">Your Rating</p>
              <StarRating value={ratingStars} size="lg" interactive onChange={setRatingStars} />
            </div>
            <Textarea
              placeholder="Share your experience (optional)"
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              rows={3}
            />
            <Button size="lg" variant="cyber" className="w-full gap-2" onClick={handleRating} disabled={actionLoading}>
              {actionLoading ? 'Submitting...' : <><Star className="h-5 w-5" />Submit Rating</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>This action cannot be undone. The product will be permanently removed.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button variant="ghost" className="flex-1" onClick={() => setDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" className="flex-1 gap-2" onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? 'Deleting...' : <><Trash2 className="h-4 w-4" />Delete</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
