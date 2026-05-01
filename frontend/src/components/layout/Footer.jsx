import { Link } from 'react-router-dom'
import { Sparkles, Github, Twitter, Mail, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-border bg-bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-dark to-violet flex items-center justify-center shadow-glow">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg gradient-text">UniMarket</span>
            </div>
            <p className="text-text-muted text-sm leading-relaxed max-w-xs">
              The premier student-to-student marketplace. Buy, sell, and trade textbooks, electronics, furniture, and more on campus.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[
                { icon: Github, href: '#' },
                { icon: Twitter, href: '#' },
                { icon: Mail, href: '#' },
              ].map(({ icon: Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="h-9 w-9 rounded-xl border border-border flex items-center justify-center text-text-muted hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-4">Marketplace</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Browse Products', to: '/products' },
                { label: 'Categories', to: '/categories' },
                { label: 'Sell an Item', to: '/sell' },
                { label: 'My Favorites', to: '/favorites' },
              ].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-text-secondary hover:text-primary transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-4">Account</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Sign Up', to: '/signup' },
                { label: 'Log In', to: '/login' },
                { label: 'My Profile', to: '/profile' },
                { label: 'Messages', to: '/messages' },
              ].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-text-secondary hover:text-primary transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} UniMarket. Built with{' '}
            <Heart className="inline h-3 w-3 text-red-400 fill-current" />{' '}
            for students.
          </p>
          <p className="text-xs text-text-muted">
            A Graduation Project 2025
          </p>
        </div>
      </div>
    </footer>
  )
}
