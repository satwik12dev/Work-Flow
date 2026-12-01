# WorkFlowX — Multi-Tenant Project & Team Management Platform

WorkFlowX is a full-stack, multi-tenant Project and Team Management System built with a **Node.js / Express 5 (ES Modules)** modular monolith backend and a **React 18 / Vite / Tailwind CSS v4** frontend.

Multiple organizations run on the same platform with strict data isolation, role-based access control (`ADMIN`, `MANAGER`, `EMPLOYEE`), rotating JWT sessions, Redis-backed HMAC OTP verification, asynchronous Brevo transactional emails via BullMQ, Cloudinary file attachments, real-time Socket.IO notifications, and MongoDB aggregation analytics.

---

## Architecture Overview

```
WorkFlow/
├── Backend/                 # Express 5 ES Modules Modular Monolith
│   ├── src/
│   │   ├── config/          # Zod env validation, MongoDB, Redis, Cloudinary, Swagger, Winston
│   │   ├── constants/       # Roles, task/project statuses, priorities, notification types
│   │   ├── middlewares/     # Auth, RBAC, orgContext, rateLimiters, CSRF, NoSQL/HPP sanitize, Multer
│   │   ├── models/          # Session, ActivityLog, EmailOutbox
│   │   ├── modules/         # auth, users, organizations, teams, projects, tasks, comments, attachments, notifications, analytics
│   │   ├── queues/          # BullMQ email & deadline queues
│   │   ├── workers/         # BullMQ email & hourly deadline/overdue workers
│   │   ├── services/        # email (Brevo), otp (Redis HMAC), token (JWT), file (Cloudinary), template
│   │   ├── sockets/         # JWT-authenticated & org-scoped Socket.IO server
│   │   ├── templates/       # Responsive HTML email templates
│   │   ├── utils/           # ApiError, ApiResponse, asyncHandler, transaction, pagination, helpers
│   │   └── app.js
│   ├── docs/
│   │   ├── api/openapi.json
│   │   └── postman/WorkFlowX.postman_collection.json
│   ├── tests/               # Jest + Supertest unit & integration suites
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── server.js
│
├── Frontend/                # React 18 + Vite + Tailwind CSS v4 (Light Navy & White Theme)
│   ├── src/
│   │   ├── api/             # Axios client with auto token refresh & typed service modules
│   │   ├── components/      # App Layout (sidebar, org switcher) & UI primitives
│   │   ├── context/         # AuthContext, SocketContext, ToastContext
│   │   └── pages/           # Landing, Auth (Login/Register/OTP/Reset), Dashboard, Orgs, Teams, Projects, Tasks, Notifications, Profile, AcceptInvitation
│   └── vite.config.js       # Runs on port 3000 with /api and /socket.io proxies
│
└── .gitignore
```

---

## Key Features

### Backend (`Backend/`)
- **Multi-Tenant Isolation & RBAC**: Users can belong to multiple organizations with different roles (`ADMIN`, `MANAGER`, `EMPLOYEE`). Protected routes enforce JWT verification (`authenticate`), active organization membership (`orgContext` via `X-Organization-Id`), and role permissions (`authorize`).
- **Authentication & Session Security**:
  - Short-lived JWT Access Tokens (`15m`) + rotating Refresh Tokens (`7d`) stored as SHA-256 hashes in MongoDB HTTP-only cookies.
  - Refresh-token reuse detection automatically revokes all active sessions for the user.
  - Multi-device session listing, single-device logout, and logout-all.
- **Redis OTP Verification**:
  - Cryptographically random 6-digit OTPs stored strictly as HMAC-SHA256 hashes in Redis with a 5-minute TTL, 60-second resend cooldown, and 5-attempt lockout.
  - Supports `REGISTRATION`, `FORGOT_PASSWORD`, and `EMAIL_CHANGE` namespaces.
- **Transactional Outbox + BullMQ + Brevo**:
  - Task assignments, reassignments, OTPs, organization invitations, and deadline reminders are persisted in `EmailOutbox` and processed asynchronously by BullMQ workers using `@getbrevo/brevo` with exponential backoff and `jobId = eventId` deduplication.
- **Projects, Tasks, Comments & Attachments**:
  - Enforced state-machine transitions for both Projects (`PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `CANCELLED`) and Tasks (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`, `BLOCKED`).
  - Task activity history (`ActivityLog`), comment editing/moderation, and validated file uploads (Multer memory buffer → Cloudinary, 10 MB limit, MIME & extension filtering).
- **Real-Time Socket.IO & Deadline Scanner**:
  - JWT-authenticated Socket.IO connections with membership-verified `org:{orgId}:user:{userId}` rooms.
  - Hourly BullMQ repeatable worker scanning approaching (24h) and overdue tasks.
