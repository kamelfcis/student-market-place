import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag, Menu, X, User, Heart, MessageSquare,
  LogOut, Plus, Package, ChevronDown, Sparkles, Shield
} from 'lucide-react'
import { Button } from '../ui/button'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../lib/utils'
import { isAdmin } from '../../lib/config'

const navLinks = [
  { label: 'Browse', to: '/products' },
  { label: 'Categories', to: '/categories' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass border-b border-border shadow-card'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-dark to-violet flex items-center justify-center shadow-glow group-hover:shadow-glow-lg transition-all duration-300">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="absolute inset-0 rounded-lg bg-primary/20 blur-sm group-hover:blur-md transition-all duration-300 -z-10" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">UniMarket</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-primary bg-primary/10'
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right section */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Post button */}
                <Button
                  size="sm"
                  variant="cyber"
                  className="hidden sm:flex gap-1.5"
                  onClick={() => navigate('/sell')}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Sell
                </Button>

                {/* Favorites */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden sm:flex text-text-secondary hover:text-red-400"
                  onClick={() => navigate('/favorites')}
                >
                  <Heart className="h-5 w-5" />
                </Button>

                {/* Messages */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden sm:flex text-text-secondary hover:text-cyan"
                  onClick={() => navigate('/messages')}
                >
                  <MessageSquare className="h-5 w-5" />
                </Button>

                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-bg-elevated transition-colors"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {getInitials(user.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block text-sm text-text-secondary font-medium max-w-[100px] truncate">
                      {user.full_name?.split(' ')[0]}
                    </span>
                    <ChevronDown className={`h-3.5 w-3.5 text-text-muted transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-48 glass rounded-2xl border border-border shadow-card overflow-hidden"
                      >
                        <div className="p-3 border-b border-border">
                          <p className="text-sm font-semibold text-text-primary truncate">{user.full_name}</p>
                          <p className="text-xs text-text-muted truncate">{user.email}</p>
                        </div>
                        <div className="p-1">
                          {[
                            { icon: User, label: 'Profile', to: '/profile' },
                            { icon: Package, label: 'My Orders', to: '/orders' },
                            { icon: Heart, label: 'Favorites', to: '/favorites' },
                            { icon: MessageSquare, label: 'Messages', to: '/messages' },
                            { icon: Plus, label: 'Sell Item', to: '/sell' },
                            ...(isAdmin(user) ? [{ icon: Shield, label: 'Admin Panel', to: '/admin' }] : []),
                          ].map(({ icon: Icon, label, to }) => (
                            <button
                              key={to}
                              onClick={() => { navigate(to); setUserMenuOpen(false) }}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
                            >
                              <Icon className="h-4 w-4" />
                              {label}
                            </button>
                          ))}
                          <div className="border-t border-border mt-1 pt-1">
                            <button
                              onClick={handleLogout}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                            >
                              <LogOut className="h-4 w-4" />
                              Log out
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  Log in
                </Button>
                <Button variant="cyber" size="sm" onClick={() => navigate('/signup')}>
                  Sign up
                </Button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <Button
              size="icon"
              variant="ghost"
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden glass border-t border-border"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive ? 'text-primary bg-primary/10' : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              {user ? (
                <>
                  {[
                    { icon: Plus, label: 'Sell Item', to: '/sell' },
                    { icon: Heart, label: 'Favorites', to: '/favorites' },
                    { icon: MessageSquare, label: 'Messages', to: '/messages' },
                    { icon: User, label: 'Profile', to: '/profile' },
                  ].map(({ icon: Icon, label, to }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </NavLink>
                  ))}
                  <button
                    onClick={() => { handleLogout(); setMobileOpen(false) }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => { navigate('/login'); setMobileOpen(false) }}>Log in</Button>
                  <Button variant="cyber" className="flex-1" onClick={() => { navigate('/signup'); setMobileOpen(false) }}>Sign up</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
