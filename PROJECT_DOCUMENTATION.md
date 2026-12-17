# Fast Type — Project Documentation

This document explains the architecture, the request flow, the typing engine and where
each unit of the React and Node.js syllabus is demonstrated in the source code.

---

## 1. Application overview

Fast Type is a typing practice platform with two audiences:

- **Guests** can take any typing test without an account. Results are calculated and
  displayed in the browser but are not stored.
- **Registered users** can save results. They get a dashboard with real aggregate
  statistics, a filterable history, result details and profile editing.

Routes:

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Typing test and results |
| `/login` | Public | Login form |
| `/register` | Public | Registration form |
| `/dashboard` | Protected | Statistics, trends, recent tests |
| `/history` | Protected | Filterable, sortable, paginated history |
| `/history/:id` | Protected | One saved result |
| `/profile` | Protected | Name, email and password editing |
| `*` | Public | 404 page |

The test configuration is stored in the URL query string, for example:

```
/?mode=time&duration=30&practice=words&difficulty=medium
```

Valid parameters are restored on load; invalid values fall back to defaults.

---

## 2. Architecture

### Backend layered flow

```
Client (React)
   ↓ Axios / Fetch, HttpOnly cookie, X-CSRF-Token
Express Route
   ↓
Middleware (helmet, CORS, origin check, CSRF, validation, auth)
   ↓
Controller        HTTP status and response shape
   ↓
Service           business rules and ownership checks
   ↓
Mongoose Model
   ↓
MongoDB
```

Centralized error handling turns every failure into:

```json
{ "success": false, "message": "Human readable message", "details": [] }
```

Every success response is:

```json
{ "success": true, "data": { } }
```

### Frontend layers

```
pages/          route-level screens and data loading
components/     presentational UI grouped by feature
hooks/          useAuth, useTypingTest
context/        AuthContext (session state)
reducers/       typingReducer (typing engine state machine)
services/       Axios API modules
utils/          calculations, formatting, URL query helpers
data/           local practice content
```

UI components do not contain API calls or WPM formulas. Pages call services; calculations
live in `src/utils/calculations.js`; the test state machine lives in
`src/reducers/typingReducer.js`.

---

## 3. Typing engine

`useTypingTest` (`frontend/src/hooks/useTypingTest.js`) wraps a `useReducer` state
machine and a timestamp-based timer.

State fields:

```js
{
  config,          // mode, duration, wordCount, practiceMode, difficulty
  text,            // target text
  typed,           // characters typed so far
  status,          // idle | running | finished
  startedAt,       // timestamp of the first key
  elapsedMs,
  errorEvents,     // wrong keys, including corrected ones
  samples,         // one sample per whole second for charts/consistency
  result           // computed once at finish
}
```

Reducer actions:

| Action | Behaviour |
|---|---|
| `TYPE` | Appends one character, counts a keystroke error when wrong, starts the clock on the first key, finishes a word test on the last character. Extra characters are rejected. |
| `BACKSPACE` | Removes characters without reducing `errorEvents`. |
| `TICK` | Recomputes elapsed time from timestamps, records a one-second sample and ends a timed test at its limit. |
| `FINISH` | Builds the result snapshot. |
| `CONFIGURE` | Fully resets the test for a new configuration. |
| `RESET` | Resets with a new text. |

Important guarantees:

- The timer starts only on the first valid character.
- Only one interval exists while the test runs (`status === 'running'`).
- Elapsed time is computed from `Date.now() - startedAt`, so a background tab cannot
  corrupt or fast-forward state; on return the test continues or ends correctly.
- Restart and configuration changes reset all fields, including errors and samples.
- A word test ends at the configured word count; a time test ends at its duration.
- WPM calculations guard zero time and zero input, so no `NaN` or `Infinity` appears.
- The hidden input is controlled and single-line; paste is blocked; normal browser
  navigation and accessibility are preserved.

### Rendering and performance

- Text is split into words. Each word is a `memo` component that receives only its own
  typed slice, so typing re-renders the active word, not hundreds of characters.
- `useMemo` derives word offsets, the active word, live stats and chart data.
- `useCallback` keeps the input handler and restart function stable.

### Calculations

With C = typed characters, K = correct characters, E = wrong characters in the final
text and T = elapsed minutes:

```
WPM        = K / (5 × T)
Raw WPM    = C / (5 × T)
Accuracy   = K / (K + E) × 100
Consistency = clamp(100 × (1 − stdDev(one-second raw WPM samples) / mean), 0, 100)
```

- **Incorrect characters (E)**: wrong characters still present in the final typed text.
- **Keystroke errors**: every wrong key press, including ones later removed with
  Backspace. This value is larger than or equal to E.
- **Consistency** is application-defined; 100 means a perfectly even pace. Fewer than two
  one-second samples returns 0 because variation cannot be measured.

