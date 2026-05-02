// Course Card component - displays course info in a grid
// Used on the Home page course listing

import React from 'react'
import { Link } from 'react-router-dom'
import StarRating from './StarRating'

export default function CourseCard({ course }) {
  const {
    id,
    title,
    description,
    thumbnail,
    price,
    category,
    instructor,
    avgRating,
    _count,
  } = course

  // Truncate long descriptions for card display
  const shortDesc = description?.length > 100 ? description.slice(0, 100) + '...' : description

  // Category color mapping for visual variety
  const categoryColors = {
    'Web Development': 'bg-blue-900/50 text-blue-300 border-blue-700/50',
    'Data Science':    'bg-purple-900/50 text-purple-300 border-purple-700/50',
    'Design':          'bg-pink-900/50 text-pink-300 border-pink-700/50',
    'Business':        'bg-green-900/50 text-green-300 border-green-700/50',
    'General':         'bg-slate-800/50 text-slate-300 border-slate-600/50',
  }
  const catColor = categoryColors[category] || categoryColors['General']

  return (
    <Link
      to={`/courses/${id}`}
      id={`course-card-${id}`}
      className="card group flex flex-col overflow-hidden hover:border-primary-700/50 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Thumbnail */}
      <div className="relative h-48 overflow-hidden bg-slate-800">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              // Fallback gradient if image fails
              e.target.style.display = 'none'
              e.target.nextSibling.style.display = 'flex'
            }}
          />
        ) : null}
        {/* Gradient fallback */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-primary-900 to-slate-900 flex items-center justify-center"
          style={{ display: thumbnail ? 'none' : 'flex' }}
        >
          <svg className="w-16 h-16 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        {/* Price badge overlay */}
        <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm text-white font-bold text-sm">
          {price === 0 ? '🆓 Free' : `$${price.toFixed(2)}`}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        {/* Category badge */}
        <span className={`badge border ${catColor} mb-3 self-start`}>{category}</span>

        {/* Title */}
        <h3 className="font-bold text-slate-100 text-lg leading-snug mb-2 group-hover:text-primary-300 transition-colors">
          {title}
        </h3>

        {/* Description */}
        <p className="text-slate-400 text-sm leading-relaxed flex-1 mb-4">{shortDesc}</p>

        {/* Stats row */}
        <div className="flex items-center justify-between text-sm text-slate-400 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-1">
            <StarRating rating={avgRating || 0} showValue={true} />
            <span className="text-slate-600">({_count?.reviews || 0})</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              {_count?.enrollments || 0}
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              {_count?.lessons || 0} lessons
            </span>
          </div>
        </div>

        {/* Instructor */}
        <p className="text-xs text-slate-500 mt-3">By {instructor?.name}</p>
      </div>
    </Link>
  )
}
