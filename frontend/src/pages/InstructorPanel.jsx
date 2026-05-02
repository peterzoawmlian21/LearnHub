// Instructor Panel - create, edit, and delete own courses and lessons
// Route: /instructor (protected: INSTRUCTOR or ADMIN)

import React, { useState, useEffect } from 'react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

export default function InstructorPanel() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCourseForm, setShowCourseForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null) // null = create mode
  const [selectedCourse, setSelectedCourse] = useState(null) // for managing lessons
  const [courseForm, setCourseForm] = useState({
    title: '', description: '', thumbnail: '', price: '', category: 'Web Development',
  })
  const [lessonForm, setLessonForm] = useState({ title: '', content: '', videoUrl: '' })
  const [formError, setFormError] = useState('')
  const [lessonError, setLessonError] = useState('')
  const [saving, setSaving] = useState(false)

  const CATEGORIES = ['Web Development', 'Data Science', 'Design', 'Business', 'General']

  useEffect(() => {
    fetchMyCourses()
  }, [])

  // Fetch all courses and filter to those belonging to this instructor
  const fetchMyCourses = async () => {
    try {
      const res = await api.get('/courses')
      // Filter to only show instructor's own courses
      const mine = res.data.filter((c) => c.instructor?.id === user?.id || user?.role === 'ADMIN')
      setCourses(mine)
    } catch (err) {
      console.error('Failed to fetch courses:', err)
    } finally {
      setLoading(false)
    }
  }

  const openCreateForm = () => {
    setEditingCourse(null)
    setCourseForm({ title: '', description: '', thumbnail: '', price: '', category: 'Web Development' })
    setFormError('')
    setShowCourseForm(true)
  }

  const openEditForm = (course) => {
    setEditingCourse(course)
    setCourseForm({
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail || '',
      price: course.price,
      category: course.category,
    })
    setFormError('')
    setShowCourseForm(true)
  }

  const handleSaveCourse = async (e) => {
    e.preventDefault()
    if (!courseForm.title || !courseForm.description) {
      return setFormError('Title and description are required')
    }
    setSaving(true)
    setFormError('')
    try {
      if (editingCourse) {
        // Update existing course
        await api.put(`/courses/${editingCourse.id}`, courseForm)
      } else {
        // Create new course
        await api.post('/courses', courseForm)
      }
      setShowCourseForm(false)
      fetchMyCourses()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Delete this course? This cannot be undone.')) return
    try {
      await api.delete(`/courses/${courseId}`)
      fetchMyCourses()
      if (selectedCourse?.id === courseId) setSelectedCourse(null)
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed')
    }
  }

  const handleAddLesson = async (e) => {
    e.preventDefault()
    if (!lessonForm.title || !lessonForm.content) {
      return setLessonError('Title and content are required')
    }
    setLessonError('')
    try {
      await api.post(`/courses/${selectedCourse.id}/lessons`, lessonForm)
      setLessonForm({ title: '', content: '', videoUrl: '' })
      // Refresh course lessons
      const res = await api.get(`/courses/${selectedCourse.id}`)
      setSelectedCourse(res.data)
      fetchMyCourses()
    } catch (err) {
      setLessonError(err.response?.data?.error || 'Failed to add lesson')
    }
  }

  const handleDeleteLesson = async (lessonId) => {
    if (!confirm('Delete this lesson?')) return
    try {
      await api.delete(`/courses/${selectedCourse.id}/lessons/${lessonId}`)
      const res = await api.get(`/courses/${selectedCourse.id}`)
      setSelectedCourse(res.data)
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed')
    }
  }

  const openLessonManager = async (course) => {
    try {
      const res = await api.get(`/courses/${course.id}`)
      setSelectedCourse(res.data)
    } catch (err) {
      alert('Failed to load course details')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-black text-white">Instructor Panel</h1>
          <p className="text-slate-400 mt-1">Manage your courses and lesson content</p>
        </div>
        <button id="create-course-btn" onClick={openCreateForm} className="btn-primary">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Course
        </button>
      </div>

      {/* Course Form Modal */}
      {showCourseForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card p-8 w-full max-w-lg animate-slide-up">
            <h2 className="text-xl font-bold text-white mb-6">
              {editingCourse ? 'Edit Course' : 'Create New Course'}
            </h2>
            <form onSubmit={handleSaveCourse} className="space-y-4">
              {formError && (
                <p className="text-red-400 text-sm px-3 py-2 bg-red-900/20 rounded-lg border border-red-800/50">{formError}</p>
              )}
              <div>
                <label className="text-sm text-slate-300 mb-1 block">Title *</label>
                <input
                  id="course-title-input"
                  className="input"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="e.g. Complete JavaScript Course"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-1 block">Description *</label>
                <textarea
                  id="course-description-input"
                  className="input resize-none"
                  rows={4}
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  placeholder="Describe what students will learn..."
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-1 block">Thumbnail URL</label>
                <input
                  id="course-thumbnail-input"
                  className="input"
                  value={courseForm.thumbnail}
                  onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-300 mb-1 block">Price ($)</label>
                  <input
                    id="course-price-input"
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    value={courseForm.price}
                    onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-300 mb-1 block">Category</label>
                  <select
                    id="course-category-select"
                    className="input"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  id="save-course-btn"
                  disabled={saving}
                  className="btn-primary flex-1 justify-center disabled:opacity-60"
                >
                  {saving ? 'Saving...' : (editingCourse ? 'Update Course' : 'Create Course')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCourseForm(false)}
                  className="btn-secondary px-4"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Two-column layout: courses list | lesson manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Left: Courses List */}
        <div>
          <h2 className="text-lg font-bold text-slate-200 mb-4">
            Your Courses ({courses.length})
          </h2>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => <div key={n} className="card h-24 animate-pulse bg-slate-800/50" />)}
            </div>
          ) : courses.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-slate-400 mb-4">No courses yet. Create your first course!</p>
              <button onClick={openCreateForm} className="btn-primary inline-flex">
                Get Started
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className={`card p-4 cursor-pointer transition-all duration-200
                    ${selectedCourse?.id === course.id
                      ? 'border-primary-600/70 bg-primary-950/30'
                      : 'hover:border-slate-600/50'
                    }`}
                  onClick={() => openLessonManager(course)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-200 truncate">{course.title}</h3>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span>{course.category}</span>
                        <span>{course._count?.lessons || 0} lessons</span>
                        <span>{course._count?.enrollments || 0} students</span>
                        <span>${course.price?.toFixed(2) || '0.00'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        id={`edit-course-${course.id}`}
                        onClick={() => openEditForm(course)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-primary-300 hover:bg-primary-900/30 transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        id={`delete-course-${course.id}`}
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition-colors"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Lesson Manager */}
        <div>
          {selectedCourse ? (
            <>
              <h2 className="text-lg font-bold text-slate-200 mb-4">
                Lessons: <span className="text-primary-400">{selectedCourse.title}</span>
              </h2>

              {/* Add Lesson Form */}
              <div className="card p-5 mb-4">
                <h3 className="font-semibold text-slate-300 mb-3 text-sm">Add New Lesson</h3>
                <form onSubmit={handleAddLesson} className="space-y-3">
                  {lessonError && (
                    <p className="text-red-400 text-xs">{lessonError}</p>
                  )}
                  <input
                    id="lesson-title-input"
                    className="input text-sm"
                    placeholder="Lesson title"
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  />
                  <textarea
                    id="lesson-content-input"
                    className="input text-sm resize-none"
                    rows={3}
                    placeholder="Lesson content..."
                    value={lessonForm.content}
                    onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  />
                  <input
                    id="lesson-video-input"
                    className="input text-sm"
                    placeholder="Video URL (optional)"
                    value={lessonForm.videoUrl}
                    onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                  />
                  <button type="submit" id="add-lesson-btn" className="btn-primary text-sm py-2 px-4">
                    Add Lesson
                  </button>
                </form>
              </div>

              {/* Lessons List */}
              <div className="space-y-2">
                {selectedCourse.lessons?.length === 0 ? (
                  <p className="text-slate-500 text-sm">No lessons yet. Add the first one above!</p>
                ) : (
                  selectedCourse.lessons?.map((lesson, idx) => (
                    <div key={lesson.id} className="card p-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-md bg-primary-900/50 border border-primary-700/50 flex items-center justify-center text-primary-300 text-xs font-bold flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-medium text-slate-200 text-sm">{lesson.title}</p>
                          <p className="text-slate-500 text-xs mt-0.5 line-clamp-2">{lesson.content}</p>
                        </div>
                      </div>
                      <button
                        id={`delete-lesson-${lesson.id}`}
                        onClick={() => handleDeleteLesson(lesson.id)}
                        className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors flex-shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="card p-8 text-center h-full flex flex-col items-center justify-center">
              <div className="text-5xl mb-3">📋</div>
              <h3 className="text-slate-400 font-medium">Select a course to manage its lessons</h3>
              <p className="text-slate-600 text-sm mt-1">Click on any course on the left</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
