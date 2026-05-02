// Course Detail Page
// Shows full course info, lesson list, enroll button, and reviews
// Route: /courses/:id

import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import StarRating from '../components/StarRating'

export default function CourseDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [openLesson, setOpenLesson] = useState(null) // accordion state

  useEffect(() => {
    fetchCourse()
    if (user) checkEnrollment()
  }, [id, user])

  const fetchCourse = async () => {
    try {
      const res = await api.get(`/courses/${id}`)
      setCourse(res.data)
    } catch (err) {
      console.error('Course not found:', err)
    } finally {
      setLoading(false)
    }
  }

  // Check if current user is enrolled in this course
  const checkEnrollment = async () => {
    try {
      const res = await api.get('/my-courses')
      const isEnrolled = res.data.some((e) => e.courseId === parseInt(id))
      setEnrolled(isEnrolled)
    } catch {
      // User not logged in or error - ignore
    }
  }

  const handleEnroll = async () => {
    if (!user) return navigate('/login')
    setEnrolling(true)
    try {
      await api.post(`/enroll/${id}`)
      setEnrolled(true)
    } catch (err) {
      alert(err.response?.data?.error || 'Enrollment failed')
    } finally {
      setEnrolling(false)
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    setReviewError('')
    setSubmittingReview(true)
    try {
      await api.post(`/courses/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      })
      setReviewComment('')
      fetchCourse() // Refresh to show new review
    } catch (err) {
      setReviewError(err.response?.data?.error || 'Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse">
        <div className="h-64 bg-slate-800 rounded-2xl mb-8" />
        <div className="h-8 bg-slate-800 rounded w-2/3 mb-4" />
        <div className="h-4 bg-slate-800 rounded w-full mb-2" />
        <div className="h-4 bg-slate-800 rounded w-5/6" />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="text-center py-24">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-2xl font-bold text-slate-300">Course not found</h2>
        <Link to="/" className="btn-primary mt-6 inline-flex">Back to Courses</Link>
      </div>
    )
  }

  // Check if current user already reviewed this course
  const userReview = course.reviews?.find((r) => r.userId === user?.id)
  const isOwner = user?.id === course.instructorId

  return (
    <div className="animate-fade-in">
      {/* ── Hero Banner ───────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-r from-slate-950 via-primary-950 to-slate-950 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-12 flex flex-col md:flex-row gap-8">

          {/* Left: course info */}
          <div className="flex-1">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
              <Link to="/" className="hover:text-slate-300 transition-colors">Courses</Link>
              <span>/</span>
              <span className="text-slate-400">{course.category}</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">
              {course.title}
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed mb-6">{course.description}</p>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <StarRating rating={course.avgRating || 0} size="lg" />
                <span>({course.reviews?.length || 0} reviews)</span>
              </div>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                {course._count?.enrollments || 0} students enrolled
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                By {course.instructor?.name}
              </span>
            </div>
          </div>

          {/* Right: Enroll card */}
          <div className="md:w-80 flex-shrink-0">
            <div className="card p-6 sticky top-24">
              {/* Thumbnail */}
              {course.thumbnail && (
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-40 object-cover rounded-xl mb-4"
                />
              )}

              {/* Price */}
              <div className="text-3xl font-black text-white mb-4">
                {course.price === 0 ? (
                  <span className="text-green-400">Free</span>
                ) : (
                  `$${course.price.toFixed(2)}`
                )}
              </div>

              {/* Enroll / Already enrolled */}
              {isOwner ? (
                <div className="w-full py-3 rounded-xl text-center bg-slate-800 text-slate-400 text-sm font-medium">
                  You created this course
                </div>
              ) : enrolled ? (
                <div className="space-y-3">
                  <div className="w-full py-3 rounded-xl text-center bg-green-900/30 border border-green-700/50 text-green-400 font-semibold flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Enrolled
                  </div>
                  <Link to="/dashboard" className="btn-secondary w-full justify-center text-sm py-2">
                    Go to Dashboard
                  </Link>
                </div>
              ) : (
                <button
                  id="enroll-btn"
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="btn-primary w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {enrolling ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Enrolling...
                    </>
                  ) : (
                    'Enroll Now'
                  )}
                </button>
              )}

              {/* Course highlights */}
              <ul className="mt-5 space-y-2 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
                  </svg>
                  {course.lessons?.length || 0} lessons
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Category: {course.category}
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Lifetime access
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">

        {/* Lessons accordion */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">
            Course Curriculum
            <span className="text-slate-500 text-base font-normal ml-3">
              {course.lessons?.length} lessons
            </span>
          </h2>

          {course.lessons?.length === 0 ? (
            <p className="text-slate-500">No lessons added yet.</p>
          ) : (
            <div className="space-y-2">
              {course.lessons?.map((lesson, idx) => (
                <div key={lesson.id} className="card overflow-hidden">
                  {/* Lesson header (clickable accordion) */}
                  <button
                    id={`lesson-toggle-${lesson.id}`}
                    onClick={() => setOpenLesson(openLesson === lesson.id ? null : lesson.id)}
                    className="w-full flex items-center gap-4 p-4 text-left hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary-900/50 border border-primary-700/50 flex items-center justify-center text-primary-300 text-sm font-bold flex-shrink-0">
                      {idx + 1}
                    </div>
                    <span className="flex-1 font-medium text-slate-200">{lesson.title}</span>
                    <svg
                      className={`w-5 h-5 text-slate-400 transition-transform ${openLesson === lesson.id ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Lesson content - only visible when enrolled and accordion open */}
                  {openLesson === lesson.id && (
                    <div className="px-4 pb-4 border-t border-slate-800">
                      {enrolled || isOwner ? (
                        <div className="pt-4">
                          <p className="text-slate-300 leading-relaxed mb-4">{lesson.content}</p>
                          {lesson.videoUrl && (
                            <a
                              href={lesson.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors text-sm font-medium"
                            >
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Watch Video
                            </a>
                          )}
                        </div>
                      ) : (
                        <div className="pt-4 flex items-center gap-2 text-slate-500">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          Enroll to access this lesson
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Reviews section */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">
            Student Reviews
            <span className="text-slate-500 text-base font-normal ml-3">
              {course.reviews?.length} review{course.reviews?.length !== 1 ? 's' : ''}
            </span>
          </h2>

          {/* Review form - shown only for enrolled students who haven't reviewed */}
          {user && enrolled && !userReview && (
            <div className="card p-6 mb-6">
              <h3 className="font-semibold text-slate-200 mb-4">Leave a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Interactive star rating selector */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Your Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        id={`star-${star}`}
                        onClick={() => setReviewRating(star)}
                        className={`w-8 h-8 transition-all duration-150 hover:scale-110
                          ${star <= reviewRating ? 'text-amber-400' : 'text-slate-600'}`}
                      >
                        <svg fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                    <span className="ml-2 text-slate-400 text-sm self-center">{reviewRating}/5</span>
                  </div>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Comment (optional)</label>
                  <textarea
                    id="review-comment"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                    placeholder="Share your experience with this course..."
                    className="input resize-none"
                  />
                </div>

                {reviewError && (
                  <p className="text-red-400 text-sm">{reviewError}</p>
                )}

                <button
                  type="submit"
                  id="submit-review-btn"
                  disabled={submittingReview}
                  className="btn-primary disabled:opacity-60"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {/* Reviews list */}
          {course.reviews?.length === 0 ? (
            <p className="text-slate-500">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="space-y-4">
              {course.reviews?.map((review) => (
                <div key={review.id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                        {review.user?.name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">{review.user?.name}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} showValue={false} />
                  </div>
                  {review.comment && (
                    <p className="text-slate-300 leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
