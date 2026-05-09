# QuizMaster — Interactive Quiz Application

A full-stack quiz platform with real-time scoring, lifelines, and a Redis-powered global leaderboard. Built as Project 8 of a 23-project portfolio.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express.js, REST API |
| Database | MongoDB + Mongoose |
| Cache / Leaderboard | Redis (ioredis, sorted sets) |
| Auth | JWT (Bearer tokens, 7-day expiry) |
| Containerization | Docker, Docker Compose |

**Resume skills covered:** React · TypeScript · Node.js · Express.js · MongoDB · Redis · JWT · REST APIs

---

## Features

- **JWT Authentication** — Register / login with bcrypt-hashed passwords; protected routes via Bearer token
- **Quiz Lobby** — Browse quizzes by category, difficulty, and keyword search
- **Live Gameplay** — Circular countdown timer, progress bar, A/B/C/D answer buttons with instant feedback reveal after submission
- **Time-Bonus Scoring** — Score scales from 1.0× (last second) to 1.5× (instant) based on answer speed
- **Lifelines** — 50/50 (eliminate 2 wrong options), Skip (2× per quiz, no points), Hint (1× per quiz)
- **Anti-Cheat** — `correctIndex` and `explanation` are never sent to the client during play; only returned in the submit response
- **Redis Leaderboard** — Global sorted set (`ZADD quiz:leaderboard:global`) with MongoDB fallback when Redis is unavailable
- **Results Screen** — Score ring, per-question breakdown with correct answers and explanations, shareable result
- **User Profile** — Cumulative stats (total score, best score, average, quiz count) and paginated history
- **Admin Dashboard** — Create quizzes with questions inline, publish/unpublish, delete

---

## Project Structure

```
QuizApplication/
├── backend/
│   ├── config/          # db.js, redis.js
│   ├── controllers/     # auth, quiz, game, leaderboard, user
│   ├── middleware/      # auth.js, adminAuth.js
│   ├── models/          # User, Quiz, Question, QuizSession
│   ├── routes/          # auth, quizzes, game, leaderboard, users
│   ├── seeds/           # seedData.js (8 quizzes, 2 users)
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Timer, ProgressBar, AnswerButton, LifelineButton, CategoryCard, QuizCard, LoadingSpinner
│   │   ├── context/     # AuthContext.tsx
│   │   ├── pages/       # Home, Login, Register, Quiz, Results, Leaderboard, Profile, Admin
│   │   ├── services/    # api.ts (Axios + JWT interceptor)
│   │   ├── types/       # index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── index.html
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (optional — leaderboard falls back to MongoDB if unavailable)

### 1. Clone & configure

```bash
git clone <repo-url>
cd QuizApplication
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, etc.
```

### 2. Backend

```bash
cd backend
npm install
npm run seed     # Populate DB with 8 quizzes and demo users
npm run dev      # Start on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev      # Start on http://localhost:5173
```

### 4. Docker (full stack)

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- MongoDB: localhost:27017
- Redis: localhost:6379

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@quizmaster.com | admin123 |
| User | demo@quizmaster.com | demo123 |

---

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | Bearer | Current user |

### Quizzes
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/quizzes` | — | List quizzes (filter: `category`, `difficulty`, `search`) |
| GET | `/api/quizzes/categories` | — | Category list with counts |
| GET | `/api/quizzes/:id` | — | Quiz detail (no correct answers) |
| POST | `/api/quizzes` | Admin | Create quiz + questions |
| PUT | `/api/quizzes/:id` | Admin | Update quiz |
| DELETE | `/api/quizzes/:id` | Admin | Delete quiz |

### Game
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/quiz/:id/start` | Bearer | Start session, returns questions |
| POST | `/api/quiz/:id/submit` | Bearer | Submit answers, returns scored results |

### Leaderboard & Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/leaderboard` | Optional | Top 20 + your rank |
| GET | `/api/users/me/stats` | Bearer | Your stats |
| GET | `/api/users/me/history` | Bearer | Your quiz history |

---

## Scoring Algorithm

```
score = round(points × (1 + ((totalTime - timeTaken) / totalTime) × 0.5))
```

- Answer instantly → **1.5× points**
- Answer at last second → **1.0× points**
- Skip or timeout → **0 points**

---

## Seed Data

The seed script creates 8 quizzes across 7 categories:

| Category | Difficulty | Quiz |
|----------|-----------|------|
| General Knowledge | Easy | General Knowledge Basics |
| General Knowledge | Medium | World Geography Challenge |
| Science | Easy | Science Fundamentals |
| Science | Hard | Advanced Science |
| Technology | Medium | Technology & Programming |
| History | Medium | History Through the Ages |
| Sports | Easy | Sports Trivia |
| Entertainment | Easy | Entertainment & Pop Culture |

---

## Architecture Decisions

**Redis graceful degradation** — `getRedis()` returns `{ client, available }`. The leaderboard controller checks `.available` before attempting Redis calls and falls back to a MongoDB sort, so the app works without Redis running.

**Anti-cheat design** — The `getQuiz` controller strips `correctIndex` and `explanation` using `.select('-correctIndex -explanation')`. These fields are only included in the `submitQuiz` response after answers are evaluated server-side.

**Session lifecycle** — Any existing active session for the same user+quiz is deleted before a new session is created, preventing session accumulation and replay attacks.

**Cumulative leaderboard** — `ZADD quiz:leaderboard:global <totalScore> <userId>` stores the user's all-time total score. If a user plays again, their score on the sorted set is updated to reflect their new total.
