// Root App component - sets up routing and wraps with auth context
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// Layout
import Navbar from './components/Navbar'

// Pages
import Home from './pages/Home'
import CourseDetail from './pages/CourseDetail'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import InstructorPanel from './pages/InstructorPanel'
import AdminPanel from './pages/AdminPanel'

/**
 * ProtectedRoute: redirects unauthenticated users to login
 * Optionally restricts access to specific roles
 */
function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  // Check role restriction if provided
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return children
}

/**
 * AppRoutes: defines all application routes
 */
function AppRoutes() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student dashboard - any authenticated user */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Instructor panel - INSTRUCTOR or ADMIN */}
        <Route
          path="/instructor"
          element={
            <ProtectedRoute roles={['INSTRUCTOR', 'ADMIN']}>
              <InstructorPanel />
            </ProtectedRoute>
          }
        />

        {/* Admin panel - ADMIN only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
