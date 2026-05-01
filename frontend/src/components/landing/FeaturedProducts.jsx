import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, FreeMode } from 'swiper/modules'
import ProductCard from '../shared/ProductCard'
import LoadingSpinner from '../shared/LoadingSpinner'
import { productsApi } from '../../services/api'

const DEMO_PRODUCTS = [
  {
    id: 1,
    title: 'MacBook Pro 2020 - Excellent Condition',
    description: 'Barely used, comes with original charger and box.',
    price: 899.99,
    status: 'active',
    seller_name: 'Alex Johnson',
    category_name: 'Electronics',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    images: [{ id: 1, image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=70' }],
  },
  {
    id: 2,
    title: 'Calculus Early Transcendentals 8th Ed',
    description: 'James Stewart. Slight highlights, otherwise perfect.',
    price: 45.00,
    status: 'active',
    seller_name: 'Sarah M.',
    category_name: 'Textbooks',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    images: [{ id: 2, image_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=70' }],
  },
  {
    id: 3,
    title: 'IKEA Study Desk - White',
    description: 'Assembly required. Great condition, moving out.',
    price: 80.00,
    status: 'active',
    seller_name: 'Mike T.',
    category_name: 'Furniture',
    created_at: new Date(Date.now() - 259200000).toISOString(),
    images: [{ id: 3, image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=70' }],
  },
  {
    id: 4,
    title: 'Sony WH-1000XM4 Headphones',
    description: 'Noise cancelling, 6 months old. Selling because I upgraded.',
    price: 220.00,
    status: 'active',
    seller_name: 'Priya K.',
    category_name: 'Electronics',
    created_at: new Date(Date.now() - 345600000).toISOString(),
    images: [{ id: 4, image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=70' }],
  },
  {
    id: 5,
    title: 'Organic Chemistry Textbook',
    description: 'McMurry, 9th edition. Perfect condition.',
    price: 55.00,
    status: 'active',
    seller_name: 'Chris L.',
    category_name: 'Textbooks',
    created_at: new Date(Date.now() - 432000000).toISOString(),
    images: [{ id: 5, image_url: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=400&q=70' }],
  },
]

export default function FeaturedProducts() {
  const [products, setProducts] = useState(DEMO_PRODUCTS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsApi.getAll()
      .then((res) => {
        const items = res.data.data
        if (items?.length > 0) setProducts(items.slice(0, 8))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background blur orbs */}
      <div className="absolute top-1/2 left-0 h-96 w-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-0 h-96 w-96 rounded-full bg-cyan/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-2 mb-3"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-widest">Featured</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-display font-bold text-3xl sm:text-4xl text-text-primary"
            >
              Latest <span className="gradient-text">Listings</span>
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Link
              to="/products"
              className="hidden sm:flex items-center gap-2 text-sm text-primary hover:text-primary-light transition-colors font-medium"
            >
              View all listings <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>

        {/* Products slider */}
        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="Loading listings..." />
          </div>
        ) : (
          <Swiper
            modules={[Autoplay, FreeMode]}
            slidesPerView={1.2}
            spaceBetween={16}
            freeMode
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            breakpoints={{
              480: { slidesPerView: 2.2 },
              768: { slidesPerView: 3.2 },
              1024: { slidesPerView: 4.2 },
            }}
            className="!overflow-visible"
          >
            {products.map((product, i) => (
              <SwiperSlide key={product.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}

        {/* Mobile view all */}
        <div className="sm:hidden mt-6 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm text-primary font-medium"
          >
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
