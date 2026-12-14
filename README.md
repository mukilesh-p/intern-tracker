# InternTrack – Internship Application Tracker

A full-stack MERN application that helps students keep track of every internship they apply to: where they applied, what stage each application is at, and which deadlines are coming up.

## The problem

When you apply to many internships at once, details get lost across emails, spreadsheets and job portals. It becomes hard to answer simple questions such as "Which assessments are due this week?" or "How many applications reached the interview stage?". InternTrack keeps everything in one place, with a clear status for each application and a dashboard that highlights what needs attention.

## Features

- **Accounts:** register and log in with JWT authentication. Passwords are hashed with bcrypt.
- **Application management:** add, edit and delete applications (company, role, status, location, job link, applied date, deadline, notes).
- **Status pipeline:** Wishlist → Applied → Assessment → Interview → Offer / Rejected. You can change the status from the list in one click.
- **Search, filter and sort:** search by company or role, filter by status, and sort by newest, oldest, nearest deadline or company name. Filters are kept in the URL, so a filtered view can be bookmarked.
- **Dashboard:** counts per status, plus open applications with a deadline in the next 7 days.
- **Private data:** each user can only see and change their own applications.
- **Validation and error handling:** inputs are checked in the browser and again on the server, and the API returns clear error messages with the right status codes.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios, Vite |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose 8 |
| Auth | JSON Web Tokens, bcryptjs |
| Validation | express-validator (API), Mongoose schema validation (database), client-side checks (UI) |
| Testing | Jest, Supertest, mongodb-memory-server |

## Architecture

```
React (Vite, :5173)  ──/api──►  Express API (:5000)  ──►  MongoDB (Atlas / local)
   pages, components             routes → validators → middleware → controllers → models
   AuthContext (JWT)             central error handler
```

A request flows through the backend like this:

1. **Route** (`routes/`) matches the URL and HTTP method.
2. **Validators** (`validators/`) check the input. `middleware/validate.js` returns 400 if anything is invalid.
3. **Auth middleware** (`middleware/auth.js`) checks the JWT and attaches `req.user`.
4. **Controller** (`controllers/`) runs the logic. Every query is filtered by `user: req.user._id`.
5. **Model** (`models/`) defines the schema and the database rules.
6. Any error is passed to **`middleware/errorHandler.js`**, which returns `{ success: false, message, errors? }`.

```
intern-tracker/
├── server/
│   ├── server.js                 # loads env, connects DB, starts server
│   ├── src/
│   │   ├── app.js                # express app (exported for tests)
│   │   ├── constants.js          # status list
│   │   ├── config/db.js
│   │   ├── models/               # User, Application
│   │   ├── controllers/          # auth, application
│   │   ├── routes/
│   │   ├── middleware/           # auth, validate, notFound, errorHandler
│   │   ├── validators/
│   │   └── utils/                # AppError, asyncHandler, generateToken
│   └── tests/                    # Jest + Supertest API tests
└── client/
    └── src/
        ├── api/                  # axios instance + API functions
        ├── context/AuthContext.jsx
        ├── components/           # Navbar, ApplicationForm, StatusBadge, route guards
        ├── pages/                # Login, Register, Dashboard, Applications
        └── utils/dates.js
```

### API endpoints

All `/api/applications` routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account, returns user + token |
| POST | `/api/auth/login` | Log in, returns user + token |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications?status=&search=&sort=` | List your applications |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Get one application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/applications/stats` | Counts per status and upcoming deadlines |

Status codes used: `200`, `201`, `400` (validation / bad id / bad JSON), `401` (missing or invalid token, wrong login), `404` (not found or not yours), `409` (email already registered), `500`.

## Setup and installation

**Prerequisites:** Node.js 18+ and a MongoDB database (a free MongoDB Atlas cluster or a local MongoDB).

```bash
git clone <your-repo-url>
cd intern-tracker

# Backend
cd server
npm install
cp .env.example .env      # then edit .env (see below)

# Frontend
cd ../client
npm install
```

`server/.env`:

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb+srv://...` | MongoDB connection string |
| `JWT_SECRET` | a long random string | Signs login tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed origin for CORS |

## Running the application

Open two terminals:

```bash
# Terminal 1 – API
cd server
npm run dev          # http://localhost:5000

# Terminal 2 – React app
cd client
npm run dev          # http://localhost:5173
```

In development, Vite forwards `/api` requests to the Express server, so no extra configuration is needed.

### Running the tests

```bash
cd server
npm test
```

The tests start a temporary in-memory MongoDB, so they never touch your real database. The first run downloads the MongoDB binary, which takes a minute. The tests cover:

- registration, login, password hashing and duplicate emails
- token checks: missing, invalid and valid tokens
- create, read, update and delete, with the database state checked after each change
- validation errors: missing fields, invalid status, invalid URL, malformed id, malformed JSON
- data isolation: user B cannot read, edit or delete user A's applications
- search, filter, and regex characters in the search text
- dashboard statistics and upcoming deadlines

## Screenshots

<!-- Add your screenshots to docs/screenshots/ and update the paths below -->

| Dashboard | Applications |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Applications](docs/screenshots/applications.png) |

| Add / edit form with validation | Login |
|---|---|
| ![Form](docs/screenshots/form.png) | ![Login](docs/screenshots/login.png) |

**Demo video:** <!-- paste your Loom / Google Drive link here -->

## AI development experience (Code0)

<!--
Fill this in yourself, based on what you actually did with Code0.
For each task, write: what you asked Code0, what it produced,
what you checked or changed yourself, and the final outcome.
Add a screenshot for each one if you can (docs/screenshots/code0-*.png).
-->

### How I used Code0

_Write 3–4 sentences on how Code0 fitted into your workflow: which features you used (chat, Planned mode, the specialist agents, Code Graph) and what you found most and least useful._

### Specific tasks

| # | Task | What Code0 did | What I verified or changed | Outcome |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

## Known limitations

- The JWT is stored in `localStorage`. That is simple, but an HttpOnly cookie would be safer against XSS.
- No pagination: the list returns all of a user's applications, which is fine for the hundreds a student might have but not for very large datasets.
- "Upcoming deadlines" is calculated using the server's time zone.
- No password reset or email verification.
- No rate limiting on the login endpoint.

## Possible improvements

- Pagination and a Kanban-style board with drag-and-drop between statuses
- Email reminders before deadlines
- HttpOnly cookie auth with refresh tokens, and rate limiting
- Frontend tests (React Testing Library) and CI with GitHub Actions
