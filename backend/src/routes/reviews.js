// Review Routes
// POST /api/courses/:id/reviews - submit a review (enrolled students only)
// GET  /api/courses/:id/reviews - get all reviews for a course (public)

import express from "express";
import prisma from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /api/courses/:id/reviews
 * Public. Returns all reviews with reviewer name and rating.
 */
router.get("/:id/reviews", async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);

    const reviews = await prisma.review.findMany({
      where: { courseId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json(reviews);
  } catch (error) {
    console.error("Get reviews error:", error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

/**
 * POST /api/courses/:id/reviews
 * Protected: only enrolled students can review.
 * Body: { rating (1-5), comment? }
 */
router.post("/:id/reviews", authenticate, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const userId = req.user.id;
    const { rating, comment } = req.body;

    // Validate rating is between 1 and 5
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    // Only enrolled students should review
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (!enrollment) {
      return res.status(403).json({ error: "You must be enrolled to review this course" });
    }

    // Create review (unique constraint prevents double review)
    const review = await prisma.review.create({
      data: { userId, courseId, rating: parseInt(rating), comment },
      include: { user: { select: { id: true, name: true } } },
    });

    res.status(201).json(review);
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ error: "You have already reviewed this course" });
    }
    console.error("Create review error:", error);
    res.status(500).json({ error: "Failed to submit review" });
  }
});

export default router;
