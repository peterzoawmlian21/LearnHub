// Home Page - Landing page with hero section and course catalog
// Features: animated hero, search bar, category filters, course grid

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import CourseCard from '../components/CourseCard'

const CATEGORIES = ['All', 'Web Development', 'Data Science', 'Design', 'Business', 'General']

export default function Home() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce search input to avoid excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(timer)
  }, [search])

  // Fetch courses whenever search or category changes
  useEffect(() => {
    fetchCourses()
  }, [debouncedSearch, category])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const params = {}
      if (debouncedSearch) params.search = debouncedSearch
      if (category !== 'All') params.category = category
      const res = await api.get('/courses', { params })
      setCourses(res.data)
    } catch (err) {
      console.error('Failed to fetch courses:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-primary-950 to-slate-950 pt-20 pb-28">
        {/* Decorative blurred orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary-700/50 text-primary-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse-slow" />
            Trusted by 10,000+ learners worldwide
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
            Learn Without
            <span className="block text-gradient">Limits</span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Unlock your potential with expert-led courses in web development,
            data science, design, and more. Start learning today, for free.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/register" className="btn-primary text-base px-8 py-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Start Learning Free
            </Link>
            <a href="#courses" className="btn-secondary text-base px-8 py-4">
              Browse Courses
            </a>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-8">
            {[
              { value: '50+', label: 'Expert Courses' },
              { value: '10K+', label: 'Students' },
              { value: '4.9★', label: 'Avg Rating' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-black text-white">{stat.value}</p>
                <p className="text-slate-500 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Course Catalog ────────────────────────────────────────────── */}
      <section id="courses" className="max-w-7xl mx-auto px-4 py-16">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-white">All Courses</h2>
            <p className="text-slate-400 mt-1">{courses.length} course{courses.length !== 1 ? 's' : ''} available</p>
          </div>

          {/* Search input */}
          <div className="relative max-w-sm w-full">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="course-search"
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Category filter tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              id={`category-${cat.replace(/\s+/g, '-').toLowerCase()}`}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                ${category === cat
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50'
                  : 'bg-slate-800/70 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50 hover:text-slate-200'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Course grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card h-80 animate-pulse bg-slate-800/50" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-slate-300 mb-2">No courses found</h3>
            <p className="text-slate-500">Try a different search term or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
