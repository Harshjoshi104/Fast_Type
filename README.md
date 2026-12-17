# Fast Type

Fast Type is a Monkeytype-inspired typing practice platform built as a complete MERN
(MongoDB, Express, React, Node.js) academic project. Guests can practise immediately.
Registered users get a real dashboard, saved test history and a profile.

The interface is a clean, dark, distraction-free typing area. It is built with custom
CSS and uses Bootstrap only for form controls and small responsive helpers.

---

## Features

- Three practice categories: **Words**, **Paragraph** and **Numbers**.
- Two test modes: **Time** (15 / 30 / 60 / 120 seconds) and **Words** (10 / 25 / 50 / 100).
- Three difficulty levels with separate local content for each.
- Character-by-character highlighting, caret, Backspace support, live WPM, raw WPM,
  accuracy, mistakes and remaining time.
- Automatic finish on timer expiry or on reaching the word target.
- Result screen with WPM graph, character comparison and full metrics.
- Guest practice without registration.
- Register, login, logout with JWT stored in an **HttpOnly cookie**.
- CSRF protection with a double-submit token and Origin validation.
- Personal dashboard with real statistics from MongoDB.
- Saved test history with filters, sorting, pagination, detail view and delete.
- Profile editing, including password change.
- Responsive layouts for desktop, tablet and mobile.
- Fetch API demonstration (API status in the footer) alongside Axios.

---

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 6, JavaScript (ES6+), React Router 6, Context API, Hooks |
| Styling | Custom CSS + Bootstrap 5 (forms and utilities only) |
| HTTP client | Axios (primary) and Fetch API (health check demo) |
| Backend | Node.js, Express 4, JavaScript |
| Database | MongoDB 8, Mongoose 8 |
| Auth | bcrypt password hashing, JSON Web Tokens in HttpOnly cookies |
| Validation | express-validator |
| Tests | Node.js built-in test runner, Supertest |
| API client | Postman collection included |

---

## Folder structure

```
Fast_Type/
├── backend/
│   ├── src/
│   │   ├── config/         # env loading, database connection, constants
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── middleware/     # auth, CSRF, origin check, validation, errors
│   │   ├── models/         # User and TestResult Mongoose models
│   │   ├── routes/         # Express routers
│   │   ├── services/       # business logic and database queries
│   │   ├── utils/          # ApiError, async handler, JWT helpers
│   │   ├── validators/     # request validation rules
│   │   ├── app.js          # Express application
│   │   └── server.js       # database connection + HTTP server
│   ├── tests/api.test.js   # API integration tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/     # layout, navbar, charts, loaders, states
│   │   │   ├── typing/     # typing area, config bar, results
│   │   │   ├── dashboard/  # statistics, trends, recent tests
│   │   │   └── history/    # filters, table, pagination
│   │   ├── context/        # AuthContext
│   │   ├── data/practiceContent/  # words, paragraphs, numbers
│   │   ├── hooks/          # useAuth, useTypingTest
│   │   ├── pages/          # Home, Login, Register, Dashboard, History, ...
│   │   ├── reducers/       # typingReducer + tests
│   │   ├── services/       # Axios API services
│   │   ├── styles/         # main.css design system
│   │   ├── utils/          # calculations, formatting, query params
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── POSTMAN_GUIDE.md
├── postman/
│   └── Fast_Type.postman_collection.json
├── PROJECT_DOCUMENTATION.md
├── README.md
└── .gitignore
```

---

## Prerequisites

- **Node.js 18 or newer** (developed and tested with Node 24 and npm 11)
- **npm** (installed with Node.js)
- **MongoDB 7 or newer** running locally on `mongodb://127.0.0.1:27017`
- A modern browser
- Optional: MongoDB Compass and Postman

Check your versions:

```bash
node -v
npm -v
```

---

## Installation

Open a terminal in the project root.

### 1. Backend

```bash
cd backend
npm install
```

Create the environment file:

Windows (Command Prompt):

```bat
copy .env.example .env
```

Windows (PowerShell) or macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env` and set a long random `JWT_SECRET`.

### 2. Frontend

```bash
cd ../frontend
npm install
```

No frontend environment file is required. The Vite dev server proxies `/api` to
`http://127.0.0.1:5000`.

