# TASKFLOW — Smart Task Management Application

**TASKFLOW** is a full-stack task management web application built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB (Mongoose), JWT authentication, and Socket.IO real-time updates.

**Live Web App (Frontend)**: https://taskflow-frontend-production-7362084e.up.railway.app

**Live REST API & Socket.IO (Backend)**: https://taskflow-backend-production-1df2899f.up.railway.app

---

## Key Features

- **Secure Authentication & Authorization**
  - User registration and login with `bcryptjs` password hashing (12 salt rounds).
  - Stateless JWT authentication with "Remember me" session persistence (`localStorage` vs `sessionStorage`).
  - Rate limiting on authentication endpoints (`/api/auth/*`) and Helmet security headers.
  - Strict backend ownership verification on every task endpoint (`403 Forbidden` if a user attempts to access or modify another user's task).
- **Complete Task CRUD & Lifecycle**
  - Create, view, edit, and delete tasks with confirmation dialogs.
  - Fields: Title, Description, Category, Priority (`Low`, `Medium`, `High`), Status (`To Do`, `In Progress`, `Completed`), Start Date, and Due Date.
  - Quick status switching and one-click completion toggle.
  - Detailed task modal showing full metadata, overdue indicators, created/updated timestamps, and actions.
- **Search, Filtering & Sorting**
  - Search by task title.
  - Filter by status, priority, category, and exact due date.
  - Dedicated workspace views: **Overview**, **My Tasks**, **Today**, **Upcoming**, and **Completed**.
  - Sort by newest, oldest, priority (`High -> Low`), or due date.
  - Card grid and table view switcher.
- **Live Dashboard Analytics**
  - Real-time metrics computed directly from MongoDB: Total Tasks, Completed, Pending, In Progress, Overdue, and Completion Percentage.
  - Interactive SVG Status Distribution donut chart and Priority Breakdown progress bars.
  - Deadline alert popover for overdue and due-today tasks.
- **Real-Time Sync (Socket.IO)**
  - Authenticated Socket.IO connections isolated per user room (`user:<userId>`), updating open dashboards automatically when tasks are created, edited, completed, or deleted.
- **Responsive Design**
  - Desktop persistent sidebar and collapsible mobile navigation drawer.
  - Responsive grids, tables, and touch-friendly forms across desktop, laptop, tablet, and mobile viewports.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript, Tailwind CSS v4, React Router v7, Axios, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express.js, Helmet, CORS, Express Rate Limit, Express Validator, Socket.IO |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Testing** | Node Test Runner (`node --test`), Supertest, `mongodb-memory-server` |

---

## Project Structure

```text
TASKFLOW/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── tests/
│   │   └── api.test.js
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalyticsCharts.jsx
│   │   │   ├── AppLayout.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Logo.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskDetailModal.jsx
│   │   │   ├── TaskFormModal.jsx
│   │   │   └── TaskTable.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── TaskContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── OverviewPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── TasksPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── taskHelpers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Local Setup (Windows PowerShell)

### Prerequisites
- **Node.js** v18+ (tested with Node v24.18.0) and **npm**
- A **MongoDB Atlas** cluster (free M0 tier works) — or set `USE_IN_MEMORY_DB=true` for temporary offline demos/tests.

### 1. Install Dependencies

Open PowerShell in the project root directory:

```powershell
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ..\frontend
npm install
cd ..
```

### 2. Configure Environment Variables

Create `backend\.env` from `backend\.env.example`:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with your MongoDB Atlas connection string and a strong JWT secret:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority
USE_IN_MEMORY_DB=false
JWT_SECRET=your_super_secure_random_32_plus_char_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

*(Optional)* Create `frontend\.env` from `frontend\.env.example` if your backend runs on a non-default URL:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

### 3. Run the Application Locally

Start the backend in one PowerShell terminal:

```powershell
cd backend
npm run dev
```

Start the frontend in a second PowerShell terminal:

```powershell
cd frontend
npm run dev
```

Open your browser at **http://localhost:5173**.

> **Quick Offline Demo Mode (without MongoDB Atlas):**
> If you want to test the UI immediately without configuring MongoDB Atlas, set `USE_IN_MEMORY_DB=true` in `backend\.env`. Note that in-memory data resets when the server stops. For persistent data, use MongoDB Atlas (`USE_IN_MEMORY_DB=false` and a valid `MONGO_URI`).

---

## Running Automated Tests

Run the backend API integration test suite (verifies auth, bcrypt hashing, JWT protection, CRUD, search/filter/sort, analytics calculations, and cross-user isolation):

```powershell
cd backend
npm test
```

Build the frontend production bundle to verify zero compilation or bundling errors:

```powershell
cd frontend
npm run build
```

---

## REST API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Fetch current authenticated user profile |
| `PUT` | `/api/auth/me` | Private | Update user name or change password |

### Tasks (`/api/tasks`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Private | List user tasks (`search`, `status`, `priority`, `category`, `dueDate`, `view`, `sort`) + live `stats` |
| `POST` | `/api/tasks` | Private | Create a new task |
| `GET` | `/api/tasks/:id` | Private | Fetch a single task (owner only) |
| `PUT` | `/api/tasks/:id` | Private | Update task fields (owner only) |
| `PATCH` | `/api/tasks/:id/status` | Private | Update task status (`To Do`, `In Progress`, `Completed`) |
| `DELETE` | `/api/tasks/:id` | Private | Permanently delete a task (owner only) |

---

## Deployment Instructions

### 1. Database (MongoDB Atlas)
1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and password under **Database Access**.
3. Under **Network Access**, allow your backend hosting provider's IP addresses (or `0.0.0.0/0` for dynamic cloud hosts).
4. Copy the connection string into `MONGO_URI` and set `USE_IN_MEMORY_DB=false`.

### 2. Backend (Render / Railway)
1. Deploy the `backend/` directory as a Node.js web service.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Set environment variables:
   - `NODE_ENV=production`
   - `MONGO_URI=<your-atlas-uri>`
   - `USE_IN_MEMORY_DB=false`
   - `JWT_SECRET=<strong-production-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://your-frontend-domain.vercel.app`

### 3. Frontend (Vercel / Netlify)
1. Deploy the `frontend/` directory as a Vite static site.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Set environment variables:
   - `VITE_API_URL=https://your-backend-domain.onrender.com/api`
   - `VITE_SOCKET_URL=https://your-backend-domain.onrender.com`
5. Ensure SPA fallback routing is configured (e.g., redirect `/*` to `/index.html` with status `200`).
