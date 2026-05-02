// Login Page - form with email/password validation
// Route: /login

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Redirect if already logged in
  if (user) {
    navigate('/')
    return null
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('') // Clear error on input change
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Basic validation
    if (!form.email || !form.password) {
      return setError('Email and password are required')
    }

    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Quick demo login helper
  const fillDemo = (email, password) => {
    setForm({ email, password })
    setError('')
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary-900/50">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-white">Welcome Back</h1>
          <p className="text-slate-400 mt-2">Sign in to continue learning</p>
        </div>

        {/* Demo Accounts Quick Fill */}
        <div className="card p-4 mb-6">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Quick Demo Login</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: '👑 Admin', email: 'admin@lms.com', password: 'admin123' },
              { label: '👩‍🏫 Instructor', email: 'sarah@lms.com', password: 'password123' },
              { label: '🎓 Student', email: 'alice@student.com', password: 'student123' },
              { label: '👨‍🏫 Instructor 2', email: 'mark@lms.com', password: 'password123' },
            ].map((demo) => (
              <button
                key={demo.email}
                id={`demo-${demo.label.replace(/\s+/g, '-').toLowerCase()}`}
                type="button"
                onClick={() => fillDemo(demo.email, demo.password)}
                className="text-left px-3 py-2 rounded-lg bg-slate-800/70 border border-slate-700/50 hover:border-primary-600/50 hover:bg-primary-900/20 transition-all duration-200 text-xs"
              >
                <span className="block font-medium text-slate-300">{demo.label}</span>
                <span className="text-slate-500 truncate">{demo.email}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="card p-8 space-y-5">
          {/* Error message */}
          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-900/30 border border-red-700/50 text-red-400 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {/* Email field */}
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-300 mb-2">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="input"
              autoComplete="email"
            />
          </div>

          {/* Password field */}
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-300 mb-2">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="input"
              autoComplete="current-password"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            id="login-submit-btn"
            disabled={loading}
            className="btn-primary w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          {/* Register link */}
          <p className="text-center text-slate-500 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
