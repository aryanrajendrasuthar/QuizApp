# QuizMaster — Interactive Quiz Application

A full-stack quiz platform with real-time scoring, lifelines, and a Redis-powered global leaderboard.

**Portfolio Project 8 of 23** | Aryan Rajendra Suthar

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express.js, REST API (MVC) |
| Database | MongoDB + Mongoose |
| Cache / Leaderboard | Redis (ioredis, sorted sets) |
| Auth | JWT (Bearer tokens, 7-day expiry, bcrypt) |
| Containerization | Docker, Docker Compose |

**Resume skills demonstrated:** React · TypeScript · Node.js · Express.js · MongoDB · Redis · JWT · REST APIs

---

## Features

### Gameplay
- **Quiz Lobby** — browse by category, difficulty, or keyword search
- **Circular countdown timer** — SVG-based, color shifts yellow → orange → red in final quarter
- **Time-bonus scoring** — 1.5× points for instant answers, 1.0× at last second (formula below)
- **Lifelines** — 50/50 (eliminates 2 wrong options), Skip (2 per quiz, no penalty), Hint (1 per quiz)
- **Anti-cheat** — `correctIndex` and `explanation` are never sent during play; only returned in the submit response after server-side evaluation

### Auth & Users
- JWT register/login with bcrypt-hashed passwords
- Protected routes redirect to login; admin routes additionally check `role === 'admin'`
- Profile page: cumulative stats (total score, best score, average, quiz count) + paginated history

### Leaderboard
- Redis sorted set (`ZADD quiz:leaderboard:global`) — updated after every quiz submission
- Graceful MongoDB fallback when Redis is unavailable (no crash, no data loss)
- Shows top 20 + your personal rank when logged in

### Admin Dashboard
- Create quizzes with inline question builder (mark correct answer per option)
- Publish / unpublish / delete quizzes
- Admin-only routes protected by `adminAuth` middleware

---

## Project Structure

```
QuizApplication/
├── backend/
│   ├── config/
│   │   ├── db.js              # Mongoose connection
│   │   └── redis.js           # ioredis with graceful degradation
│   ├── controllers/
│   │   ├── authController.js  # register, login, getMe
│   │   ├── gameController.js  # startQuiz, submitQuiz + scoring
│   │   ├── leaderboardController.js  # Redis → MongoDB fallback
│   │   ├── quizController.js  # CRUD + categories
│   │   └── userController.js  # stats, history
│   ├── middleware/
│   │   ├── auth.js            # JWT Bearer verification
│   │   └── adminAuth.js       # role === 'admin' gate
│   ├── models/
│   │   ├── User.js            # bcrypt pre-save hook, toJSON strips hash
│   │   ├── Quiz.js            # category/difficulty compound index
│   │   ├── Question.js        # 4 options, correctIndex, explanation
│   │   └── QuizSession.js     # per-attempt record, lifelines, answers
│   ├── routes/
│   │   ├── auth.js, quizzes.js, game.js, leaderboard.js, users.js
│   ├── seeds/
│   │   └── seedData.js        # 8 quizzes, 2 demo users
│   ├── server.js              # Express entry point
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Timer.tsx       # SVG circular countdown
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── AnswerButton.tsx # A/B/C/D with state coloring
│   │   │   ├── LifelineButton.tsx
│   │   │   ├── CategoryCard.tsx
│   │   │   ├── QuizCard.tsx
│   │   │   └── LoadingSpinner.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx  # login/register/logout + mount-time token check
│   │   ├── pages/
│   │   │   ├── Home.tsx        # search + category grid + quiz grid
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Quiz.tsx        # timer, lifelines, answer flow (answersRef for correctness)
│   │   │   ├── Results.tsx     # score ring + per-question breakdown + share
│   │   │   ├── Leaderboard.tsx # top 20 + personal rank
│   │   │   ├── Profile.tsx     # stats + history
│   │   │   └── Admin.tsx       # create quizzes + manage
│   │   ├── services/
│   │   │   └── api.ts          # Axios + JWT interceptor + 401 redirect
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx             # routing, ProtectedRoute, AdminRoute
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts          # /api proxy to backend port 3001
│   ├── tailwind.config.js      # custom navy/gold palette
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (or set `MONGODB_URI` to Atlas)
- Redis (optional — leaderboard falls back to MongoDB)

### 1. Clone & configure

```bash
git clone <repo-url>
cd QuizApplication
cp .env.example backend/.env
# Edit backend/.env — set JWT_SECRET at minimum
```

### 2. Backend

```bash
cd backend
npm install
npm run seed       # creates 8 quizzes + admin/demo users
npm run dev        # http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