- **Security Hardening**:
  - Helmet (HSTS, CSP, `X-Frame-Options: DENY`), CORS, dedicated IP+email rate limiters (`loginLimiter`, `otpSendLimiter`, `otpVerifyLimiter`, `strictLimiter`, `globalLimiter`), CSRF origin check on cookie auth routes, NoSQL operator & prototype-pollution sanitization, HTTP Parameter Pollution protection, and production HTTPS/SSL support.

### Frontend (`Frontend/`)
- **Light Theme (White & Navy Blue)**: Crisp `#FFFFFF` / `#F8FAFC` surfaces with `#0B1F3A` Navy Blue actions and smooth transitions.
- **Complete User Flows**:
  - Public Landing Page (`/`), Registration, 6-digit OTP Verification, Login, Forgot/Reset Password, and Email Invitation Acceptance (`/invitations/:token`).
  - Organization Switcher, Direct User Addition (by email or user search), Email Invitations, Role Management, Teams, Projects, Tasks Drawer (status, assign/reassign, comments, file uploads), Real-Time Notification Bell, and Role-Aware Analytics Dashboards.

---

## Prerequisites

- **Node.js** >= 20
- **MongoDB** >= 7 (Replica Set `rs0` recommended for transactions; standalone MongoDB is also supported automatically)
- **Redis** >= 7
- **Brevo API v3 Key** (`xkeysib-...`) for live transactional emails *(optional in dev — logs mock emails if omitted)*
- **Cloudinary Credentials** for live file uploads *(optional in dev — logs mock URLs if omitted)*

---

## Local Development Setup

### 1. Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
```
Update `Backend/.env` with your MongoDB URI, Redis URL, JWT/OTP secrets, Brevo API v3 key (`xkeysib-...`), and Cloudinary credentials.

Start the API server and the Background Worker in separate terminals:
```bash
# Terminal 1: API + Socket.IO Server (http://localhost:5000)
cd Backend
npm run dev

# Terminal 2: BullMQ Email & Deadline Workers
cd Backend
npm run worker
```

### 2. Frontend Setup
```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```
The React app runs at **`http://localhost:3000`**.

---

## Docker Compose Deployment (Backend Stack)

Starts **MongoDB (auto-initialized Replica Set `rs0`)**, **Redis**, **Backend API**, and **Background Worker** with health checks and persistent volumes:

```bash
cd Backend
cp .env.example .env
# Set strong 32+ char secrets in .env for production
docker compose up -d --build
```

Useful commands:
```bash
docker compose ps
docker compose logs -f api worker
docker compose down
```

---

## Automated Testing

The backend includes a Jest + Supertest unit and integration test suite running against an isolated `workflowx_test` database with mocked Brevo responses and deterministic Redis TTL simulation:

```bash
cd Backend
npm test
```

---

## API Documentation

- **Swagger UI**: `http://localhost:5000/api-docs`
- **OpenAPI 3.0 JSON**: `http://localhost:5000/api-docs.json` ([`Backend/docs/api/openapi.json`](./Backend/docs/api/openapi.json))
- **Postman Collection**: [`Backend/docs/postman/WorkFlowX.postman_collection.json`](./Backend/docs/postman/WorkFlowX.postman_collection.json)
- **Health Check**: `GET http://localhost:5000/health`

---

## Environment Variables (`Backend/.env.example`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend HTTP/HTTPS port | `5000` |
| `NODE_ENV` | `development` \| `production` \| `test` | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/workflowx` |
| `JWT_ACCESS_SECRET` | Access token signing secret (32+ chars in prod) | — |
| `JWT_REFRESH_SECRET` | Refresh token signing secret (32+ chars in prod) | — |
| `JWT_ACCESS_EXPIRES` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES` | Refresh token lifetime | `7d` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `OTP_SECRET` | HMAC secret for OTP hashing (32+ chars in prod) | — |
| `OTP_EXPIRY_SECONDS` | OTP TTL in seconds | `300` |
| `OTP_RESEND_COOLDOWN` | Cooldown between OTP sends in seconds | `60` |
| `OTP_MAX_ATTEMPTS` | Max incorrect OTP verification attempts | `5` |
| `BREVO_API_KEY` | Brevo API v3 key (`xkeysib-...`) | — |
| `BREVO_SENDER_EMAIL` | Verified Brevo sender email | — |
| `BREVO_SENDER_NAME` | Sender display name | `WorkFlowX` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | — |
| `CLOUDINARY_API_KEY` | Cloudinary API key | — |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | — |
| `CLIENT_URL` | Frontend origin for CORS, CSRF & email links | `http://localhost:3000` |
| `APP_URL` | Backend public URL for Swagger | `http://localhost:5000` |
| `SSL_KEY_PATH` / `SSL_CERT_PATH` | Optional TLS key/cert paths for native HTTPS | — |
