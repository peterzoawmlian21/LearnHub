# 📚 LearnHub - Full-Stack Learning Management System

A complete LMS built with React, Vite, Tailwind CSS, Node.js, Express, Prisma, and SQLite.

---

## 🛠️ Tech Stack

| Layer      | Technology                           |
|------------|--------------------------------------|
| Frontend   | React 18, Vite 5, Tailwind CSS 3, React Router 6 |
| Backend    | Node.js, Express.js                  |
| Database   | SQLite (via Prisma ORM)              |
| Auth       | JWT (jsonwebtoken) + bcryptjs        |

---

## 📁 Project Structure

```
lms/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database models
│   │   └── seed.js            # Demo data seeder
│   ├── src/
│   │   ├── index.js           # Express server entry
│   │   ├── lib/prisma.js      # Prisma client singleton
│   │   ├── middleware/auth.js # JWT middleware
│   │   └── routes/
│   │       ├── auth.js        # POST /register, /login
│   │       ├── courses.js     # CRUD courses
│   │       ├── lessons.js     # CRUD lessons
│   │       ├── enroll.js      # Enrollment routes
│   │       ├── reviews.js     # Course reviews
│   │       └── admin.js       # Admin stats/tables
│   ├── .env                   # Environment variables
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── CourseCard.jsx
    │   │   └── StarRating.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx # Global auth state
    │   ├── lib/api.js          # Axios instance
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── CourseDetail.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── InstructorPanel.jsx
    │   │   └── AdminPanel.jsx
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## 🚀 Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm v8 or higher

### Step 1 — Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2 — Set Up the Database

```bash
# Run Prisma migration to create SQLite database + tables
npx prisma migrate dev --name init

# Seed the database with demo data
node prisma/seed.js
```

### Step 3 — Start the Backend

```bash
# In the backend directory
npm run dev
# Backend runs on http://localhost:5000
```

### Step 4 — Install & Start Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## 🔐 Demo Accounts

| Role         | Email                    | Password     |
|--------------|--------------------------|--------------|
| 👑 Admin     | admin@lms.com            | admin123     |
| 👩‍🏫 Instructor | sarah@lms.com            | password123  |
| 👨‍🏫 Instructor | mark@lms.com             | password123  |
| 🎓 Student   | alice@student.com        | student123   |
| 🎓 Student   | bob@student.com          | student123   |

> Quick login buttons are also available on the Login page!

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint               | Description         | Auth Required |
|--------|------------------------|---------------------|---------------|
| POST   | /api/auth/register     | Create account      | ❌            |
| POST   | /api/auth/login        | Login               | ❌            |

### Courses
| Method | Endpoint               | Description         | Auth Required |
|--------|------------------------|---------------------|---------------|
| GET    | /api/courses           | List courses        | ❌            |
| GET    | /api/courses/:id       | Get course details  | ❌            |
| POST   | /api/courses           | Create course       | INSTRUCTOR    |
| PUT    | /api/courses/:id       | Update course       | INSTRUCTOR    |
| DELETE | /api/courses/:id       | Delete course       | INSTRUCTOR    |

### Lessons
| Method | Endpoint                        | Description      | Auth Required |
|--------|---------------------------------|------------------|---------------|
| GET    | /api/courses/:id/lessons        | List lessons     | ✅            |
| POST   | /api/courses/:id/lessons        | Add lesson       | INSTRUCTOR    |
| DELETE | /api/courses/:cid/lessons/:lid  | Delete lesson    | INSTRUCTOR    |

### Enrollment
| Method | Endpoint                 | Description        | Auth Required |
|--------|--------------------------|--------------------|---------------|
| POST   | /api/enroll/:courseId    | Enroll in course   | ✅            |
| GET    | /api/my-courses          | My enrolled courses| ✅            |

### Reviews
| Method | Endpoint                 | Description        | Auth Required |
|--------|--------------------------|--------------------|---------------|
| GET    | /api/courses/:id/reviews | List reviews       | ❌            |
| POST   | /api/courses/:id/reviews | Submit review      | ✅ (enrolled) |

### Admin
| Method | Endpoint              | Description        | Auth Required |
|--------|-----------------------|--------------------|---------------|
| GET    | /api/admin/stats      | Platform stats     | ADMIN         |
| GET    | /api/admin/users      | All users          | ADMIN         |
| GET    | /api/admin/courses    | All courses        | ADMIN         |

---

## 📊 Database Models

```
User          — id, name, email, passwordHash, role
Course        — id, title, description, thumbnail, price, category, instructorId
Lesson        — id, title, content, videoUrl, order, courseId
Enrollment    — id, userId, courseId, enrolledAt
Review        — id, userId, courseId, rating, comment
```

---

## 🔑 Environment Variables

See `backend/.env.example`:

```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_in_production
DATABASE_URL="file:./dev.db"
```

---

## ✨ Features

- 🔐 **JWT Authentication** — Stateless auth with 7-day token expiry
- 🛡️ **Role-Based Access Control** — Student, Instructor, Admin roles
- 🔍 **Course Search & Filter** — Search by title/description, filter by category
- 📖 **Accordion Lesson Player** — Enrolled users can view lesson content
- ⭐ **Interactive Reviews** — 5-star rating with comments
- 📊 **Admin Dashboard** — Live stats, users table, courses table
- 🎨 **Dark Mode UI** — Glassmorphism design with smooth animations
- 📱 **Responsive** — Works on mobile, tablet, and desktop

---

## 🎓 Academic Notes

This project demonstrates:
1. **REST API design** with Express route separation by domain
2. **ORM usage** with Prisma — schema-first database design
3. **Authentication** — bcrypt hashing + JWT signing/verification
4. **Authorization middleware** — role-based route protection
5. **React patterns** — Context API, custom hooks, protected routes
6. **Form validation** — client-side + server-side validation
7. **Axios interceptors** — automatic token injection + 401 handling
