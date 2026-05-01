import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/shared/ProtectedRoute'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CreateProductPage from './pages/CreateProductPage'
import ProfilePage from './pages/ProfilePage'
import FavoritesPage from './pages/FavoritesPage'
import MessagesPage from './pages/MessagesPage'
import OrdersPage from './pages/OrdersPage'
import CategoriesPage from './pages/CategoriesPage'
import AdminPage from './pages/AdminPage'

const NO_NAV = ['/login', '/signup']
const NO_FOOTER = ['/login', '/signup', '/messages']

export default function App() {
  const location = useLocation()
  const showNav = !NO_NAV.includes(location.pathname)
  const showFooter = !NO_FOOTER.includes(location.pathname)

  return (
    <AuthProvider>
      <div className="min-h-screen bg-bg text-text-primary">
        {showNav && <Navbar />}

        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/categories" element={<CategoriesPage />} />

            {/* Protected */}
            <Route path="/sell" element={<ProtectedRoute><CreateProductPage /></ProtectedRoute>} />
            <Route path="/sell/edit/:id" element={<ProtectedRoute><CreateProductPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={
              <div className="min-h-screen flex items-center justify-center text-center px-4">
                <div>
                  <div className="font-display font-bold text-8xl gradient-text mb-4">404</div>
                  <h2 className="font-display font-bold text-2xl text-text-primary mb-2">Page not found</h2>
                  <p className="text-text-secondary mb-6">The page you're looking for doesn't exist.</p>
                  <a href="/" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white">
                    ← Back to Home
                  </a>
                </div>
              </div>
            } />
          </Routes>
        </AnimatePresence>

        {showFooter && <Footer />}

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a2030',
              color: '#f1f5f9',
              border: '1px solid rgba(129, 140, 248, 0.2)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#22d3ee', secondary: '#030712' },
            },
            error: {
              iconTheme: { primary: '#f87171', secondary: '#030712' },
            },
          }}
        />
      </div>
    </AuthProvider>
  )
}
