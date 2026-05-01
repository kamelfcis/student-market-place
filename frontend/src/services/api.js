import axios from 'axios'

// Dev: leave VITE_API_URL unset → baseURL '/api' (Vite proxy → backend, see vite.config.js).
// Production / no proxy: set VITE_API_URL=http://localhost:3002/api (must include /api).
const baseURL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authApi = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
}

// Users
export const usersApi = {
  getProfile: () => api.get('/users/profile'),
}

// Products
export const productsApi = {
  getAll: () => api.get('/products'),
  getOne: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
}

// Categories
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getOne: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

// Messages
export const messagesApi = {
  send: (data) => api.post('/messages', data),
  getConversation: (userId) => api.get(`/messages?with=${userId}`),
}

// Ratings
export const ratingsApi = {
  add: (data) => api.post('/ratings', data),
  getForUser: (userId) => api.get(`/ratings/user/${userId}`),
}

// Favorites
export const favoritesApi = {
  getAll: () => api.get('/favorites'),
  add: (productId) => api.post('/favorites', { product_id: productId }),
  remove: (productId) => api.delete(`/favorites/${productId}`),
}

// Orders
export const ordersApi = {
  getMyOrders: () => api.get('/orders'),
  create: (data) => api.post('/orders', data),
}

export default api
