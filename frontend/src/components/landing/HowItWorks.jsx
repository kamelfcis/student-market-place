import { motion } from 'framer-motion'
import { UserPlus, Search, MessageSquare, ShoppingBag } from 'lucide-react'

const steps = [
  {
    icon: UserPlus,
    step: '01',
    title: 'Create Your Account',
    desc: 'Sign up for free with your student email. Verify your account and set up your profile in minutes.',
    color: 'text-primary',
    bg: 'bg-primary/10',
    border: 'border-primary/30',
    glow: 'shadow-[0_0_20px_rgba(99,102,241,0.15)]',
  },
  {
    icon: Search,
    step: '02',
    title: 'Browse & Discover',
    desc: 'Search by category, price range, or keyword. Filter results to find exactly what you need on campus.',
    color: 'text-cyan',
    bg: 'bg-cyan/10',
    border: 'border-cyan/30',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.15)]',
  },
  {
    icon: MessageSquare,
    step: '03',
    title: 'Chat with Sellers',
    desc: 'Message sellers directly through our built-in chat. Ask questions, negotiate, and arrange meetups safely.',
    color: 'text-violet',
    bg: 'bg-violet/10',
    border: 'border-violet/30',
    glow: 'shadow-[0_0_20px_rgba(167,139,250,0.15)]',
  },
  {
    icon: ShoppingBag,
    step: '04',
    title: 'Buy or Sell',
    desc: 'Complete transactions safely. Leave reviews for buyers and sellers to build a trusted campus community.',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/30',
    glow: 'shadow-[0_0_20px_rgba(236,72,153,0.15)]',
  },
]

export default function HowItWorks() {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Connecting line */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden lg:block">
        <div className="h-px w-[800px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 mb-4"
          >
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-violet" />
            <span className="text-xs font-semibold text-violet uppercase tracking-widest">How It Works</span>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-violet" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display font-bold text-3xl sm:text-4xl text-text-primary"
          >
            Trading Made <span className="gradient-text">Simple</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-text-secondary max-w-xl mx-auto"
          >
            Four simple steps to start buying and selling in your campus community.
          </motion.p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(({ icon: Icon, step, title, desc, color, bg, border, glow }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative group"
            >
              <div className={`glass-card rounded-2xl p-6 h-full border ${border} ${glow} transition-all duration-300`}>
                {/* Step number */}
                <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-bg-surface border border-border flex items-center justify-center">
                  <span className="text-xs font-bold text-text-muted">{step}</span>
                </div>

                {/* Icon */}
                <div className={`h-12 w-12 rounded-2xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>

                <h3 className="font-display font-semibold text-text-primary mb-2">{title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