These functions are unit-tested in `frontend/src/utils/calculations.test.js`.

---

## 4. Authentication and security

- Registration hashes the password with **bcrypt** (salt rounds 10) in a Mongoose
  `pre('save')` hook. The password field uses `select: false` and the `toJSON` transform
  removes it, so hashes never reach a response.
- Login compares the password with `bcrypt.compare` and signs a JWT with `JWT_SECRET`.
- The JWT is stored in the `ft_token` cookie with:
  - `HttpOnly` (not readable by JavaScript)
  - `Secure` in production
  - `SameSite=Lax`
  - 7-day expiry
  - cleared on logout with matching options
- `requireAuth` middleware reads the cookie, verifies the JWT, loads the user and
  returns 401 for missing, invalid or expired sessions.
- The frontend never reads the token and never uses `localStorage`.
  `AuthContext` verifies the session with `GET /api/auth/me` on startup.
- **CSRF**: `GET /api/auth/csrf` sets a random `ft_csrf` cookie. Every POST, PUT and
  DELETE must echo its value in `X-CSRF-Token`; the server compares them with
  `crypto.timingSafeEqual`. The Axios interceptor adds the header automatically.
- **Origin validation** rejects state-changing requests whose `Origin` is not in
  `CLIENT_ORIGINS`. CORS is credential-aware and limited to the same list.
- Rate limiting (100 requests / 15 minutes / IP) protects the auth endpoints.
- Helmet sets safe HTTP headers.
- Ownership: every test query filters by both `_id` and `userId`. Another user's result
  returns 404, never data.

---

## 5. Database design

### User

| Field | Type | Rules |
|---|---|---|
| name | String | required, 2–60 characters, trimmed |
| email | String | required, unique, lowercase, email pattern |
| password | String | required, min 8, bcrypt hash, excluded from queries by default |
| createdAt / updatedAt | Date | timestamps |

### TestResult

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | required, indexed |
| mode | String | `time` or `words` |
| practiceMode | String | `words`, `paragraph`, `numbers` |
| difficulty | String | `easy`, `medium`, `hard` |
| duration | Number | seconds, 0–3600 |
| targetWords | Number | target word count |
| wpm, rawWpm, accuracy | Number | validated ranges |
| correctCharacters, incorrectCharacters | Number | final text |
| totalKeystrokeErrors, totalCharacters | Number | attempts and length |
| consistency | Number | 0–100 |
| createdAt | Date | timestamp |

Indexes: `{ userId: 1, createdAt: -1 }` for history, `{ userId: 1, wpm: -1 }` for best
scores. Practice text is **not** stored per result.

The dashboard uses one MongoDB aggregation (`$match` + `$group`) for totals, maximum,
averages and sum of durations, plus recent tests and a 20-test trend query. No values
are hardcoded.

---

## 6. API summary

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Health check (used by the Fetch demo) |
| GET | `/api/auth/csrf` | No | Issue/read CSRF token |
| POST | `/api/auth/register` | CSRF | Create account, set cookie |
| POST | `/api/auth/login` | CSRF | Login, set cookie |
| POST | `/api/auth/logout` | CSRF | Clear cookie |
| GET | `/api/auth/me` | Cookie | Current user |
| GET | `/api/tests` | Cookie | List with filters, sort, pagination |
| POST | `/api/tests` | Cookie | Save a result |
| GET | `/api/tests/:id` | Cookie | One owned result |
| DELETE | `/api/tests/:id` | Cookie | Delete one owned result |
| GET | `/api/dashboard` | Cookie | Aggregated statistics and trends |
| PUT | `/api/users/profile` | Cookie | Update name, email, password |

Full request/response documentation: `docs/API_DOCUMENTATION.md`.

---

## 7. Syllabus coverage

### Unit 1 — React fundamentals

| Topic | Where |
|---|---|
| React introduction, first application | `frontend/src/main.jsx`, `App.jsx` |
| Rendering, JSX and expressions | All components; e.g. `TypingArea.jsx`, `LiveStats.jsx` |
| Multiple elements | `ConfigBar.jsx`, `ResultsPanel.jsx` |
| Lists | Word rendering in `TypingArea.jsx`, `RecentTests.jsx`, `HistoryTable.jsx` |
| Conditional rendering | Loading/error/empty states in every page; guest vs user actions in `ResultsPanel.jsx` |
| Functional components | Every component |
| Props | `StatCard`, `LineChart`, `HistoryTable`, `ConfigBar`, etc. |
| Bootstrap | Imported in `main.jsx`; used for form controls, tables and utilities |
| Dynamic classes | `ft-char is-correct/is-incorrect`, active links, chart colors |
| Dynamic expressions | WPM values, percentages, dates, durations |
| Event handling | Config buttons, forms, delete, restart, typing input |
| Component composition | Pages compose common, typing, dashboard and history components |
| Passing events to components | `onChange` in `ConfigBar`, `onInput`/`onRestart` in `TypingArea`, `onDelete` in `HistoryTable` |
| Styling | `frontend/src/styles/main.css` custom design system |
| Forms | Login, Register, Profile with controlled inputs |

