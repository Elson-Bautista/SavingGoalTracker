# 💰 Saving Goal Tracker

A full-stack fintech-style web application for tracking personal saving goals. Built with Node.js, Express, JSON Server, and Vanilla JavaScript following strict MVC architecture.

---

## 🚀 Quick Start

```bash
npm install
npm start
```

Then open your browser at → **http://localhost:3000**

> No extra setup needed. Both servers start automatically.

---

## 🏗️ Project Structure

```
Saving_Goal_Tracker/
├── controllers/
│   ├── authController.js       # Signup & login logic (bcrypt + JWT)
│   └── goalController.js       # Goals & deposit logic
├── middleware/
│   └── authMiddleware.js       # JWT verification
├── models/
│   ├── userModel.js            # User → JSON Server calls
│   ├── goalModel.js            # Goal → JSON Server calls
│   └── transactionModel.js     # Transaction → JSON Server calls
├── routes/
│   ├── authRoutes.js           # POST /api/auth/signup, /login
│   └── goalRoutes.js           # GET/POST/PUT/DELETE /api/goals
├── public/
│   ├── css/
│   │   ├── global.css          # Shared styles, dark/light mode, modals
│   │   ├── auth.css            # Login & register page styles
│   │   └── dashboard.css       # Dashboard layout & components
│   ├── js/
│   │   ├── theme.js            # Dark/light mode toggle (persisted)
│   │   ├── toast.js            # Toast notifications + form helpers
│   │   ├── auth.js             # Auth guard & shared auth utilities
│   │   ├── confetti.js         # Confetti animation on goal completion
│   │   └── dashboard.js        # Full dashboard logic (goals, deposits, etc.)
│   ├── index.html              # Landing page
│   ├── login.html              # Login page (split-screen)
│   ├── register.html           # Register page (split-screen)
│   └── dashboard.html          # Main dashboard
├── db.json                     # JSON Server database
├── server.js                   # Express entry point
├── package.json
└── README.md
```

---

## 🔌 REST API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT token |

### Saving Goals *(requires JWT)*
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | Get all goals for logged-in user |
| POST | `/api/goals` | Create a new saving goal |
| PUT | `/api/goals/:id` | Update an existing goal |
| DELETE | `/api/goals/:id` | Delete a goal and its transactions |
| POST | `/api/goals/:id/deposit` | Add a deposit to a goal |
| GET | `/api/goals/:id/transactions` | Get transactions for a goal |

> All goal routes are protected. Include `Authorization: Bearer <token>` in headers.

---

## 🧱 Architecture (MVC)

```
Frontend (Vanilla JS)
      ↓  fetch()
Express Server (Port 3000)
  ├── Routes       → define endpoints only
  ├── Controllers  → all business logic, validation
  └── Models       → axios calls to JSON Server
                          ↓
                  JSON Server (Port 3001)
                     db.json (database)
```

> The frontend **never** talks to JSON Server directly. All requests go through Express.

---

## 🔐 Authentication Flow

1. User registers → password hashed with **bcrypt** → stored in `db.json`
2. User logs in → password verified → **JWT token** issued (7-day expiry)
3. Token stored in `localStorage`
4. Every protected API request sends `Authorization: Bearer <token>`
5. `authMiddleware.js` verifies the token on every protected route
6. Logout clears token from `localStorage` and redirects to login

---

## 🗄️ Database Schema (db.json)

```json
{
  "users": [
    {
      "id": "1",
      "name": "John Doe",
      "email": "john@example.com",
      "password": "<bcrypt_hash>",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "savingGoals": [
    {
      "id": "1",
      "userId": "1",
      "title": "Emergency Fund",
      "description": "6 months of expenses",
      "targetAmount": 10000,
      "savedAmount": 3500,
      "deadline": "2024-12-31",
      "status": "active",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "transactions": [
    {
      "id": "1",
      "goalId": "1",
      "userId": "1",
      "amount": 500,
      "note": "Monthly savings",
      "createdAt": "2024-01-15T00:00:00.000Z"
    }
  ]
}
```

---

## ✨ Features

### Authentication
- [x] User registration with validation
- [x] Secure login with bcrypt password hashing
- [x] JWT-based session management
- [x] Protected dashboard (redirects if not logged in)
- [x] Logout functionality

### Saving Goals
- [x] Create goals (title, description, target amount, deadline)
- [x] Edit existing goals
- [x] Delete goals (also removes all related transactions)
- [x] Auto-mark goal as **completed** when savings reach target
- [x] Filter goals: All / Active / Completed

### Deposits & Progress
- [x] Add deposits to any active goal
- [x] Optional note per deposit
- [x] Auto-calculate progress percentage
- [x] Animated progress bars
- [x] Transaction history per goal

### UI/UX
- [x] Dark / Light mode toggle (saved to localStorage)
- [x] Skeleton loading animation while fetching data
- [x] Toast notifications (success / error / warning)
- [x] Confetti animation when a goal is completed 🎉
- [x] Animated modals with backdrop blur
- [x] Empty state UI when no goals exist
- [x] Collapsible sidebar navigation
- [x] Fully responsive (mobile + desktop)
- [x] Form validation with inline error messages
- [x] Buttons disabled during API calls

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | JSON Server (`db.json`) |
| Auth | bcryptjs + jsonwebtoken |
| HTTP Client (server) | axios |
| Frontend | Vanilla JavaScript (ES6+) |
| Styling | Pure CSS (custom, no frameworks) |
| Fonts | Google Fonts — Inter |
| Process Manager | concurrently |

---

## 📦 Dependencies

```json
{
  "axios": "^1.6.0",
  "bcryptjs": "^2.4.3",
  "concurrently": "^8.2.0",
  "cors": "^2.8.5",
  "express": "^4.18.2",
  "jsonwebtoken": "^9.0.2",
  "json-server": "^0.17.4"
}
```

---

## 🖥️ Ports

| Service | Port |
|---------|------|
| Express App | `3000` |
| JSON Server | `3001` |

---

## 📸 Pages

| Page | URL | Description |
|------|-----|-------------|
| Landing | `/` | Hero landing page |
| Login | `/login.html` | Split-screen login form |
| Register | `/register.html` | Split-screen registration form |
| Dashboard | `/dashboard.html` | Main app (goals, deposits, transactions) |

---

## ⚠️ Notes

- JSON Server runs on port `3001` — do **not** call it directly from the frontend
- All data persists in `db.json` between server restarts
- To reset the database, replace `db.json` contents with `{ "users": [], "savingGoals": [], "transactions": [] }`
