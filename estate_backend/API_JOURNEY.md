## Real Estate Transparency – API Journey

### Overview

This document describes the main backend APIs used by the frontend, the payloads sent from the frontend, and the responses returned by the backend. It is designed so you can export it to PDF and use it as reference documentation for the full investor/builder journey.

- **Auth journey**: register → login → authenticated requests.
- **Investor journey**: view dashboard → list projects → view project detail (units + progress).
- **Builder / site engineer journey**: upload construction progress for a project.

### Visual API Journey Diagram

If you have a flow‑chart image for this journey, place it in the same folder as this file and name it `api_journey_flowchart.png`. The diagram will then appear in the rendered documentation/PDF.

![API Journey Diagram](./api_journey_flowchart.png)

All JSON examples use the standard response envelope:

```json
{
  "success": true,
  "message": "Human‑readable message",
  "data": { "..." : "resource payload" }
}
```

Error responses typically use:

```json
{
  "detail": "Error message"
}
```

---

### 1. Authentication APIs

#### 1.1 Register – `POST /auth/register`

**Description**: Create a new user (default role: `INVESTOR`).

**Frontend call** (`AuthContext.register`):

```ts
api.post('/auth/register', { email, full_name: fullName, password });
```

**Request body**:

```json
{
  "email": "investor1@example.com",
  "full_name": "Investor One",
  "password": "secret123"
}
```

**Successful response** (`201/200`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "656d8d7d3b8c8f0012345678",
    "email": "investor1@example.com",
    "full_name": "Investor One",
    "roles": ["INVESTOR"]
  }
}
```

**Common errors**:

- `400 Bad Request` – duplicate email:

```json
{ "detail": "User with this email already exists" }
```

---

#### 1.2 Login – `POST /auth/login`

**Description**: Authenticate a user and return a JWT access token.

**Frontend call** (`AuthContext.login`):

```ts
api.post('/auth/login', { email, password });
```

**Request body**:

```json
{
  "email": "investor1@example.com",
  "password": "secret123"
}
```

**Successful response**:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "<JWT_ACCESS_TOKEN>",
    "token_type": "bearer",
    "user": {
      "id": "656d8d7d3b8c8f0012345678",
      "email": "investor1@example.com",
      "full_name": "Investor One",
      "roles": ["INVESTOR"]
    }
  }
}
```

**Frontend behavior**:

- Stores `access_token` and `user` in `localStorage` (`estate_auth`).
- Sets `Authorization: Bearer <token>` on all subsequent API requests.
- Marks the user as authenticated for route protection.

**Common errors**:

- `401 Unauthorized` – invalid email or password:

```json
{ "detail": "Invalid email or password" }
```

---

### 2. Projects APIs

#### 2.1 List Projects – `GET /projects/`

**Description**: Public endpoint returning all projects.

**Frontend call** (`ProjectsPage` & `ProgressUploadPage`):

```ts
api.get('/projects/');
```

**Successful response**:

```json
{
  "success": true,
  "message": "Projects fetched successfully",
  "data": [
    {
      "id": "656d8d7d3b8c8f0011111111",
      "name": "Sunrise Heights Phase 1",
      "description": "Premium residential towers with clubhouse and garden.",
      "location": "Bengaluru, Karnataka",
      "completion_percentage": 42.5,
      "created_at": "2023-11-30T10:15:00Z",
      "updated_at": "2023-12-05T09:00:00Z"
    },
    {
      "id": "656d8d7d3b8c8f0022222222",
      "name": "Lakeview Residency",
      "description": "Waterfront apartments overlooking the central lake.",
      "location": "Pune, Maharashtra",
      "completion_percentage": 68.2,
      "created_at": "2023-11-28T08:00:00Z",
      "updated_at": null
    }
  ]
}
```

---

#### 2.2 Project Detail – `GET /projects/{project_id}`

**Description**: Fetch a single project by id.

**Frontend call** (`ProjectDetailPage`):

```ts
api.get(`/projects/${id}`);
```

**Path parameter**:

- `project_id` – MongoDB id of the project.

**Successful response**:

```json
{
  "success": true,
  "message": "Project fetched successfully",
  "data": {
    "id": "656d8d7d3b8c8f0011111111",
    "name": "Sunrise Heights Phase 1",
    "description": "Premium residential towers with clubhouse and garden.",
    "location": "Bengaluru, Karnataka",
    "completion_percentage": 42.5,
    "created_at": "2023-11-30T10:15:00Z",
    "updated_at": "2023-12-05T09:00:00Z"
  }
}
```

