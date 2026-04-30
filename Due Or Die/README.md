# Due Or Die — Task Manager Web Application

**INFS 202 Midterm Project**  
Student: [Your Name]  
Module: INFS 202 — Web Application Development

---

## Project Description

Due Or Die is a full-stack task management application that allows users to register, log in, and manage their personal to-do lists, Buit especialy for deadline driven users. Each user has their own private workspace with full CRUD (Create, Read, Update, Delete) operations on tasks.

Tasks support priority levels (High / Medium / Low), status tracking (Pending / In Progress / Completed), due dates, and real-time status toggling — all backed by a secure, authenticated REST API.

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React (Vite)** | Component-based UI framework |
| **React Router v6** | Client-side routing (`/home`, `/list`, `/details/:id`, `/add`) |
| **Bootstrap 5** | Responsive grid, forms, navbar, utilities |
| **Custom CSS** | Design system layered on top of Bootstrap (dark theme, animations) |
| **Axios** | HTTP client with JWT interceptors |
| **Lucide React** | Icon library |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime |
| **Express** | Web framework for REST API |
| **sql.js** | SQL database engine (SQLite — compatible with SQL Server syntax) |
| **bcryptjs** | Secure password hashing (cost factor 12) |
| **jsonwebtoken** | JWT-based authentication |
| **express-validator** | Input validation and sanitisation |
| **CORS** | Cross-origin resource sharing |
| **dotenv** | Environment variable management |

---

## Project Structure

```
taskflow/
│
├── backend/
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js          # POST /register, POST /login, GET /me
│   │   └── tasks.js         # Full CRUD + PATCH /status
│   ├── db.js                # Database layer (sql.js + SQL Server swap guide)
│   ├── server.js            # Express entry point
│   ├── .env.example         # Environment variable template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx        # Bootstrap navbar (responsive)
    │   │   ├── TaskCard.jsx      # Reusable task card with actions
    │   │   └── ProtectedRoute.jsx# Auth guard for private routes
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global auth state (React Context)
    │   ├── pages/
    │   │   ├── Home.jsx          # /home — dashboard with stats
    │   │   ├── List.jsx          # /list — all tasks with filters
    │   │   ├── Details.jsx       # /details/:id — single task view
    │   │   ├── AddItem.jsx       # /add and /edit/:id — shared form
    │   │   ├── Login.jsx         # /login
    │   │   └── Register.jsx      # /register
    │   ├── services/
    │   │   └── api.js            # Axios instance + auth/tasks endpoints
    │   ├── App.jsx               # Route definitions
    │   ├── main.jsx              # Entry point — loads Bootstrap then CSS
    │   └── index.css             # Custom design system
    └── package.json
```

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login, receive JWT |
| GET | `/api/auth/me` | Private | Get current user |

### Tasks (`/api/tasks`) — all require `Authorization: Bearer <token>`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks (supports `?status=` and `?priority=` filters) |
| GET | `/api/tasks/:id` | Get single task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/status` | Quick status toggle |

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- npm

### 1. Clone / download the project
```bash
git clone <your-repo-url>
cd taskflow
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env        # Edit JWT_SECRET with a strong random string
npm install
npm start                   # API runs on http://localhost:5000
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
npm run dev                 # App runs on http://localhost:5173
```

### 4. Open your browser
Navigate to `http://localhost:5173`, register a new account, and start creating tasks.

---

## SQL Server (Production)

For deployment with SQL Server, see the commented block at the bottom of `backend/db.js`. The SQL schema is:

```sql
CREATE TABLE users (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  name       NVARCHAR(100)  NOT NULL,
  email      NVARCHAR(255)  NOT NULL UNIQUE,
  password   NVARCHAR(255)  NOT NULL,
  created_at DATETIME2      DEFAULT GETDATE()
);

CREATE TABLE tasks (
  id          INT IDENTITY(1,1) PRIMARY KEY,
  user_id     INT            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       NVARCHAR(255)  NOT NULL,
  description NVARCHAR(MAX),
  priority    NVARCHAR(10)   DEFAULT 'medium',
  status      NVARCHAR(20)   DEFAULT 'pending',
  due_date    DATE,
  created_at  DATETIME2      DEFAULT GETDATE(),
  updated_at  DATETIME2      DEFAULT GETDATE()
);
```

Then install `npm install mssql` and swap the export block in `db.js` as instructed in that file's comments.

---

## Deployment

**Recommended: [Render.com](https://render.com)** (free tier)

1. Push code to a GitHub repository
2. Create a **Web Service** pointing to `backend/` — start command: `npm start`
3. Create a **Static Site** pointing to `frontend/` — build command: `npm run build`, publish dir: `dist`
4. Set `VITE_API_URL` in the frontend Render env to your backend's live URL
5. Set `FRONTEND_URL` and `JWT_SECRET` in the backend Render env vars

**Live URL:** _[Add your deployed URL here after deployment]_

---

## Features

- ✅ User registration and login with JWT authentication
- ✅ Secure password hashing (bcrypt, cost factor 12)
- ✅ Full CRUD on tasks (Create, Read, Update, Delete)
- ✅ Task priorities: High / Medium / Low
- ✅ Task statuses: Pending / In Progress / Completed
- ✅ One-click status cycling on task cards
- ✅ Filter tasks by status and priority
- ✅ Live search by title/description
- ✅ Dashboard with stats and progress bar
- ✅ Fully responsive (mobile, tablet, desktop) via Bootstrap grid
- ✅ Protected routes — unauthenticated users are redirected to login
- ✅ Environment variables for all secrets
- ✅ Proper error handling on both frontend and backend
