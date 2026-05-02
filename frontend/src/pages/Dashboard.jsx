// Student Dashboard - shows enrolled courses and learning progress
// Route: /dashboard (protected)

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import StarRating from '../components/StarRating'

export default function Dashboard() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEnrollments()
  }, [])

  const fetchEnrollments = async () => {
    try {
      const res = await api.get('/my-courses')
      setEnrollments(res.data)
    } catch (err) {
      console.error('Failed to fetch enrolled courses:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-4 mb-2">
          {/* User avatar */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-2xl font-black shadow-lg">
            {user?.name[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">
              Welcome back, <span className="text-gradient">{user?.name.split(' ')[0]}</span>!
            </h1>
            <p className="text-slate-400">{user?.email} • <span className="capitalize">{user?.role?.toLowerCase()}</span></p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard
          icon="📚"
          label="Enrolled Courses"
          value={enrollments.length}
          color="from-primary-900/50 to-primary-800/30 border-primary-700/30"
        />
        <StatCard
          icon="✅"
          label="In Progress"
          value={enrollments.length}
          color="from-blue-900/50 to-blue-800/30 border-blue-700/30"
        />
        <StatCard
          icon="🎯"
          label="Total Lessons"
          value={enrollments.reduce((sum, e) => sum + (e.course?._count?.lessons || 0), 0)}
          color="from-accent-900/50 to-accent-800/30 border-accent-700/30"
        />
      </div>

      {/* Enrolled Courses */}
      <section>
        <h2 className="text-xl font-bold text-white mb-6">My Learning</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card h-40 animate-pulse bg-slate-800/50" />
            ))}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-6xl mb-4">🎓</div>
            <h3 className="text-xl font-bold text-slate-300 mb-2">No courses yet</h3>
            <p className="text-slate-500 mb-6">Start your learning journey by enrolling in a course!</p>
            <Link to="/" className="btn-primary inline-flex">Browse Courses</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrollments.map((enrollment) => (
              <EnrolledCourseCard key={enrollment.id} enrollment={enrollment} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

// Stats card component
function StatCard({ icon, label, value, color }) {
  return (
    <div className={`card p-5 bg-gradient-to-br ${color} border`}>
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-3xl font-black text-white">{value}</p>
      <p className="text-slate-400 text-sm">{label}</p>
    </div>
  )
}

// Individual enrolled course card
function EnrolledCourseCard({ enrollment }) {
  const { course, enrolledAt } = enrollment

  return (
    <div className="card p-5 flex gap-4 hover:border-primary-700/50 transition-all duration-200">
      {/* Thumbnail */}
      <div className="w-24 h-20 rounded-xl overflow-hidden bg-slate-800 flex-shrink-0">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary-900 to-slate-800 flex items-center justify-center text-2xl">
            📖
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-slate-200 leading-snug mb-1 truncate">{course.title}</h3>
        <p className="text-xs text-slate-500 mb-2">
          By {course.instructor?.name} • Enrolled {new Date(enrolledAt).toLocaleDateString()}
        </p>

        {/* Progress indicator (simulated at 100% since we don't track per-lesson completion) */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full w-1/3" />
          </div>
          <span className="text-xs text-slate-500">{course._count?.lessons || 0} lessons</span>
        </div>

        <div className="flex items-center justify-between">
          <StarRating rating={course.avgRating || 0} />
          <Link
            to={`/courses/${course.id}`}
            id={`continue-course-${course.id}`}
            className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
          >
            Continue →
          </Link>
        </div>
      </div>
    </div>
  )
}
