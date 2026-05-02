// Auth Routes: Register and Login
// POST /api/auth/register - create a new user account
// POST /api/auth/login    - authenticate and receive a JWT

import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

const router = express.Router();

/**
 * POST /api/auth/register
 * Body: { name, email, password, role? }
 * Creates user with hashed password, returns JWT
 */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role = "STUDENT" } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    // Hash the password with bcrypt (10 salt rounds = good security/speed balance)
    const passwordHash = await bcrypt.hash(password, 10);

    // Validate role - only allow specific values
    const allowedRoles = ["STUDENT", "INSTRUCTOR"];
    const userRole = allowedRoles.includes(role) ? role : "STUDENT";

    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: userRole },
    });

    // Sign a JWT containing user info (expires in 7 days)
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Verifies credentials, returns JWT
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user by email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Compare submitted password with stored hash
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Issue JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;
