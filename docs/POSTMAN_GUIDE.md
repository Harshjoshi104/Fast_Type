# Testing Fast Type with Postman

## 1. Start the API

```bash
cd backend
npm start
```

The API must reach MongoDB at the address in `backend/.env`.

## 2. Import the collection

Postman → **Import** → select:

```
postman/Fast_Type.postman_collection.json
```

The collection has these variables:

| Variable | Default | Purpose |
|---|---|---|
| `baseUrl` | `http://127.0.0.1:5000` | API host |
| `csrfToken` | empty | Filled by the CSRF request |
| `testId` | empty | Filled after saving a result |

## 3. Get the CSRF token first

Run **Auth → Get CSRF token**.

Its test script stores `data.csrfToken` in `{{csrfToken}}`. The collection-level
pre-request script adds `X-CSRF-Token` to every POST, PUT and DELETE.

If you skip this step, writes fail with:

```json
{ "success": false, "message": "Missing or invalid CSRF token" }
```

## 4. Register or log in

Run **Auth → Register** with the sample body:

```json
{
  "name": "Postman User",
  "email": "postman.user@example.com",
  "password": "password123"
}
```

Or run **Auth → Login** if the account exists. Postman keeps the `ft_token` cookie in
its cookie jar, so later requests are authenticated automatically.

To check the session, run **Auth → Me**.

## 5. Save a test

Run **Tests → Save result**. The test script stores the new id in `{{testId}}`.

Then try:

- **Tests → List results** (try query parameters `mode`, `practiceMode`, `difficulty`,
  `sort`, `page`, `limit`).
- **Tests → Get result** (uses `{{testId}}`).
- **Dashboard → Get dashboard**.
- **Users → Update profile**.

## 6. Delete the test

Run **Tests → Delete result**. It also clears `{{testId}}`.

A second **Get result** request returns `404`, which proves deletion.

## 7. Ownership check

1. Log in as user A and save a result. Copy the id.
2. Log out, register or log in as user B.
3. Request `GET /api/tests/<id>`.
4. The API returns `404`, because the result belongs to user A.

You can also test:

- Register with the same email → `409`.
- Login with a wrong password → `401`.
- Register with a short password → `422`.
- Send a POST without `X-CSRF-Token` → `403`.
- Request `/api/dashboard` without a cookie → `401`.
