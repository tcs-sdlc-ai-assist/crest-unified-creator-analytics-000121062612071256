# Crest Unified Creator Analytics Dashboard — API Contract

> **This file is the single source of truth for the API surface.**
> Both the backend (FastAPI) and frontend (React + Vite) MUST conform to every
> detail below. Read it before generating any endpoint or API call.

---

## Global Conventions

| Item | Value |
|---|---|
| **Base path** | `/api` (no version prefix) |
| **Trailing slash** | **None** — every route is declared with an empty path segment so the canonical URL has no trailing slash. Clients MUST NOT append a trailing slash. |
| **Base-URL env var (frontend)** | `VITE_API_URL` — dev default `http://localhost:8000` |
| **CORS allowed origin (backend)** | Read from `ALLOWED_ORIGINS` env var — dev default `http://localhost:5173` |
| **Auth transport** | `Authorization: Bearer <token>` header |
| **Token storage key (frontend)** | `authToken` (localStorage) |
| **Token algorithm** | HS256 signed JWT |
| **Signing secret env var** | `SECRET_KEY` (non-empty, same value signs and verifies) |
| **Content-Type** | `application/json` for all request and response bodies |
| **Date format** | ISO 8601 (`YYYY-MM-DD`) for date fields, ISO 8601 datetime for timestamps |
| **ID type** | Integer (auto-increment) |
| **Error shape** | `{ "detail": "<message>" }` (FastAPI default) |
| **Pagination shape** | Wrapper: `{ "items": [...], "total": <int>, "page": <int>, "page_size": <int> }` |
| **Default page** | `1` |
| **Default page_size** | `20` |
| **Max page_size** | `100` — backend rejects any larger value with `422` |

---

## Public Endpoints (no auth required)

| Endpoint | Notes |
|---|---|
| `POST /api/auth/register` | User registration |
| `POST /api/auth/login` | User login — returns JWT |
| `GET /api/health` | Health check |

All other endpoints require a valid `Authorization: Bearer <token>` header.

---

## 1. Auth

### POST /api/auth/register

Register a new user account.

**Request:**
```json
{
  "email": "iris@example.com",
  "password": "StrongPass1!",
  "display_name": "Iris"
}
```

**Validation:**
- `email` — required, valid email, unique
- `password` — required, min 8 chars, at least 1 uppercase, 1 digit, 1 special char
- `display_name` — required, non-empty, max 64 chars

**Response `201 Created`:**
```json
{
  "user_id": 1,
  "email": "iris@example.com",
  "display_name": "Iris"
}
```

**Error `409 Conflict`:**
```json
{
  "detail": "Email already registered"
}
```

**Error `422 Unprocessable Entity`:**
```json
{
  "detail": "Password must be at least 8 characters with 1 uppercase, 1 digit, and 1 special character"
}
```

---

### POST /api/auth/login

Authenticate and receive a JWT.

**Request:**
```json
{
  "email": "iris@example.com",
  "password": "StrongPass1!"
}
```

**Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user_id": 1,
  "email": "iris@example.com",
  "display_name": "Iris",
  "workspaces": [
    { "workspace_id": 1, "name": "Iris Media", "role": "admin" }
  ]
}
```

**Error `401 Unauthorized`:**
```json
{
  "detail": "Invalid credentials"
}
```

---

### POST /api/auth/logout

Invalidate the current session (client-side token discard; backend may blacklist).

**Headers:** `Authorization: Bearer <token>`

**Request body:** _(empty)_

**Response `200 OK`:**
```json
{
  "detail": "Logged out"
}
```

---

## 2. Workspaces

All workspace endpoints require auth.

### POST /api/workspaces

Create a new workspace. The authenticated user becomes the `admin` member.

**Request:**
```json
{
  "name": "Iris Media"
}
```

**Validation:**
- `name` — required, non-empty, max 64 chars

**Response `201 Created`:**
```json
{
  "workspace_id": 1,
  "name": "Iris Media",
  "created_at": "2024-06-01T12:00:00Z"
}
```

**Error `400 Bad Request`:**
```json
{
  "detail": "Workspace name is required"
}
```

---

### GET /api/workspaces/{id}

Get workspace details including members.

**Path params:** `id` — integer workspace ID

**Response `200 OK`:**
```json
{
  "workspace_id": 1,
  "name": "Iris Media",
  "created_at": "2024-06-01T12:00:00Z",
  "members": [
    {
      "member_id": 1,
      "user_id": 1,
      "email": "iris@example.com",
      "display_name": "Iris",
      "role": "admin",
      "joined_at": "2024-06-01T12:00:00Z"
    }
  ]
}
```

**Error `404 Not Found`:**
```json
{
  "detail": "Workspace not found"
}
```

**Error `403 Forbidden`:**
```json
{
  "detail": "Not a member of this workspace"
}
```

---

### POST /api/workspaces/{id}/members

Add a member to a workspace. Requires `admin` role.

**Path params:** `id` — integer workspace ID

**Request:**
```json
{
  "email": "manager@example.com",
  "role": "member"
}
```

**Validation:**
- `email` — required, must be a registered user
- `role` — required, one of `"admin"` | `"member"`

**Response `201 Created`:**
```json
{
  "member_id": 2,
  "user_id": 5,
  "email": "manager@example.com",
  "display_name": "Manager",
  "role": "member",
  "joined_at": "2024-06-02T10:00:00Z"
}
```

**Error `409 Conflict`:**
```json
{
  "detail": "User is already a member of this workspace"
}
```

---

### PATCH /api/workspaces/{id}/members/{member_id}

Update a member's role. Requires `admin` role.

**Path params:** `id` — workspace ID, `member_id` — workspace member ID

**Request:**
```json
{
  "role": "admin"
}
```

**Response `200 OK`:**
```json
{
  "member_id": 2,
  "user_id": 5,
  "role": "admin"
}
```

---

### DELETE /api/workspaces/{id}/members/{member_id}

Remove a member from a workspace. Requires `admin` role.

**Path params:** `id` — workspace ID, `member_id` — workspace member ID

**Response `200 OK`:**
```json
{
  "detail": "Member removed"
}
```

**Error `400 Bad Request`:**
```json
{
  "detail": "Cannot remove the last admin"
}
```

---

## 3. Connections

All connection endpoints require auth. Connections belong to the user's active workspace.

### POST /api/connections

Connect a new platform account via OAuth.

**Request:**
```json
{
  "platform": "youtube",
  "oauth_code": "abc123"
}
```

**Validation:**
- `platform` — required, one of `"youtube"` | `"tiktok"` | `"instagram"` | `"x"` | `"newsletter"`
- `oauth_code` — required, non-empty string

**Response `201 Created`:**
```json
{
  "connection_id": 42,
  "platform": "youtube",
  "status": "connected",
  "created_at": "2024-06-01T12:00:00Z"
}
```

**Error `409 Conflict`:**
```json
{
  "detail": "Platform already connected in this workspace"
}
```

**Error `400 Bad Request`:**
```json
{
  "detail": "Invalid OAuth code"
}
```

---

### GET /api/connections

List all connections for the active workspace.

**Query params:** _(none required)_

**Response `200 OK`:**
```json
{
  "items": [
    {
      "connection_id": 42,
      "platform": "youtube",
      "status": "connected",
      "created_at": "2024-06-01T12:00:00Z",
      "last_synced_at": "2024-06-15T08:00:00Z"
    },
    {
      "connection_id": 43,
      "platform": "tiktok",
      "status": "connected",
      "created_at": "2024-06-02T09:00:00Z",
      "last_synced_at": "2024-06-15T08:00:00Z"
    }
  ],
  "total": 2,
  "page": 1,
  "page_size": 20
}
```

---

### DELETE /api/connections/{id}

Disconnect a platform account.

**Path params:** `id` — integer connection ID

**Response `200 OK`:**
```json
{
  "detail": "Connection removed"
}
```

**Error `404 Not Found`:**
```json
{
  "detail": "Connection not found"
}
```

---

### POST /api/connections/{id}/sync

Trigger a manual sync for a specific connection.

**Path params:** `id` — integer connection ID

**Request body:** _(empty)_

**Response `202 Accepted`:**
```json
{
  "detail": "Sync started",
  "connection_id": 42
}
```

**Error `429 Too Many Requests`:**
```json
{
  "detail": "Rate limit exceeded — max 10 manual syncs per connection per hour"
}
```

---

## 4. Dashboard

### GET /api/dashboard

Unified dashboard with KPIs, audience totals, and period deltas.

**Query params:**

| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| `start_date` | string (YYYY-MM-DD) | No | 30 days ago | Period start |
| `end_date` | string (YYYY-MM-DD) | No | today | Period end |

The comparison period is automatically computed as the same-length window immediately before `start_date`.

**Response `200 OK`:**
```json
{
  "total_audience": 120000,
  "kpi_cards": [
    {
      "metric": "followers",
      "value": 120000,
      "previous_value": 115000,
      "delta": 5000,
      "delta_percent": 4.35
    },
    {
      "metric": "views",
      "value": 2500000,
      "previous_value": 2380000,
      "delta": 120000,
      "delta_percent": 5.04
    },
    {
      "metric": "engagement_rate",
      "value": 0.045,
      "previous_value": 0.043,
      "delta": 0.002,
      "delta_percent": 4.65
    }
  ],
  "platforms": [
    {
      "connection_id": 42,
      "platform": "youtube",
      "followers": 80000,
      "views": 2000000,
      "engagement_rate": 0.05
    },
    {
      "connection_id": 43,
      "platform": "tiktok",
      "followers": 40000,
      "views": 500000,
      "engagement_rate": 0.03
    }
  ]
}
```

---

## 5. Trends

### GET /api/platforms/{id}/trends

Per-platform trend data for charting.

**Path params:** `id` — integer connection ID

**Query params:**

| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| `start_date` | string (YYYY-MM-DD) | No | 30 days ago | Period start |
| `end_date` | string (YYYY-MM-DD) | No | today | Period end |

**Response `200 OK`:**
```json
{
  "connection_id": 42,
  "platform": "youtube",
  "metrics": [
    {
      "date": "2024-06-01",
      "followers": 100000,
      "views": 200000,
      "engagement_rate": 0.04
    },
    {
      "date": "2024-06-02",
      "followers": 100500,
      "views": 210000,
      "engagement_rate": 0.045
    }
  ]
}
```

**Error `404 Not Found`:**
```json
{
  "detail": "Connection not found"
}
```

---

## 6. Content

### GET /api/content/top

Top-performing content across all platforms (or filtered).

**Query params:**

| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| `start_date` | string (YYYY-MM-DD) | No | 30 days ago | Period start |
| `end_date` | string (YYYY-MM-DD) | No | today | Period end |
| `platform` | string | No | all | Filter by platform name |
| `page` | integer | No | 1 | Page number |
| `page_size` | integer | No | 20 | Items per page (max 100) |

**Response `200 OK`:**
```json
{
  "items": [
    {
      "content_id": 101,
      "title": "Viral Video",
      "platform": "youtube",
      "type": "video",
      "url": "https://youtube.com/watch?v=abc",
      "engagement": 0.12,
      "views": 500000,
      "date": "2024-06-01"
    },
    {
      "content_id": 102,
      "title": "Trending Reel",
      "platform": "instagram",
      "type": "reel",
      "url": "https://instagram.com/reel/xyz",
      "engagement": 0.09,
      "views": 250000,
      "date": "2024-06-03"
    }
  ],
  "total": 48,
  "page": 1,
  "page_size": 20
}
```

---

## 7. Goals

### POST /api/goals

Create a new goal.

**Request:**
```json
{
  "metric": "followers",
  "target": 100000,
  "deadline": "2024-12-31"
}
```

**Validation:**
- `metric` — required, one of `"followers"` | `"views"` | `"engagement_rate"`
- `target` — required, positive integer
- `deadline` — required, ISO 8601 date, must be in the future

**Response `201 Created`:**
```json
{
  "goal_id": 1,
  "metric": "followers",
  "target": 100000,
  "current_value": 80000,
  "progress": 0.8,
  "deadline": "2024-12-31",
  "created_at": "2024-06-01T12:00:00Z"
}
```

---

### GET /api/goals

List all goals for the active workspace.

**Query params:**

| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| `page` | integer | No | 1 | Page number |
| `page_size` | integer | No | 20 | Items per page (max 100) |

**Response `200 OK`:**
```json
{
  "items": [
    {
      "goal_id": 1,
      "metric": "followers",
      "target": 100000,
      "current_value": 80000,
      "progress": 0.8,
      "deadline": "2024-12-31",
      "created_at": "2024-06-01T12:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

---

### PUT /api/goals/{id}

Update an existing goal.

**Path params:** `id` — integer goal ID

**Request:**
```json
{
  "metric": "followers",
  "target": 150000,
  "deadline": "2025-06-30"
}
```

**Response `200 OK`:**
```json
{
  "goal_id": 1,
  "metric": "followers",
  "target": 150000,
  "current_value": 80000,
  "progress": 0.53,
  "deadline": "2025-06-30",
  "created_at": "2024-06-01T12:00:00Z"
}
```

**Error `404 Not Found`:**
```json
{
  "detail": "Goal not found"
}
```

---

### DELETE /api/goals/{id}

Delete a goal.

**Path params:** `id` — integer goal ID

**Response `200 OK`:**
```json
{
  "detail": "Goal deleted"
}
```

**Error `404 Not Found`:**
```json
{
  "detail": "Goal not found"
}
```

---

## 8. Export

### GET /api/export

Export dashboard data as PDF or CSV.

**Query params:**

| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| `format` | string | Yes | — | `"pdf"` or `"csv"` |
| `start_date` | string (YYYY-MM-DD) | No | 30 days ago | Period start |
| `end_date` | string (YYYY-MM-DD) | No | today | Period end |

**Response `200 OK`:**

For `csv`: returns the file directly with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="crest_export_2024-06-01_2024-06-30.csv"`.

For `pdf`: returns the file directly with `Content-Type: application/pdf` and `Content-Disposition: attachment; filename="crest_export_2024-06-01_2024-06-30.pdf"`.

**Error `422 Unprocessable Entity`:**
```json
{
  "detail": "format must be 'pdf' or 'csv'"
}
```

---

## 9. Digest

### POST /api/digest/opt-in

Opt in to daily digest emails.

**Request body:** _(empty — uses the authenticated user's email)_

**Response `200 OK`:**
```json
{
  "status": "opted_in",
  "email": "iris@example.com"
}
```

---

### POST /api/digest/opt-out

Opt out of daily digest emails.

**Request body:** _(empty — uses the authenticated user's email)_

**Response `200 OK`:**
```json
{
  "status": "opted_out",
  "email": "iris@example.com"
}
```

---

## 10. Health

### GET /api/health

Health check endpoint (no auth required).

**Response `200 OK`:**
```json
{
  "status": "healthy",
  "timestamp": "2024-06-15T08:00:00Z"
}
```

---

## Error Codes Summary

| Status | Meaning | When |
|---|---|---|
| `400` | Bad Request | Missing/invalid fields |
| `401` | Unauthorized | Missing or invalid JWT |
| `403` | Forbidden | Insufficient role / not a workspace member |
| `404` | Not Found | Resource does not exist |
| `409` | Conflict | Duplicate email, duplicate connection, duplicate member |
| `422` | Unprocessable Entity | Validation failure (password rules, page_size > 100, invalid format) |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Unexpected server failure |

---

## Authentication Flow Summary

1. **Register** → `POST /api/auth/register` — creates user, returns user info (no token).
2. **Login** → `POST /api/auth/login` — returns signed JWT + user info + workspaces.
3. **Store token** → frontend saves `token` to `localStorage` under key `authToken`.
4. **Attach token** → every subsequent request includes `Authorization: Bearer <token>`.
5. **Logout** → `POST /api/auth/logout` — client removes `authToken` from localStorage.

### Demo Credentials (seeded)

| Email | Password |
|---|---|
| `demo@crest.com` | `Demo123!` |

---

## Workspace Context

Most authenticated endpoints operate within the user's **active workspace**. The active workspace is determined by:

1. A `X-Workspace-Id` request header (integer), OR
2. The user's first/default workspace if the header is omitted.

The backend validates that the authenticated user is a member of the specified workspace before processing the request.
