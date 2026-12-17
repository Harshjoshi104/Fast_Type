# Fast Type API Documentation

Base URL (local): `http://127.0.0.1:5000`

All endpoints are under `/api`. Request and response bodies are JSON. Every response
uses one of two shapes:

```json
{ "success": true, "data": { } }
```

```json
{ "success": false, "message": "Human readable message", "details": [ { "field": "email", "message": "A valid email is required" } ] }
```

`details` is present for validation errors.

---

## Authentication model

- The JWT is stored in the `ft_token` cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in
  production, 7-day expiry.
- Send cookies with every protected request (`withCredentials` in Axios).
- State-changing requests (POST, PUT, DELETE) need a CSRF token:
  1. `GET /api/auth/csrf` sets the `ft_csrf` cookie and returns its value.
  2. Send the value in the `X-CSRF-Token` header.
- Browsers must send an allowed `Origin` header. Allowed origins come from
  `CLIENT_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173`).
- Tool requests without an `Origin` header are allowed but still need the CSRF header.

Cookie after login:

```
Set-Cookie: ft_token=<jwt>; Max-Age=604800; Path=/; HttpOnly; SameSite=Lax
```

---

## Status codes used

| Code | Meaning in this API |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Invalid identifier or malformed JSON |
| 401 | Missing/invalid session or wrong credentials |
| 403 | CSRF failure or disallowed origin |
| 404 | Route or resource not found (or not owned by the user) |
| 409 | Email already registered |
| 422 | Validation failed |
| 429 | Too many auth attempts |
| 500 | Unexpected server error |

---

## Health

### `GET /api/health`

Public. Does not need a session.

Response `200`:

```json
{ "success": true, "data": { "status": "ok", "service": "fast-type-api" } }
```

---

## CSRF

### `GET /api/auth/csrf`

Public. Returns the token and sets the `ft_csrf` cookie if missing.

Response `200`:

```json
{ "success": true, "data": { "csrfToken": "64-character-hex-string" } }
```

---

## Register

### `POST /api/auth/register`

Requires `X-CSRF-Token`.

Body:

```json
{ "name": "Demo Student", "email": "demo@example.com", "password": "password123" }
```

Validation: name 2–60 characters, valid unique email, password 8–72 characters.

Response `201`: sets the auth cookie.

```json
{
  "success": true,
  "data": {
    "user": { "name": "Demo Student", "email": "demo@example.com", "createdAt": "...", "updatedAt": "...", "_id": "..." }
  }
}
```

Errors: `409` duplicate email, `422` invalid fields, `403` missing CSRF token.

---

## Login

### `POST /api/auth/login`

Requires `X-CSRF-Token`.

Body:

```json
{ "email": "demo@example.com", "password": "password123" }
```

Response `200`: sets the auth cookie and returns the user (without the hash).

Errors: `401` invalid email or password, `422` invalid fields.

---

## Logout

### `POST /api/auth/logout`

Requires `X-CSRF-Token`. Clears the auth cookie.

Response `200`:

```json
{ "success": true, "data": { "message": "Logged out" } }
```

---

## Current user

### `GET /api/auth/me`

Requires the auth cookie.

Response `200`:

```json
{ "success": true, "data": { "user": { "_id": "...", "name": "Demo Student", "email": "demo@example.com", "createdAt": "..." } } }
```

Errors: `401` when the cookie is missing, invalid or expired.

---

## Update profile

### `PUT /api/users/profile`

Requires the auth cookie and `X-CSRF-Token`.

Body (all fields optional):

```json
{
  "name": "New Name",
  "email": "new@example.com",
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

- `currentPassword` is required when `newPassword` is sent and must be correct.
- New password: 8–72 characters and hashed with bcrypt.

Response `200` with the updated user. Errors: `401` wrong current password,
`409` email taken, `422` validation.

---

## List test results

### `GET /api/tests`

Requires the auth cookie. Returns only the authenticated user's results.

Query parameters:

| Name | Values | Default |
|---|---|---|
| `mode` | `time`, `words` | all |
| `practiceMode` | `words`, `paragraph`, `numbers` | all |
| `difficulty` | `easy`, `medium`, `hard` | all |
| `sort` | `newest`, `oldest`, `wpm_desc`, `wpm_asc` | `newest` |
| `page` | integer ≥ 1 | `1` |
| `limit` | integer 1–50 | `10` |

Response `200`:

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "_id": "...",
        "mode": "time",
        "practiceMode": "words",
        "difficulty": "medium",
        "duration": 30,
        "targetWords": 60,
        "wpm": 62.5,
        "rawWpm": 70.1,
        "accuracy": 96.4,
        "correctCharacters": 140,
        "incorrectCharacters": 5,
        "totalKeystrokeErrors": 9,
        "totalCharacters": 145,
        "consistency": 82.3,
        "createdAt": "..."
      }
    ],
    "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

Errors: `401`, `422` invalid filter.

---

## Save a test result

### `POST /api/tests`

Requires the auth cookie and `X-CSRF-Token`.

Body (all numeric fields are required and range-checked):

```json
{
  "mode": "time",
  "practiceMode": "words",
  "difficulty": "medium",
  "duration": 30,
  "targetWords": 60,
  "wpm": 62.5,
  "rawWpm": 70.1,
  "accuracy": 96.4,
  "correctCharacters": 140,
  "incorrectCharacters": 5,
  "totalKeystrokeErrors": 9,
  "totalCharacters": 145,
  "consistency": 82.3
}
```

Response `201` with `data.result`. The result is linked to the authenticated user
(`userId` comes from the session, never from the body).
Errors: `401`, `403`, `422`.

---

## Get one result

### `GET /api/tests/:id`

Requires the auth cookie. The query is `{ _id: id, userId: currentUser }`.

Response `200` with `data.result`.

Errors: `400` invalid ObjectId, `404` missing **or** owned by another user.

---

## Delete one result

### `DELETE /api/tests/:id`

Requires the auth cookie and `X-CSRF-Token`. Deletes only an owned result.

Response `200`:

```json
{ "success": true, "data": { "id": "..." } }
```

Errors: `400`, `404` (including another user's result).

---

## Dashboard

### `GET /api/dashboard`

Requires the auth cookie. Values are aggregated from saved results.

Response `200`:

```json
{
  "success": true,
  "data": {
    "stats": {
      "totalTests": 4,
      "bestWpm": 78.2,
      "averageWpm": 61.4,
      "averageAccuracy": 95.8,
      "totalTimeSeconds": 180
    },
    "recent": [
      { "_id": "...", "mode": "time", "practiceMode": "words", "difficulty": "medium", "duration": 30, "wpm": 78.2, "accuracy": 97.1, "createdAt": "..." }
    ],
    "trend": [
      { "_id": "...", "wpm": 55.4, "accuracy": 92.3, "createdAt": "..." }
    ]
  }
}
```

`recent` has up to 5 results (newest first). `trend` has up to 20 results sorted oldest
to newest for charts. A new user receives zeros and empty arrays.

---

## Error examples

Validation error (`422`):

```json
{
  "success": false,
  "message": "Password must be 8 to 72 characters",
  "details": [{ "field": "password", "message": "Password must be 8 to 72 characters" }]
}
```

Not authenticated (`401`):

```json
{ "success": false, "message": "Authentication required" }
```

CSRF failure (`403`):

```json
{ "success": false, "message": "Missing or invalid CSRF token" }
```

Not found (`404`):

```json
{ "success": false, "message": "Test result not found" }
```