### Unit 2 — React Router and hooks

| Topic | Where |
|---|---|
| BrowserRouter | `frontend/src/main.jsx` |
| Routes and Route | `frontend/src/App.jsx` |
| Link and NavLink | `Navbar.jsx`, `Footer.jsx`, tables, result links |
| Nested routes | `Layout` route and `ProtectedRoute` nested route |
| Index routes | `<Route index element={<Home />} />` |
| Dynamic routes | `/history/:id`, read with `useParams` |
| Query strings | Home config (`useSearchParams`), History filters and page |
| Lazy routing | `React.lazy` for every non-home page |
| Passing route props | `ProtectedRoute` uses `Outlet`, pages use params/location |
| useState | Forms, filters, save state, focus state |
| useEffect | Session check, data loading, timer interval, focus management, Fetch status |
| useContext | `useAuth` + `AuthContext` |
| useReducer | `typingReducer` for the whole typing engine |
| useCallback | `useTypingTest` input/restart, auth actions, dashboard/history loaders |
| useMemo | Live stats, word offsets, chart data, context value |
| useRef | typing input, chart gradient id |
| Context + Reducer as Redux alternative | Auth context for global session, reducer for complex test state |

### Unit 3 — RESTful API with React

| Topic | Where |
|---|---|
| Frontend applications | Entire `frontend/` |
| RESTful web services | `backend/src/routes`, HTTP verbs and status codes |
| JSON | All API requests and responses |
| Fetch API | `checkApiHealth` in `services/userService.js`, shown by `SystemStatus.jsx` |
| Axios | `services/api.js` with `withCredentials`, interceptors |
| GET | `authService.getCurrentUser`, `testService.getResults/getResult`, dashboard |
| POST | register, login, logout, save result |
| PUT | update profile |
| DELETE | delete test result |
| Form handling | Controlled Login/Register/Profile forms; typed result payload in `Home.jsx` |

### Unit 4 — Node.js

| Topic | Where |
|---|---|
| Installing/configuring Node.js, npm | `package.json` files, README |
| Basic Node server concepts | `server.js` (`app.listen`, signals, process handlers) |
| HTTP requests/responses | Express app, controllers, status codes |
| Express.js | `app.js` and all routers |
| Routes | `routes/*.js` |
| Asynchronous JavaScript | `async/await` services and controllers |
| Callbacks | `mongoose.connection.on('disconnected'|'reconnected')` in `server.js`; Express middleware chain; `findOneAndDelete` promise callbacks in tests |
| Promises | `connectDB` returns a promise; `Promise.all` in list results and dashboard; `asyncHandler` wraps promises |

### Unit 5 — RESTful APIs with Node.js and Express.js

| Topic | Where |
|---|---|
| REST principles | Resource routes for auth, tests, dashboard, users |
| HTTP methods | GET, POST, PUT, DELETE |
| HTTP status codes | 200, 201, 400, 401, 403, 404, 409, 422, 429, 500 |
| Express endpoints | `backend/src/routes` |
| Middleware | helmet, CORS, origin check, CSRF, rate limit, validation, auth, 404 |
| Error handling | `middleware/errorHandler.js`, `utils/ApiError.js`, `asyncHandler.js` |
| API design | Versionless `/api` prefix, consistent envelopes, safe field selection |
| MongoDB | Connection in `config/db.js`, database `fast_type` |
| Mongoose | Models, schema validation, hooks, indexes, aggregation |
| Postman testing | `postman/Fast_Type.postman_collection.json`, `docs/POSTMAN_GUIDE.md` |

---

## 8. Testing summary

| Area | Command | Coverage |
|---|---|---|
| Backend API | `cd backend && npm test` | Health, CSRF, register, duplicate email, invalid input, login/logout, invalid cookie, protected routes, profile update, result CRUD, filters, sort, ownership, dashboard stats |
| Frontend logic | `cd frontend && npm test` | WPM, raw WPM, accuracy, zero-time safety, consistency, character comparison, reducer transitions, timer end, word end, samples, reset |
| Production build | `cd frontend && npm run build` | All modules compile and bundle |
| Manual browser | — | Guest test, config URL, timer expiry, result screen, save, dashboard, history, detail, logout, protected redirect, login redirect, filters |

---

## 9. Known limits

- Consistency needs at least two one-second samples; a test finished in under one second
  reports 0 and shows no chart.
- Guest results are intentionally not persisted anywhere.
- Character comparison is recomputed from the in-memory result; it is not stored in
  MongoDB (the database keeps only metric fields).
- The API listens on `127.0.0.1` for local development. Change the bind address and
  cookie/proxy settings before a public deployment.