### 4. Docker (full stack)

```bash
docker-compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| MongoDB | localhost:27017 |
| Redis | localhost:6379 |

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@quizmaster.com | admin123 |
| User | demo@quizmaster.com | demo123 |

---

## API Reference

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Create account, returns JWT |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | Bearer | Current user |

### Quizzes
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/quizzes` | — | List (filter: `category`, `difficulty`, `search`) |
| GET | `/api/quizzes/categories` | — | Category list with quiz counts |
| GET | `/api/quizzes/:id` | — | Quiz detail — questions served **without** `correctIndex` |
| GET | `/api/quizzes/admin/all` | Admin | All quizzes including drafts |
| POST | `/api/quizzes` | Admin | Create quiz + questions |
| PUT | `/api/quizzes/:id` | Admin | Update (publish/unpublish) |
| DELETE | `/api/quizzes/:id` | Admin | Delete quiz + questions |

### Game
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/quiz/:id/start` | Bearer | Create session, returns questions (no answers) |
| POST | `/api/quiz/:id/submit` | Bearer | Score answers, update stats, update Redis leaderboard |

### Leaderboard & Users
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/leaderboard` | Optional | Top 20 + `myRank` when authenticated |
| GET | `/api/users/me/stats` | Bearer | Your stats |
| GET | `/api/users/me/history` | Bearer | Paginated quiz history |
| GET | `/api/users/:id/stats` | Bearer | Any user's stats |

---

## Scoring

```
pointsEarned = round(basePoints × (1 + ((totalTime − timeTaken) / totalTime) × 0.5))
```

| Answer timing | Multiplier |
|--------------|-----------|
| Instant (0 s) | 1.5× |
| Half time used | 1.25× |
| Last second | 1.0× |
| Skip or timeout | 0 pts |

---

## Seed Data

8 quizzes across 7 categories (43 questions total):

| Category | Difficulty | Title |
|----------|-----------|-------|
| General Knowledge | Easy | General Knowledge Basics |
| General Knowledge | Medium | World Geography Challenge |
| Science | Easy | Science Fundamentals |
| Science | Hard | Advanced Science |
| Technology | Medium | Technology & Programming |
| History | Medium | History Through the Ages |
| Sports | Easy | Sports Trivia |
| Entertainment | Easy | Entertainment & Pop Culture |

---

## Key Design Decisions

**Anti-cheat** — `Question.find(...).select('-correctIndex -explanation')` strips answer fields server-side. They are only returned in the `submitQuiz` response after all answers have been evaluated.

**Stale-closure-safe answer tracking** — The quiz page uses `answersRef` (a `useRef`) in addition to `useState`. `submitQuiz` reads from the ref, so it always sees the most current answer list regardless of React's render cycle — preventing the last answer from being silently dropped due to a stale closure in `setTimeout`.

**Redis graceful degradation** — `getRedis()` returns `{ client, available }`. All Redis-dependent code checks `.available` before calling Redis, and falls back to MongoDB sorting. The app is fully functional without Redis.

**Session lifecycle** — Any existing `active` session for the same user+quiz is deleted before creating a new one. This prevents session accumulation and allows retries without manual cleanup.

**Cumulative leaderboard** — `ZADD quiz:leaderboard:global <totalScore> <userId>` stores the all-time cumulative score. ZADD in Redis updates the score atomically if it changes, so no separate "update" step is needed.
