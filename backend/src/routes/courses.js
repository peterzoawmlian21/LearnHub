// Course Routes: CRUD operations for courses
// GET    /api/courses          - list all courses (public, with search/filter)
// GET    /api/courses/:id      - get single course with lessons and reviews
// POST   /api/courses          - create course (INSTRUCTOR only)
// PUT    /api/courses/:id      - update course (owner INSTRUCTOR or ADMIN)
// DELETE /api/courses/:id      - delete course (owner INSTRUCTOR or ADMIN)

import express from "express";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/courses
 * Public. Supports ?search=query and ?category=Web+Development
 */
router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query;

    // Build dynamic Prisma where clause
    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (category && category !== "All") {
      where.category = category;
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        instructor: { select: { id: true, name: true, email: true } },
        _count: { select: { enrollments: true, lessons: true, reviews: true } },
        reviews: { select: { rating: true } }, // for avg rating calculation
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate average rating for each course
    const coursesWithRating = courses.map((course) => {
      const avgRating =
        course.reviews.length > 0
          ? course.reviews.reduce((sum, r) => sum + r.rating, 0) / course.reviews.length
          : 0;
      return { ...course, avgRating: Math.round(avgRating * 10) / 10 };
    });

    res.json(coursesWithRating);
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

/**
 * GET /api/courses/:id
 * Public. Returns full course with lessons, reviews, and instructor info
 */
router.get("/:id", async (req, res) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        instructor: { select: { id: true, name: true, email: true } },
        lessons: { orderBy: { order: "asc" } }, // ordered by lesson sequence
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
        _count: { select: { enrollments: true } },
      },
    });

    if (!course) return res.status(404).json({ error: "Course not found" });

    // Compute average rating
    const avgRating =
      course.reviews.length > 0
        ? course.reviews.reduce((sum, r) => sum + r.rating, 0) / course.reviews.length
        : 0;

    res.json({ ...course, avgRating: Math.round(avgRating * 10) / 10 });
  } catch (error) {
    console.error("Get course error:", error);
    res.status(500).json({ error: "Failed to fetch course" });
  }
});

/**
 * POST /api/courses
 * Protected: INSTRUCTOR or ADMIN
 * Body: { title, description, thumbnail, price, category }
 */
router.post(
  "/",
  authenticate,
  authorize("INSTRUCTOR", "ADMIN"),
  async (req, res) => {
    try {
      const { title, description, thumbnail, price = 0, category = "General" } = req.body;

      if (!title || !description) {
        return res.status(400).json({ error: "Title and description are required" });
      }

      const course = await prisma.course.create({
        data: {
          title,
          description,
          thumbnail,
          price: parseFloat(price),
          category,
          instructorId: req.user.id, // set instructor to authenticated user
        },
        include: {
          instructor: { select: { id: true, name: true } },
        },
      });

      res.status(201).json(course);
    } catch (error) {
      console.error("Create course error:", error);
      res.status(500).json({ error: "Failed to create course" });
    }
  }
);

/**
 * PUT /api/courses/:id
 * Protected: only the owning INSTRUCTOR or ADMIN can edit
 */
router.put(
  "/:id",
  authenticate,
  authorize("INSTRUCTOR", "ADMIN"),
  async (req, res) => {
    try {
      const courseId = parseInt(req.params.id);
      const course = await prisma.course.findUnique({ where: { id: courseId } });

      if (!course) return res.status(404).json({ error: "Course not found" });

      // Instructors can only edit their own courses
      if (req.user.role === "INSTRUCTOR" && course.instructorId !== req.user.id) {
        return res.status(403).json({ error: "You can only edit your own courses" });
      }

      const { title, description, thumbnail, price, category } = req.body;
      const updated = await prisma.course.update({
        where: { id: courseId },
        data: {
          ...(title && { title }),
          ...(description && { description }),
          ...(thumbnail !== undefined && { thumbnail }),
          ...(price !== undefined && { price: parseFloat(price) }),
          ...(category && { category }),
        },
      });

      res.json(updated);
    } catch (error) {
      console.error("Update course error:", error);
      res.status(500).json({ error: "Failed to update course" });
    }
  }
);

/**
 * DELETE /api/courses/:id
 * Protected: only the owning INSTRUCTOR or ADMIN can delete
 */
router.delete(
  "/:id",
  authenticate,
  authorize("INSTRUCTOR", "ADMIN"),
  async (req, res) => {
    try {
      const courseId = parseInt(req.params.id);
      const course = await prisma.course.findUnique({ where: { id: courseId } });

      if (!course) return res.status(404).json({ error: "Course not found" });

      if (req.user.role === "INSTRUCTOR" && course.instructorId !== req.user.id) {
        return res.status(403).json({ error: "You can only delete your own courses" });
      }

      // Cascade deletes lessons, enrollments, and reviews via Prisma relations
      await prisma.review.deleteMany({ where: { courseId } });
      await prisma.enrollment.deleteMany({ where: { courseId } });
      await prisma.lesson.deleteMany({ where: { courseId } });
      await prisma.course.delete({ where: { id: courseId } });

      res.json({ message: "Course deleted successfully" });
    } catch (error) {
      console.error("Delete course error:", error);
      res.status(500).json({ error: "Failed to delete course" });
    }
  }
);

export default router;
