# Course Management System

A full-stack web application for managing courses, students, teachers, and subjects. Built as my B.Sc. CSIT final-year project (Tribhuvan University) and later hardened with proper authentication and configuration handling.

**Stack:** React 19, Vite, Tailwind CSS, React Router · Node.js, Express 5 · MySQL / MariaDB · JWT and bcrypt

## Features

- Create, view, edit, and delete courses, students, teachers, and subjects
- Dashboard with totals and recently added records
- Registration and login with bcrypt-hashed passwords and JWT sessions
- Protected pages in the front end and a protected API in the back end

## How authentication works

1. `POST /api/checkUserLogin` checks the email and password and returns a signed JWT (HS256, 1 hour by default).
2. The React app stores the token and sends it as `Authorization: Bearer <token>` on every request.
3. In `backend/app.js`, everything mounted after `requireAuth` needs a valid, unexpired token. Only `/api/health`, login, and register are public.
4. If the server returns 401 (expired or invalid token), the app clears the session and redirects to the login page.

Other protections: parameterized SQL queries, a generic "Invalid email or password" message (does not reveal which emails exist), rate limiting on login and register, `helmet` security headers, CORS limited to the front-end origin, a 10 KB request body limit, and no secrets in the code (everything comes from `.env`).

## Getting started

Requirements: Node.js 18+ and MySQL 8 or MariaDB 10+.

### 1. Database

```bash
mysql -u root -p < db/schema.sql
mysql -u root -p -e "CREATE USER 'cms_user'@'localhost' IDENTIFIED BY 'choose-a-password'; GRANT ALL ON CMS.* TO 'cms_user'@'localhost';"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DB_PASSWORD, and generate a JWT secret with:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm install
npm run dev        # http://localhost:5050
```

The server refuses to start if `JWT_SECRET` or the database settings are missing.

### 3. Frontend

```bash
cd react
cp .env.example .env     # VITE_API_URL=http://localhost:5050
npm install
npm run dev              # http://localhost:5173
```

Open http://localhost:5173, register an account, and sign in. After creating your admin account, set `ALLOW_REGISTRATION=false` in `backend/.env` and restart the server so nobody else can sign up.

## Configuration (`backend/.env`)

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | API port | `5050` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Database connection | required (port `3306`) |
| `JWT_SECRET` | Signing key for tokens (use 32+ random characters) | required |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `ALLOW_REGISTRATION` | Set to `true` to allow `/addUser` | disabled unless `true` |
| `AUTH_RATE_LIMIT` | Login/register attempts per IP per 15 min | `20` |

## API

All routes are under `/api`. Routes marked 🔒 need a Bearer token.

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/addUser` | Register (`email`, `password` of 8+ characters) |
| POST | `/checkUserLogin` | Log in, returns `token` |
| GET 🔒 | `/getcourse`, `/getcourse/:id` | List or fetch courses |
| POST 🔒 | `/createcourse`, `/updatecourse/:id`, `/deletecourse/:id` | Change courses |
| GET 🔒 | `/getstudent`, `/getstudent/:id` | List or fetch students |
| POST 🔒 | `/createstudent`, `/updatestudent/:id`, `/deletestudent/:id` | Change students |
| GET 🔒 | `/getteacher`, `/getteacher/:id` | List or fetch teachers |
| POST 🔒 | `/createteacher`, `/updateteacher/:id`, `/deleteteacher/:id` | Change teachers |
| GET 🔒 | `/getsubject`, `/getsubject/:id` | List or fetch subjects |
| POST 🔒 | `/addsubject`, `/updatesubject/:id`, `/deletesubject/:id` | Change subjects |

## Project structure

```
backend/
  app.js              Express setup, public routes, then requireAuth
  config/db.js        MySQL connection pool (from environment variables)
  middleware/auth.js  JWT verification
  components/         Request handlers (user, course, student, teacher, subject)
  routes/             Route definitions
react/
  src/api.js          Axios instance: base URL, token header, 401 handling
  src/context/        Shared app state
  src/pages/          Login, Register, Dashboard, Courses, Students, Teachers, Subjects
db/schema.sql         Database tables
```

## Known limitations

- Every logged-in user has full access. There are no roles (admin, teacher, student).
- The JWT is stored in `localStorage`, so a cross-site scripting bug could expose it. A httpOnly cookie would be safer.
- Student, teacher, and subject records store the course or subject as free text, not as a foreign key, so names can drift out of sync.
- Update and delete use `POST` instead of `PUT` and `DELETE`.
- Request fields for courses, students, teachers, and subjects are not validated on the server yet.
- No automated tests yet, and no refresh tokens (users sign in again when the token expires).

## Planned improvements

- Role-based access control
- Server-side input validation for all entities
- Foreign keys between students, teachers, subjects, and courses
- Automated API tests
