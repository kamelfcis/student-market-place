import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, UserPlus, Sparkles, ArrowLeft, CheckCircle } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const RIGHT_IMAGE = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80'

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name || !form.email || !form.password) { toast.error('Please fill required fields'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await signup(form)
      toast.success('Account created! Welcome to UniMarket 🎉')
      navigate('/products')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — Form */}
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-bg relative order-2 lg:order-1"
      >
        <div className="absolute inset-0 grid-bg opacity-20" />

        <div className="relative w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-dark to-violet shadow-glow flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">UniMarket</span>
          </div>

          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl text-text-primary mb-2">Create account</h1>
            <p className="text-text-secondary">
              Already have one?{' '}
              <Link to="/login" className="text-primary hover:text-primary-light font-medium transition-colors">
                Log in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name <span className="text-red-400">*</span></Label>
              <Input
                id="name"
                type="text"
                placeholder="Your full name"
                value={form.full_name}
                onChange={update('full_name')}
                autoComplete="name"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address <span className="text-red-400">*</span></Label>
              <Input
                id="email"
                type="email"
                placeholder="you@university.edu"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number <span className="text-text-muted">(optional)</span></Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={form.phone}
                onChange={update('phone')}
                autoComplete="tel"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password <span className="text-red-400">*</span></Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={update('password')}
                  className="pr-12"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.password && (
                <div className="flex items-center gap-1.5 mt-1">
                  <div className={`h-1 flex-1 rounded-full transition-colors ${form.password.length >= 6 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  <span className={`text-xs ${form.password.length >= 6 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {form.password.length >= 6 ? 'Strong enough' : 'Too short'}
                  </span>
                </div>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              variant="cyber"
              className="w-full mt-2"
              disabled={loading}
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                />
              ) : (
                <>
                  <UserPlus className="h-5 w-5" />
                  Create Free Account
                </>
              )}
            </Button>

            <p className="text-xs text-center text-text-muted">
              By signing up you agree to our{' '}
              <span className="text-primary cursor-pointer">Terms of Service</span>
            </p>
          </form>
        </div>
      </motion.div>

      {/* Right — Image/Branding */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden order-1 lg:order-2"
      >
        <img src={RIGHT_IMAGE} alt="Campus" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-bl from-bg/90 via-bg/70 to-violet/60" />
        <div className="absolute inset-0 grid-bg opacity-30" />

        <div className="absolute top-1/3 right-1/4 h-48 w-48 rounded-full bg-violet/20 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 h-32 w-32 rounded-full bg-cyan/20 blur-2xl" />

        <div className="relative flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2 self-end">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-dark to-violet shadow-glow flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl gradient-text">UniMarket</span>
          </Link>

          <div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-display font-bold text-4xl text-white leading-tight mb-4"
            >
              Join your campus marketplace today
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-white/70 text-lg mb-8"
            >
              Free forever. No hidden fees. Start buying and selling in minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-3"
            >
              {[
                'Post your first listing for free',
                'Connect with students on campus',
                'Safe and secure transactions',
                'Real-time messaging with buyers',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-white/80 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  {item}
                </div>
              ))}
            </motion.div>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-white/40 text-xs">UniMarket © 2025</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
