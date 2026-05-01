import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const categories = [
  {
    name: 'Textbooks',
    count: '120+ items',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=70',
    gradient: 'from-blue-600/80 to-primary-dark/80',
    to: '/products',
  },
  {
    name: 'Electronics',
    count: '85+ items',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=400&q=70',
    gradient: 'from-cyan/70 to-primary-dark/80',
    to: '/products',
  },
  {
    name: 'Furniture',
    count: '60+ items',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=70',
    gradient: 'from-amber-600/70 to-orange-700/80',
    to: '/products',
  },
  {
    name: 'Clothing',
    count: '200+ items',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=400&q=70',
    gradient: 'from-pink-600/70 to-violet/80',
    to: '/products',
  },
  {
    name: 'Sports',
    count: '45+ items',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=400&q=70',
    gradient: 'from-emerald-600/70 to-cyan/80',
    to: '/products',
  },
  {
    name: 'Art & Supplies',
    count: '30+ items',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=70',
    gradient: 'from-violet/70 to-pink-600/80',
    to: '/products',
  },
]

export default function CategoriesSection() {
  return (
    <section className="py-20 relative">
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
              <div className="h-1 w-6 rounded-full bg-cyan" />
              <span className="text-xs font-semibold text-cyan uppercase tracking-widest">Categories</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-display font-bold text-3xl sm:text-4xl text-text-primary"
            >
              Shop by <span className="gradient-text">Category</span>
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Link
              to="/categories"
              className="hidden sm:flex items-center gap-2 text-sm text-primary hover:text-primary-light transition-colors"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
            >
              <Link to={cat.to} className="block group">
                <div className="relative h-36 rounded-2xl overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-b ${cat.gradient}`} />
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-3 text-center">
                    <h3 className="text-white font-semibold text-sm font-display">{cat.name}</h3>
                    <p className="text-white/70 text-xs mt-0.5">{cat.count}</p>
                  </div>
                  {/* Glow on hover */}
                  <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 group-hover:ring-primary/40 transition-all duration-300" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
