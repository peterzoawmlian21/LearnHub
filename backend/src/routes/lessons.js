// Lesson Routes: manage lessons within a course
// POST /api/courses/:id/lessons - add a lesson (INSTRUCTOR only)
// GET  /api/courses/:id/lessons - list lessons (authenticated users)

import express from "express";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/courses/:id/lessons
 * Authenticated. Returns ordered list of lessons for a course.
 */
router.get("/:id/lessons", authenticate, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);

    const lessons = await prisma.lesson.findMany({
      where: { courseId },
      orderBy: { order: "asc" }, // display in curriculum order
    });

    res.json(lessons);
  } catch (error) {
    console.error("Get lessons error:", error);
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

/**
 * POST /api/courses/:id/lessons
 * Protected: INSTRUCTOR or ADMIN. Instructor must own the course.
 * Body: { title, content, videoUrl?, order? }
 */
router.post(
  "/:id/lessons",
  authenticate,
  authorize("INSTRUCTOR", "ADMIN"),
  async (req, res) => {
    try {
      const courseId = parseInt(req.params.id);

      // Verify the course exists
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) return res.status(404).json({ error: "Course not found" });

      // Instructors can only add lessons to their own courses
      if (req.user.role === "INSTRUCTOR" && course.instructorId !== req.user.id) {
        return res.status(403).json({ error: "You can only add lessons to your own courses" });
      }

      const { title, content, videoUrl, order } = req.body;
      if (!title || !content) {
        return res.status(400).json({ error: "Title and content are required" });
      }

      // If no order provided, append at end
      const lastLesson = await prisma.lesson.findFirst({
        where: { courseId },
        orderBy: { order: "desc" },
      });
      const lessonOrder = order ?? (lastLesson ? lastLesson.order + 1 : 1);

      const lesson = await prisma.lesson.create({
        data: { title, content, videoUrl, order: lessonOrder, courseId },
      });

      res.status(201).json(lesson);
    } catch (error) {
      console.error("Create lesson error:", error);
      res.status(500).json({ error: "Failed to create lesson" });
    }
  }
);

/**
 * DELETE /api/courses/:courseId/lessons/:lessonId
 * Protected: INSTRUCTOR (own course) or ADMIN
 */
router.delete(
  "/:courseId/lessons/:lessonId",
  authenticate,
  authorize("INSTRUCTOR", "ADMIN"),
  async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const lessonId = parseInt(req.params.lessonId);

      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) return res.status(404).json({ error: "Course not found" });

      if (req.user.role === "INSTRUCTOR" && course.instructorId !== req.user.id) {
        return res.status(403).json({ error: "Forbidden" });
      }

      await prisma.lesson.delete({ where: { id: lessonId } });
      res.json({ message: "Lesson deleted" });
    } catch (error) {
      console.error("Delete lesson error:", error);
      res.status(500).json({ error: "Failed to delete lesson" });
    }
  }
);

export default router;
