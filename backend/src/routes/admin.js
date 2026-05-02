// Admin Routes - restricted to ADMIN role
// GET /api/admin/stats   - aggregate statistics for dashboard
// GET /api/admin/users   - list all users
// GET /api/admin/courses - list all courses (with enrollment counts)

import express from "express";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate);
router.use(authorize("ADMIN"));

/**
 * GET /api/admin/stats
 * Returns aggregate counts for the admin dashboard
 */
router.get("/stats", async (req, res) => {
  try {
    // Run all count queries concurrently for performance
    const [
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalReviews,
      usersByRole,
      recentEnrollments,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.enrollment.count(),
      prisma.review.count(),
      // Count users grouped by role
      prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
      // Recent enrollment activity (last 5)
      prisma.enrollment.findMany({
        take: 5,
        orderBy: { enrolledAt: "desc" },
        include: {
          user: { select: { name: true } },
          course: { select: { title: true } },
        },
      }),
    ]);

    res.json({
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalReviews,
      usersByRole, // e.g. [{ role: "STUDENT", _count: { id: 5 } }, ...]
      recentEnrollments,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

/**
 * GET /api/admin/users
 * Returns all users (excluding password hashes for security)
 */
router.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { enrollments: true, courses: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(users);
  } catch (error) {
    console.error("Admin users error:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

/**
 * GET /api/admin/courses
 * Returns all courses with enrollment counts and instructor info
 */
router.get("/courses", async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        instructor: { select: { id: true, name: true, email: true } },
        _count: { select: { enrollments: true, lessons: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(courses);
  } catch (error) {
    console.error("Admin courses error:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

export default router;