**Errors**:

- `404 Not Found` – project does not exist:

```json
{ "detail": "Project not found" }
```

---

### 3. Units APIs

#### 3.1 List Units of a Project – `GET /units/by-project/{project_id}`

**Description**: List all units for a given project.

**Frontend call** (`ProjectDetailPage`):

```ts
api.get(`/units/by-project/${projectId}`);
```

**Successful response**:

```json
{
  "success": true,
  "message": "Units fetched successfully",
  "data": [
    {
      "id": "656d8d7d3b8c8f0033333333",
      "project_id": "656d8d7d3b8c8f0011111111",
      "name": "Tower A - 1203",
      "description": "3 BHK, 1,450 sq.ft, east facing.",
      "price": 9500000,
      "status": "BOOKED",
      "investor_id": "656d8d7d3b8c8f0012345678"
    },
    {
      "id": "656d8d7d3b8c8f0044444444",
      "project_id": "656d8d7d3b8c8f0011111111",
      "name": "Tower B - 803",
      "description": "2 BHK, 1,050 sq.ft, park view.",
      "price": 7200000,
      "status": "AVAILABLE",
      "investor_id": null
    }
  ]
}
```

---

### 4. Progress APIs

#### 4.1 Upload Progress – `POST /progress/`

**Description**: Upload a construction progress update with optional media.

**Roles required**: `PROJECT_MANAGER` or `SITE_ENGINEER`.

**Frontend call** (`ProgressUploadPage`):

```ts
const form = new FormData();
form.append('project_id', projectId);
form.append('title', title);
form.append('description', description);
form.append('completion_percentage', String(completion));
// optional:
// form.append('milestone', milestone);
// form.append('geo_lat', String(lat));
// form.append('geo_lng', String(lng));
// form.append('media', file);

api.post('/progress/', form, { headers: { 'Content-Type': 'multipart/form-data' } });
```

**Multipart form fields**:

- `project_id` – project id (string, required).
- `title` – short title of the update (string, required).
- `description` – description (string, optional).
- `completion_percentage` – numeric \(0–100\) (required).
- `milestone` – optional milestone text.
- `geo_lat` / `geo_lng` – optional geo coordinates.
- `media` – image or video file (optional).

**Successful response**:

```json
{
  "success": true,
  "message": "Progress uploaded successfully",
  "data": {
    "id": "656d8d7d3b8c8f0055555555",
    "project_id": "656d8d7d3b8c8f0011111111",
    "title": "Structure up to 6th floor",
    "description": "Concrete work completed up to 6th floor in Tower A.",
    "completion_percentage": 45.0,
    "milestone": "Structure",
    "geo_lat": 12.9716,
    "geo_lng": 77.5946,
    "media_url": "uploads/projects/656d8d7d3b8c8f0011111111/progress/pr1.jpg"
  }
}
```

**Errors**:

- `400 Bad Request` – invalid project or payload.
- `401/403` – missing or unauthorized role.

---

#### 4.2 List Progress For a Project – `GET /progress/by-project/{project_id}`

**Description**: List all progress updates for a project, newest first.

**Frontend call** (`ProjectDetailPage`):

```ts
api.get(`/progress/by-project/${projectId}`);
```

**Successful response**:

```json
{
  "success": true,
  "message": "Progress fetched successfully",
  "data": [
    {
      "id": "656d8d7d3b8c8f0055555555",
      "project_id": "656d8d7d3b8c8f0011111111",
      "title": "Structure up to 6th floor",
      "description": "Concrete work completed up to 6th floor in Tower A.",
      "completion_percentage": 45.0,
      "milestone": "Structure",
      "geo_lat": 12.9716,
      "geo_lng": 77.5946,
      "media_url": "uploads/projects/656d8d7d3b8c8f0011111111/progress/pr1.jpg"
    }
  ]
}
```

---

### 5. Investments APIs

#### 5.1 Book a Unit – `POST /investments/book-unit`

**Description**: Investor books a unit in a project and creates an investment record.

**Roles required**: `INVESTOR`.

**Example request body**:

