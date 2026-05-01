import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '../ui/button'
import { useAuth } from '../../context/AuthContext'

export default function CTASection() {
  const { user } = useAuth()

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl border border-primary/20 p-12 shadow-glow-lg"
        >
          {/* Icon */}
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-dark to-violet shadow-glow mb-6">
            <Sparkles className="h-8 w-8 text-white" />
          </div>

          <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-text-primary mb-4">
            Ready to{' '}
            <span className="gradient-text">Trade</span>?
          </h2>

          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
            Join thousands of students already buying and selling on UniMarket. Set up your free account and post your first listing in under 2 minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <>
                <Button size="xl" variant="cyber" asChild>
                  <Link to="/sell">
                    <Sparkles className="h-5 w-5" />
                    Post a Listing
                  </Link>
                </Button>
                <Button size="xl" variant="outline" asChild>
                  <Link to="/products">
                    Browse Items <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button size="xl" variant="cyber" asChild>
                  <Link to="/signup">
                    <Sparkles className="h-5 w-5" />
                    Get Started Free
                  </Link>
                </Button>
                <Button size="xl" variant="outline" asChild>
                  <Link to="/products">
                    Browse First <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </>
            )}
          </div>

          <p className="mt-6 text-xs text-text-muted">
            Free forever for students. No credit card required.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
