import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ShoppingBag, ArrowRight, Package, Clock, CheckCircle,
  User, ExternalLink, RefreshCw, TrendingUp
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { ordersApi } from '../services/api'
import { formatPrice, formatDate, timeAgo, getInitials } from '../lib/utils'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=80&q=60'

const statusConfig = {
  pending:   { variant: 'warning',     label: 'Pending',    icon: Clock },
  confirmed: { variant: 'cyan',        label: 'Confirmed',  icon: CheckCircle },
  completed: { variant: 'success',     label: 'Completed',  icon: CheckCircle },
  cancelled: { variant: 'destructive', label: 'Cancelled',  icon: Package },
}

function OrderCard({ order, index }) {
  const cfg = statusConfig[order.status] || statusConfig.pending
  const Icon = cfg.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      {/* Top bar — status + order id */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-bg-elevated/40">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <span className="font-mono">Order #{order.id}</span>
          <span>·</span>
          <span>{timeAgo(order.created_at)}</span>
        </div>
        <Badge variant={cfg.variant} className="gap-1 text-xs">
          <Icon className="h-3 w-3" />
          {cfg.label}
        </Badge>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col sm:flex-row gap-4">
        {/* Product image */}
        <div className="h-20 w-20 rounded-xl overflow-hidden bg-bg-card shrink-0">
          <img
            src={order.product_image || PLACEHOLDER}
            alt={order.product_title}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = PLACEHOLDER }}
          />
        </div>

        {/* Product info */}
        <div className="flex-1 min-w-0">
          <Link
            to={`/products/${order.product_id}`}
            className="font-semibold text-text-primary hover:text-primary transition-colors line-clamp-2 leading-snug flex items-start gap-1 group"
          >
            {order.product_title || `Product #${order.product_id}`}
            <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>

          {order.product_description && (
            <p className="text-xs text-text-muted mt-1 line-clamp-1">{order.product_description}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-3">
            {/* Seller */}
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[10px]">{getInitials(order.seller_name)}</AvatarFallback>
              </Avatar>
              <span>Sold by <span className="text-text-secondary">{order.seller_name || 'Unknown'}</span></span>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <Package className="h-3.5 w-3.5" />
              <span>Qty: <span className="text-text-secondary font-medium">{order.quantity}</span></span>
            </div>

            {/* Unit price */}
            {order.product_unit_price && (
              <div className="text-xs text-text-muted">
                <span className="text-text-secondary font-medium">{formatPrice(order.product_unit_price)}</span>
                {order.quantity > 1 && <span> × {order.quantity}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Price + date */}
        <div className="shrink-0 text-right flex flex-col items-end gap-2">
          <div>
            <div className="font-display font-bold text-2xl gradient-text">
              {formatPrice(order.total_price)}
            </div>
            <div className="text-xs text-text-muted mt-0.5">{formatDate(order.created_at)}</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = () => {
    setLoading(true)
    ordersApi.getMyOrders()
      .then((r) => setOrders(r.data.data || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchOrders() }, [])

  // Summary stats
  const totalSpent = orders.reduce((s, o) => s + Number(o.total_price), 0)
  const pending    = orders.filter((o) => o.status === 'pending').length

  return (
    <div className="min-h-screen pt-16 pb-20">
      {/* Header */}
      <div className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-primary/6 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between">
            <div>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 mb-3"
              >
                <div className="h-px w-6 bg-primary/60" />
                <span className="text-xs font-semibold text-primary uppercase tracking-widest">Purchase History</span>
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display font-bold text-4xl text-text-primary mb-1"
              >
                My Orders
              </motion.h1>
              <p className="text-text-secondary text-sm">
                {loading ? 'Loading…' : `${orders.length} order${orders.length !== 1 ? 's' : ''}`}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 mt-1"
              onClick={fetchOrders}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Summary cards — only when there are orders */}
          {!loading && orders.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap gap-4 mt-6"
            >
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="text-lg font-bold text-text-primary">{orders.length}</div>
                  <div className="text-xs text-text-muted">Total orders</div>
                </div>
              </div>

              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-cyan/15 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-cyan" />
                </div>
                <div>
                  <div className="text-lg font-bold gradient-text">{formatPrice(totalSpent)}</div>
                  <div className="text-xs text-text-muted">Total spent</div>
                </div>
              </div>

              {pending > 0 && (
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                    <Clock className="h-4 w-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-amber-400">{pending}</div>
                    <div className="text-xs text-text-muted">Pending</div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* List */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex justify-center py-24">
            <LoadingSpinner size="lg" text="Loading orders…" />
          </div>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="h-24 w-24 rounded-full bg-bg-elevated border-2 border-border flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-12 w-12 text-text-muted" />
            </div>
            <h3 className="font-display font-semibold text-xl text-text-primary mb-3">No orders yet</h3>
            <p className="text-text-secondary mb-6 max-w-sm mx-auto">
              Browse the marketplace and place your first order.
            </p>
            <Button variant="cyber" asChild>
              <Link to="/products" className="gap-2">
                Browse Items <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <OrderCard key={order.id} order={order} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
