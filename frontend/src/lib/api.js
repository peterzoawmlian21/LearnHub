// Axios instance pre-configured with the API base URL and JWT injection
// All API calls in the app use this instance instead of raw fetch/axios

import axios from 'axios'

const api = axios.create({
  baseURL: '/api', // Vite proxies this to http://localhost:5000/api
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: automatically attach JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor: handle 401 globally (auto logout on token expiry)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale auth data and redirect to login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      // Only redirect if not already on auth pages
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