---

## Environment configuration

### backend/.env

| Variable | Purpose | Example |
|---|---|---|
| `NODE_ENV` | `development` or `production` | `development` |
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/fast_type` |
| `JWT_SECRET` | Secret for signing JWTs | long random string |
| `JWT_EXPIRES_IN` | Session lifetime | `7d` |
| `CLIENT_ORIGINS` | Allowed frontend origins, comma separated | `http://localhost:5173,http://127.0.0.1:5173` |

Cookie flags: `HttpOnly` always, `Secure` when `NODE_ENV=production`, `SameSite=Lax`,
7-day expiry, and the cookie is cleared on logout.

### frontend/.env (optional)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API host without `/api` (default: same origin with Vite proxy) |

Never commit a real `.env` file. `.gitignore` already ignores it.

---

## MongoDB configuration

1. Make sure the MongoDB service is running.
   On Windows, the default install runs it as a service. You can check:
   ```bash
   mongosh --eval "db.runCommand({ ping: 1 })"
   ```
2. The API creates the `fast_type` database and its collections on first use.
3. No migration script is needed. Mongoose creates indexes from the models:
   - `users.email` (unique)
   - `testresults.userId + createdAt`
   - `testresults.userId + wpm`
4. Tests use a separate database, `fast_type_test`, and drop it after the run.

---

## How to start the backend

```bash
cd backend
npm run dev
```

Expected output:

```
[db] MongoDB connected: fast_type
[api] Fast Type API listening on http://127.0.0.1:5000
```

Production-style start: `npm start`.

Health check: `http://127.0.0.1:5000/api/health`

---

## How to start the frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** (or `http://127.0.0.1:5173`). Both origins are allowed by
the API.

Production build and preview:

```bash
npm run build
npm run preview
```

---

## How to test the APIs

### Automated tests

Backend (requires MongoDB running; uses `fast_type_test`):

```bash
cd backend
npm test
```

Covers registration, duplicate email, validation, login/logout, invalid cookie,
protected routes, CSRF rejection, profile update, result CRUD, filters, sorting,
ownership isolation and real dashboard aggregation.

Frontend logic:

```bash
cd frontend
npm test
npm run build
```

Covers WPM/accuracy math, zero-time safety, consistency and every reducer transition.

### Postman

1. Start the backend.
2. Import `postman/Fast_Type.postman_collection.json`.
3. Run **Auth → Get CSRF token** first. It stores the token in a collection variable.
4. Run any other request. The collection pre-request script sends `X-CSRF-Token`
   automatically for POST, PUT and DELETE.
5. Postman keeps the login cookie in its cookie jar, so protected requests work after
   login.

See `docs/POSTMAN_GUIDE.md` for details. API details are in
`docs/API_DOCUMENTATION.md`.

---

## Useful URLs

| URL | Page |
|---|---|
| `/` | Typing test |
| `/?mode=time&duration=30&practice=words&difficulty=medium` | Restored test configuration |
| `/login` | Login |
| `/register` | Registration |
| `/dashboard` | Protected dashboard |
| `/history` | Protected history |
| `/history/:id` | Protected result detail |
| `/profile` | Protected profile |

---

## Notes and design decisions

- **Guest results** are shown on the result screen but are not sent to MongoDB. Only a
  signed-in user can press **Save result**.
- **WPM** = correct characters / 5 / minutes. **Raw WPM** uses all typed characters.
  **Accuracy** = correct / (correct + incorrect) × 100.
- **Incorrect characters** are mistakes left in the final text. **Keystroke errors**
  count every wrong key, including mistakes removed with Backspace.
- **Consistency** is an application-defined metric based on the variation between
  one-second raw WPM samples: `100 × (1 − standardDeviation / mean)`, clamped to
  0–100. It needs at least two samples, so very short tests show 0.
- The typing engine uses `useReducer`, timestamp-based timing and a hidden input, so
  it works with mobile keyboards and does not drift when the tab loses focus.
- Practice text is stored locally in `frontend/src/data/practiceContent`. No external
  API is used for content.
