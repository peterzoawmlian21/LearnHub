// Enrollment Routes
// POST /api/enroll/:courseId - enroll authenticated student in a course
// GET  /api/my-courses       - get all courses the student is enrolled in

import express from "express";
import prisma from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

/**
 * POST /api/enroll/:courseId
 * Protected: STUDENT. Enrolls the authenticated user in the given course.
 * Prevents duplicate enrollment via unique constraint.
 */
router.post("/enroll/:courseId", authenticate, async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const userId = req.user.id;

    // Verify course exists
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ error: "Course not found" });

    // Instructors shouldn't enroll in their own course
    if (course.instructorId === userId) {
      return res.status(400).json({ error: "Instructors cannot enroll in their own course" });
    }

    // Create enrollment (Prisma will throw if already enrolled due to @@unique)
    const enrollment = await prisma.enrollment.create({
      data: { userId, courseId },
      include: { course: { include: { instructor: { select: { name: true } } } } },
    });

    res.status(201).json({ message: "Enrolled successfully", enrollment });
  } catch (error) {
    // Prisma unique constraint error code
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Already enrolled in this course" });
    }
    console.error("Enroll error:", error);
    res.status(500).json({ error: "Enrollment failed" });
  }
});

/**
 * GET /api/my-courses
 * Protected: returns all enrollments for the authenticated user with course details
 */
router.get("/my-courses", authenticate, async (req, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.id },
      include: {
        course: {
          include: {
            instructor: { select: { id: true, name: true } },
            _count: { select: { lessons: true } },
            reviews: { select: { rating: true } },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    });

    // Attach avgRating to each course
    const result = enrollments.map((e) => {
      const reviews = e.course.reviews;
      const avgRating =
        reviews.length > 0
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          : 0;
      return {
        ...e,
        course: { ...e.course, avgRating: Math.round(avgRating * 10) / 10 },
      };
    });

    res.json(result);
  } catch (error) {
    console.error("My courses error:", error);
    res.status(500).json({ error: "Failed to fetch enrolled courses" });
  }
});

export default router;
