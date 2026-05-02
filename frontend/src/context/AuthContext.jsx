// Authentication Context
// Provides global auth state (user, token) and helper functions to all components
// Uses React Context API + localStorage for session persistence

import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

// Create the context
const AuthContext = createContext(null)

/**
 * AuthProvider wraps the whole app and provides auth state
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)      // decoded user object
  const [loading, setLoading] = useState(true) // initial load from localStorage

  // Restore auth state from localStorage on app startup
  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (savedUser && token) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  /**
   * Login: stores token + user in localStorage and updates state
   */
  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    const { token, user: userData } = response.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  /**
   * Register: creates account, then auto-logs in
   */
  const register = async (name, email, password, role = 'STUDENT') => {
    const response = await api.post('/auth/register', { name, email, password, role })
    const { token, user: userData } = response.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  /**
   * Logout: clears all auth data
   */
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  // Helper role checks
  const isAdmin = user?.role === 'ADMIN'
  const isInstructor = user?.role === 'INSTRUCTOR'
  const isStudent = user?.role === 'STUDENT'

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isInstructor, isStudent }}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Custom hook - use this instead of useContext(AuthContext) everywhere
 */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
