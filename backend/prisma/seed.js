// Prisma seed script - populates the database with sample data for demo
// Run with: node prisma/seed.js  (after migration)

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data (order matters due to foreign keys)
  await prisma.review.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  // Hash password helper
  const hash = (pw) => bcrypt.hashSync(pw, 10);

  // ── Create 1 Admin ──────────────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@lms.com",
      passwordHash: hash("admin123"),
      role: "ADMIN",
    },
  });

  // ── Create 2 Instructors ────────────────────────────────────────────────
  const instructor1 = await prisma.user.create({
    data: {
      name: "Dr. Sarah Johnson",
      email: "sarah@lms.com",
      passwordHash: hash("password123"),
      role: "INSTRUCTOR",
    },
  });

  const instructor2 = await prisma.user.create({
    data: {
      name: "Prof. Mark Williams",
      email: "mark@lms.com",
      passwordHash: hash("password123"),
      role: "INSTRUCTOR",
    },
  });

  // ── Create 5 Students ───────────────────────────────────────────────────
  const students = await Promise.all([
    prisma.user.create({
      data: {
        name: "Alice Chen",
        email: "alice@student.com",
        passwordHash: hash("student123"),
        role: "STUDENT",
      },
    }),
    prisma.user.create({
      data: {
        name: "Bob Martinez",
        email: "bob@student.com",
        passwordHash: hash("student123"),
        role: "STUDENT",
      },
    }),
    prisma.user.create({
      data: {
        name: "Carol Davis",
        email: "carol@student.com",
        passwordHash: hash("student123"),
        role: "STUDENT",
      },
    }),
    prisma.user.create({
      data: {
        name: "David Kim",
        email: "david@student.com",
        passwordHash: hash("student123"),
        role: "STUDENT",
      },
    }),
    prisma.user.create({
      data: {
        name: "Eve Thompson",
        email: "eve@student.com",
        passwordHash: hash("student123"),
        role: "STUDENT",
      },
    }),
  ]);

  // ── Create 3 Courses ────────────────────────────────────────────────────
  const course1 = await prisma.course.create({
    data: {
      title: "Complete Web Development Bootcamp",
      description:
        "Master full-stack web development from scratch. Learn HTML, CSS, JavaScript, React, Node.js, and databases. Build real-world projects and land your dream job as a web developer.",
      thumbnail:
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600",
      price: 89.99,
      category: "Web Development",
      instructorId: instructor1.id,
      lessons: {
        create: [
          {
            title: "Introduction to HTML",
            content:
              "HTML is the backbone of every web page. In this lesson, we cover elements, attributes, semantic tags, and document structure. You will build your first web page from scratch.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 1,
          },
          {
            title: "CSS Fundamentals & Flexbox",
            content:
              "Learn how to style web pages with CSS. Topics include the box model, selectors, specificity, Flexbox layout, and responsive design principles.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 2,
          },
          {
            title: "JavaScript Essentials",
            content:
              "JavaScript brings interactivity to web pages. We cover variables, functions, DOM manipulation, events, and modern ES6+ syntax like arrow functions and destructuring.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 3,
          },
          {
            title: "React Basics & Components",
            content:
              "React is a powerful UI library. Learn about components, props, state, hooks (useState, useEffect), and how to build a single-page application.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 4,
          },
          {
            title: "Node.js & Express API",
            content:
              "Build a RESTful backend with Node.js and Express. Topics include routing, middleware, request handling, and connecting to a database.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 5,
          },
        ],
      },
    },
  });

  const course2 = await prisma.course.create({
    data: {
      title: "Machine Learning with Python",
      description:
        "Dive into machine learning and AI using Python. Covers supervised learning, neural networks, scikit-learn, TensorFlow, and hands-on projects with real datasets.",
      thumbnail:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600",
      price: 129.99,
      category: "Data Science",
      instructorId: instructor2.id,
      lessons: {
        create: [
          {
            title: "Python for Data Science",
            content:
              "Quick refresher on Python with focus on data science tools: NumPy, Pandas, and Matplotlib. Learn how to manipulate datasets and visualize results.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 1,
          },
          {
            title: "Supervised Learning Algorithms",
            content:
              "Understand regression and classification algorithms: Linear Regression, Logistic Regression, Decision Trees, and k-Nearest Neighbors (k-NN).",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 2,
          },
          {
            title: "Neural Networks & Deep Learning",
            content:
              "Build neural networks using TensorFlow and Keras. Learn about layers, activation functions, backpropagation, and train your first image classifier.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 3,
          },
          {
            title: "Natural Language Processing",
            content:
              "Process and analyze text data. Topics include tokenization, sentiment analysis, word embeddings (Word2Vec), and building a simple chatbot.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 4,
          },
        ],
      },
    },
  });

  const course3 = await prisma.course.create({
    data: {
      title: "UI/UX Design Masterclass",
      description:
        "Learn professional UI/UX design from industry experts. Master Figma, design thinking, user research, wireframing, prototyping, and design systems.",
      thumbnail:
        "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600",
      price: 69.99,
      category: "Design",
      instructorId: instructor1.id,
      lessons: {
        create: [
          {
            title: "Design Thinking Process",
            content:
              "Design thinking is a human-centered approach to innovation. Learn the five stages: Empathize, Define, Ideate, Prototype, and Test.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 1,
          },
          {
            title: "Wireframing & Prototyping",
            content:
              "Create low-fidelity wireframes to plan layouts before coding. Then build interactive prototypes in Figma to test with real users.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 2,
          },
          {
            title: "Color Theory & Typography",
            content:
              "Understand how color and typography affect user experience. Learn color harmony, contrast ratios for accessibility, and pairing font families.",
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            order: 3,
          },
        ],
      },
    },
  });

  // ── Create Enrollments ──────────────────────────────────────────────────
  const enrollmentData = [
    { userId: students[0].id, courseId: course1.id }, // Alice → Web Dev
    { userId: students[0].id, courseId: course2.id }, // Alice → ML
    { userId: students[1].id, courseId: course1.id }, // Bob → Web Dev
    { userId: students[1].id, courseId: course3.id }, // Bob → Design
    { userId: students[2].id, courseId: course2.id }, // Carol → ML
    { userId: students[3].id, courseId: course3.id }, // David → Design
    { userId: students[4].id, courseId: course1.id }, // Eve → Web Dev
  ];

  for (const enrollment of enrollmentData) {
    await prisma.enrollment.create({ data: enrollment });
  }

  // ── Create Reviews ──────────────────────────────────────────────────────
  await prisma.review.createMany({
    data: [
      {
        userId: students[0].id,
        courseId: course1.id,
        rating: 5,
        comment:
          "Absolutely fantastic course! The projects really helped me understand full-stack development.",
      },
      {
        userId: students[1].id,
        courseId: course1.id,
        rating: 4,
        comment:
          "Great content and well-structured. Some topics could use more depth but overall excellent.",
      },
      {
        userId: students[4].id,
        courseId: course1.id,
        rating: 5,
        comment:
          "Best web development course I have taken. Got my first developer job after completing this!",
      },
      {
        userId: students[0].id,
        courseId: course2.id,
        rating: 5,
        comment:
          "Incredible depth on ML algorithms. The hands-on projects make complex concepts very approachable.",
      },
      {
        userId: students[2].id,
        courseId: course2.id,
        rating: 4,
        comment:
          "Solid ML fundamentals. Would love more content on reinforcement learning.",
      },
      {
        userId: students[1].id,
        courseId: course3.id,
        rating: 5,
        comment:
          "My design skills improved dramatically. The Figma tutorials are especially helpful!",
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log("📋 Demo Accounts:");
  console.log("   Admin:       admin@lms.com / admin123");
  console.log("   Instructor1: sarah@lms.com / password123");
  console.log("   Instructor2: mark@lms.com / password123");
  console.log("   Student:     alice@student.com / student123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
