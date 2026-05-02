// Admin Panel - platform overview with stats, users table, and courses table
// Route: /admin (protected: ADMIN only)

import React, { useState, useEffect } from 'react'
import api from '../lib/api'

export default function AdminPanel() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview') // overview | users | courses

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Run all admin queries in parallel
      const [statsRes, usersRes, coursesRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/courses'),
      ])
      setStats(statsRes.data)
      setUsers(usersRes.data)
      setCourses(coursesRes.data)
    } catch (err) {
      console.error('Admin fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Role badge colors
  const roleBadge = (role) => {
    const colors = {
      ADMIN:      'bg-red-900/50 text-red-300 border-red-700/50',
      INSTRUCTOR: 'bg-blue-900/50 text-blue-300 border-blue-700/50',
      STUDENT:    'bg-green-900/50 text-green-300 border-green-700/50',
    }
    return colors[role] || 'bg-slate-800 text-slate-300'
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((n) => <div key={n} className="card h-28 animate-pulse bg-slate-800/50" />)}
        </div>
        <div className="card h-64 animate-pulse bg-slate-800/50" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <span className="text-2xl">👑</span>
          Admin Dashboard
        </h1>
        <p className="text-slate-400 mt-1">Platform overview and management</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <AdminStatCard
          icon="👥"
          label="Total Users"
          value={stats?.totalUsers || 0}
          color="from-blue-900/40 to-blue-800/20 border-blue-800/40"
        />
        <AdminStatCard
          icon="📚"
          label="Total Courses"
          value={stats?.totalCourses || 0}
          color="from-primary-900/40 to-primary-800/20 border-primary-800/40"
        />
        <AdminStatCard
          icon="🎓"
          label="Enrollments"
          value={stats?.totalEnrollments || 0}
          color="from-green-900/40 to-green-800/20 border-green-800/40"
        />
        <AdminStatCard
          icon="⭐"
          label="Reviews"
          value={stats?.totalReviews || 0}
          color="from-amber-900/40 to-amber-800/20 border-amber-800/40"
        />
      </div>

      {/* Users by Role Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {stats?.usersByRole?.map((group) => (
          <div key={group.role} className="card p-4 flex items-center justify-between">
            <span className={`badge border ${roleBadge(group.role)}`}>{group.role}</span>
            <span className="text-2xl font-black text-white">{group._count.id}</span>
          </div>
        ))}
      </div>

      {/* Recent Enrollments */}
      {stats?.recentEnrollments?.length > 0 && (
        <div className="card p-6 mb-10">
          <h2 className="text-lg font-bold text-slate-200 mb-4">Recent Enrollments</h2>
          <div className="space-y-2">
            {stats.recentEnrollments.map((e, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div>
                  <span className="font-medium text-slate-300">{e.user.name}</span>
                  <span className="text-slate-500"> enrolled in </span>
                  <span className="font-medium text-primary-400">{e.course.title}</span>
                </div>
                <span className="text-xs text-slate-600">
                  {new Date(e.enrolledAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-slate-900/50 rounded-xl border border-slate-800 w-fit">
        {[
          { id: 'users', label: `Users (${users.length})` },
          { id: 'courses', label: `Courses (${courses.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            id={`admin-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${activeTab === tab.id
                ? 'bg-primary-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Users Table */}
      {activeTab === 'users' && (
        <div className="card overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-900/70 border-b border-slate-800">
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">User</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Email</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Role</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Courses</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Enrolled</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, idx) => (
                  <tr
                    key={u.id}
                    id={`user-row-${u.id}`}
                    className={`border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors
                      ${idx % 2 === 0 ? 'bg-transparent' : 'bg-slate-900/20'}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                          {u.name[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-200">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`badge border ${roleBadge(u.role)}`}>{u.role}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{u._count?.courses || 0}</td>
                    <td className="px-6 py-4 text-slate-300">{u._count?.enrollments || 0}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Courses Table */}
      {activeTab === 'courses' && (
        <div className="card overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-900/70 border-b border-slate-800">
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Course</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Instructor</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Category</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Price</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Lessons</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Students</th>
                  <th className="text-left px-6 py-4 text-slate-400 font-semibold">Reviews</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c, idx) => (
                  <tr
                    key={c.id}
                    id={`course-row-${c.id}`}
                    className={`border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors
                      ${idx % 2 === 0 ? 'bg-transparent' : 'bg-slate-900/20'}`}
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-200 max-w-xs truncate">{c.title}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{c.instructor?.name}</td>
                    <td className="px-6 py-4">
                      <span className="badge bg-slate-800 text-slate-400 border border-slate-700/50">
                        {c.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {c.price === 0 ? <span className="text-green-400">Free</span> : `$${c.price.toFixed(2)}`}
                    </td>
                    <td className="px-6 py-4 text-slate-300">{c._count?.lessons || 0}</td>
                    <td className="px-6 py-4 text-slate-300">{c._count?.enrollments || 0}</td>
                    <td className="px-6 py-4 text-slate-300">{c._count?.reviews || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// Admin stat card component
function AdminStatCard({ icon, label, value, color }) {
  return (
    <div className={`card p-5 bg-gradient-to-br ${color} border`}>
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-3xl font-black text-white">{value.toLocaleString()}</p>
      <p className="text-slate-400 text-sm mt-1">{label}</p>
    </div>
  )
}