```json
{
  "project_id": "656d8d7d3b8c8f0011111111",
  "unit_id": "656d8d7d3b8c8f0033333333",
  "total_amount": 9500000,
  "payment_schedule": [
    { "due_date": "2023-12-10T00:00:00Z", "amount": 2000000, "paid": true },
    { "due_date": "2024-02-10T00:00:00Z", "amount": 2500000, "paid": false },
    { "due_date": "2024-06-10T00:00:00Z", "amount": 5000000, "paid": false }
  ]
}
```

**Successful response**:

```json
{
  "success": true,
  "message": "Unit booked successfully",
  "data": {
    "id": "656d8d7d3b8c8f0066666666",
    "project_id": "656d8d7d3b8c8f0011111111",
    "unit_id": "656d8d7d3b8c8f0033333333",
    "total_amount": 9500000,
    "payment_schedule": [
      { "due_date": "2023-12-10T00:00:00Z", "amount": 2000000, "paid": true },
      { "due_date": "2024-02-10T00:00:00Z", "amount": 2500000, "paid": false },
      { "due_date": "2024-06-10T00:00:00Z", "amount": 5000000, "paid": false }
    ],
    "created_at": "2023-12-10T00:00:00Z"
  }
}
```

**Errors**:

- `404` – `Project not found` or `Unit not found`.
- `400` – `Unit is not available`.

---

#### 5.2 Investor Dashboard – `GET /investments/dashboard`

**Description**: Return combined view of the investor’s project, unit, investment, and latest progress.

**Roles required**: `INVESTOR`.

**Frontend call** (`InvestorDashboardPage`):

```ts
api.get('/investments/dashboard');
```

**Successful response**:

```json
{
  "success": true,
  "message": "Investor dashboard",
  "data": {
    "project": {
      "id": "656d8d7d3b8c8f0011111111",
      "name": "Sunrise Heights Phase 1",
      "description": "Premium residential towers with clubhouse and garden.",
      "location": "Bengaluru, Karnataka",
      "completion_percentage": 42.5
    },
    "unit": {
      "id": "656d8d7d3b8c8f0033333333",
      "name": "Tower A - 1203",
      "description": "3 BHK, 1,450 sq.ft, east facing.",
      "price": 9500000,
      "status": "BOOKED"
    },
    "investment": {
      "id": "656d8d7d3b8c8f0066666666",
      "total_amount": 9500000,
      "payment_schedule": [
        { "due_date": "2023-12-10T00:00:00Z", "amount": 2000000, "paid": true },
        { "due_date": "2024-02-10T00:00:00Z", "amount": 2500000, "paid": false },
        { "due_date": "2024-06-10T00:00:00Z", "amount": 5000000, "paid": false }
      ],
      "created_at": "2023-12-10T00:00:00Z"
    },
    "latest_progress": [
      {
        "id": "656d8d7d3b8c8f0055555555",
        "title": "Structure up to 6th floor",
        "description": "Concrete work completed up to 6th floor in Tower A.",
        "completion_percentage": 45.0,
        "milestone": "Structure",
        "media_url": "uploads/projects/656d8d7d3b8c8f0011111111/progress/pr1.jpg",
        "geo_lat": 12.9716,
        "geo_lng": 77.5946,
        "created_at": "2023-12-09T16:00:00Z"
      }
    ]
  }
}
```

**Errors**:

- `404 Not Found` – when the investor has no investments yet:

```json
{ "detail": "No investment found" }
```

---

### 6. Journey Summary

#### 6.1 Investor Journey

1. **Register** – `POST /auth/register` with email, full name, and password.
2. **Login** – `POST /auth/login`, receive JWT and roles (usually `INVESTOR`).
3. **View dashboard** – `GET /investments/dashboard` using `Authorization: Bearer <token>`.
4. **Browse projects** – `GET /projects/`.
5. **View project detail** – `GET /projects/{project_id}`, `GET /units/by-project/{project_id}`, `GET /progress/by-project/{project_id}`.

#### 6.2 Builder / Site Engineer Journey

1. **Login** – `POST /auth/login` as a user with role `PROJECT_MANAGER` or `SITE_ENGINEER`.
2. **Upload progress** – `POST /progress/` (multipart form) with project id, title, completion %, and optional media.
3. **Investors see updates** – Investor dashboard and project detail pages consume the updated progress via `GET /progress/by-project/{project_id}` and `GET /investments/dashboard`.

