# WorkFlowX — Enterprise Workforce & Project Management System

An MCA-capstone-grade full-stack application: React 19 + TypeScript frontend, Node.js/Express + TypeScript backend, MySQL database, JWT auth with refresh tokens and RBAC.

## Status

This project is being built module by module. Completed so far:

- [x] Backend foundation — Express app, MySQL pool, Winston logger, global error handler, JWT auth (login/refresh/forgot/reset/verify-email), RBAC middleware, Swagger docs, rate limiting, Multer file validation
- [x] Database — full normalized MySQL schema (20 tables), FKs/indexes/constraints, 2 stored procedures, seed script ([schema.sql](backend/src/database/schema.sql), [ER diagram](docs/ER_DIAGRAM.md))
- [x] Frontend foundation — Vite + React 19 + TS, MUI dark/light theme, Redux Toolkit store, axios client with auto refresh-token interceptor, protected routes, login page
- [ ] Module 1: Employee Management
- [ ] Module 2: Project Management
- [ ] Module 3: Task Management
- [ ] Module 4 & 5: Attendance + Leave Management
- [ ] Module 6 & 7: Performance + Notifications
- [ ] Module 8, 9, 10: Files, Search, Reports
- [ ] Module 11: Dashboards
- [ ] Testing, Docker, deployment, full documentation

## Getting Started

### Backend
```bash
cd backend
cp .env.example .env   # fill in DB credentials, JWT secrets, SMTP
npm install
npm run migrate        # applies schema.sql
npm run seed            # inserts roles, permissions, default admin
npm run dev              # http://localhost:5000, docs at /api-docs
```
Default admin: `admin@workflowx.com` / `Admin@12345` (change after first login).

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev   # http://localhost:5173
```

## Architecture

- **Backend**: MVC + Repository + Service layers. `routes -> controllers -> services -> repositories -> MySQL`. Centralized error handling via `ApiError` + `errorHandler` middleware. JWT access tokens (15m) + refresh tokens stored hashed in `sessions` table, with remember-me extended TTL.
- **Frontend**: Feature-folder structure under `src/features`, Redux Toolkit slices, MUI theme with dark/light toggle, axios interceptor that silently refreshes the access token on 401.
- **Database**: See [docs/ER_DIAGRAM.md](docs/ER_DIAGRAM.md) and [backend/src/database/schema.sql](backend/src/database/schema.sql).

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | React 19, TypeScript, Vite, MUI, Redux Toolkit, React Router, Axios, React Hook Form, Zod, Chart.js, Framer Motion |
| Backend | Node.js, Express, TypeScript, JWT, bcrypt, Multer, Nodemailer, express-validator, Swagger |
| Database | MySQL |
| Deployment | Docker, Render (backend), Railway MySQL (db), Netlify (frontend) |
