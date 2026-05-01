import { motion, useInView } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'
import { ShoppingBag, Users, Star, Zap } from 'lucide-react'

function CountUp({ end, duration = 2 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = end / (duration * 60)
    const timer = setInterval(() => {
      start += step
      if (start >= end) { setCount(end); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 1000 / 60)
    return () => clearInterval(timer)
  }, [inView, end, duration])

  return <span ref={ref}>{count.toLocaleString()}</span>
}

const stats = [
  { icon: ShoppingBag, value: 500, suffix: '+', label: 'Products Listed', color: 'from-primary-dark to-primary' },
  { icon: Users, value: 1200, suffix: '+', label: 'Active Students', color: 'from-cyan to-primary' },
  { icon: Star, value: 98, suffix: '%', label: 'Satisfaction Rate', color: 'from-violet to-primary' },
  { icon: Zap, value: 24, suffix: '/7', label: 'Always Available', color: 'from-pink-500 to-violet' },
]

export default function StatsSection() {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-full max-w-2xl bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-full max-w-2xl bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map(({ icon: Icon, value, suffix, label, color }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 text-center group"
            >
              <div className={`mx-auto mb-4 h-12 w-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <div className="font-display font-bold text-3xl text-text-primary mb-1">
                <CountUp end={value} />{suffix}
              </div>
              <div className="text-sm text-text-secondary">{label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
