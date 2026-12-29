# TaskFlow

**A calm, focused smart task management workspace built with the MERN stack.**

TaskFlow helps you capture everything on your mind, plan realistic due dates, and see your progress add up. It is a complete full-stack application — React + Vite + Tailwind CSS on the front end, Express + MongoDB + JWT on the back end — with real authentication, per-user task ownership, full task CRUD, URL-synced search, filters and pagination, a live analytics dashboard, and route-level code splitting.

Every number, chart, badge, and list in the app is computed from your own tasks in MongoDB. Nothing on the dashboard is hardcoded or faked.

---

## Table of Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Sample Data (Seed Script)](#sample-data-seed-script)
  - [Running the App](#running-the-app)
  - [Tests, Lint, Build, and E2E Tests](#tests-lint-build-and-e2e-tests)
  - [Deployment (Firebase Hosting + Render + Atlas)](#deployment-firebase-hosting--render--atlas)
- [API Reference](#api-reference)
- [Folder Structure](#folder-structure)
- [How It Works](#how-it-works)
- [Verification](#verification)
- [Known Notes and Limitations](#known-notes-and-limitations)
- [Future Improvements](#future-improvements)

---

## Screenshots

All screenshots below are real captures of the running application. They were captured from the local demo account after running `npm run seed` in `server/`, which creates 28 sample tasks with dates relative to the day it runs. Every new account still starts empty, and the app only displays data stored in MongoDB for the signed-in user.

### Desktop (1440 × 900)

**Landing page**

![TaskFlow landing page](docs/screenshots/landing.png)

**Sign in and create account**

| Sign in | Create account |
| --- | --- |
| ![Sign in page](docs/screenshots/login.png) | ![Create account page](docs/screenshots/register.png) |

**Dashboard**

Live statistics, seven-day activity chart, status breakdown, recent tasks, and upcoming deadlines — all computed from the signed-in user's tasks.

![TaskFlow dashboard](docs/screenshots/dashboard.png)

**All Tasks — card and table views**

Both views load nine tasks per page; the pagination footer shows the task range, page buttons, and Previous/Next controls.

| Card view | Table view |
| --- | --- |
| ![All Tasks card view](docs/screenshots/tasks-cards.png) | ![All Tasks table view](docs/screenshots/tasks-table.png) |

**Create task and task details**

| Create Task | Task Details |
| --- | --- |
| ![Create Task page](docs/screenshots/create-task.png) | ![Task Details page](docs/screenshots/task-details.png) |

**Profile**

![Profile page](docs/screenshots/profile.png)

**Not found**

![Not found page](docs/screenshots/not-found.png)

### Mobile (390 × 844)

| Landing | Dashboard | Navigation drawer |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-landing.png" width="250" alt="TaskFlow landing page on mobile"> | <img src="docs/screenshots/mobile-dashboard.png" width="250" alt="TaskFlow dashboard on mobile"> | <img src="docs/screenshots/mobile-navigation.png" width="250" alt="TaskFlow mobile navigation drawer open"> |
| **All Tasks** | **Task Details** | **Profile** |
| <img src="docs/screenshots/mobile-tasks.png" width="250" alt="All Tasks page on mobile"> | <img src="docs/screenshots/mobile-task-details.png" width="250" alt="Task Details page on mobile"> | <img src="docs/screenshots/mobile-profile.png" width="250" alt="Profile page on mobile"> |

---

## Features

### Authentication and security

- Register, sign in, restore session, and log out with real API calls.
- Passwords are hashed with **bcryptjs** before they are stored; the hash is never returned by the API.
- Sessions use a **JWT stored in an `httpOnly` cookie** (`SameSite=Lax` in development, `SameSite=None; Secure` in production, 7-day expiry by default). JavaScript cannot read the cookie, and the token is never placed in `localStorage`.
- On page load, the client asks `GET /api/auth/me` who is signed in.
- Private routes are guarded on the client with `ProtectedRoute`; login and registration pages are guarded with `PublicOnlyRoute`.
- After signing in or registering, you are returned to the page you originally tried to open — including its query string, for example `/tasks?status=Completed&page=2`.
- Explicit logout clears the cookie, shows a toast, and leaves you on a clean sign-in page; the next sign-in starts at `/dashboard` instead of bouncing back to the page you just logged out of.
- Every task query is scoped to `req.user._id`. Reading, updating, or deleting another user's task returns `404`, and a `user` field sent in a request body is ignored.
- Validation runs on both the client and the server. Duplicate emails return `409`; login failures always return the generic message `Invalid email or password.`

### Smart task management

- Full task CRUD: create, view details, edit, and delete with a confirmation modal.
- Task fields: **title** (2–100 characters), **description** (optional, up to 1,000 characters), **category** (`Personal`, `Work`, `Study`, `Shopping`, `Other`), **priority** (`Low`, `Medium`, `High`), **status** (`Todo`, `In Progress`, `Completed`), and a required **due date**.
- New tasks default to `Personal`, `Medium`, `Todo`.
- **Quick status updates** on the Task Details page let you move a task between Todo, In Progress, and Completed with one click.
- **All Tasks** view with:
  - Debounced title search (case-insensitive, regex characters treated literally).
  - Filters for status, priority, category, and due date (Overdue, Due today, Next 7 days, Upcoming).
  - Sorting: newest, oldest, due soonest, due latest.
  - **Pagination** at nine tasks per page, with an accessible pagination bar: a “Showing X–Y of N tasks” summary, Previous/Next buttons, numbered page buttons (with a compact ellipsis window for long lists), and disabled controls at the first/last page boundaries.
  - Card view and table view, with your preference remembered in `localStorage`.
  - Every search term, filter, sort, and page lives in the URL, so links are shareable and browser back/forward works. Page 1 omits `?page=`.
  - Changing the search, any filter, or the sort resets the list to page 1. Requesting a page beyond the last page (or deleting the last task on the final page) automatically moves to the last valid page.
  - One-click **Clear filters** and helpful empty states.
- Sidebar presets for **All Tasks**, **My Tasks** (active tasks only), **Completed**, and **Upcoming** (future unfinished tasks sorted by soonest due date).
- Quick Add modal on the dashboard for capturing a task without leaving the page.
- The tasks API itself is paginated too: `page` and `limit` query parameters, validated on the server, with total counts and page metadata in every response.

### Live dashboard

- Six stat cards computed by the server: Total tasks, Completed, In progress, Pending (Todo), Overdue, and Completion rate.
- **Weekly activity** bar chart: tasks created on each of the last seven calendar days, ending today.
- **Status breakdown** donut chart with counts and percentages for all three statuses.
- **Recent tasks**: the five newest tasks.
- **Upcoming deadlines**: the five soonest unfinished tasks with future due dates.
- A short contextual subtitle such as "You have 1 overdue task that could use some attention."
- Refresh button plus graceful loading, error, and empty states. If a refresh fails, the last loaded data stays visible with an explanatory alert and a Try again button.

### Profile and account

- Profile page loads the latest user from `GET /api/users/profile`.
- Update your display name; the sidebar and top bar update immediately. The email is read-only and cannot be changed from the API.
- Change password with current-password verification, strength rules (8–72 characters with at least one letter and one number), and confirmation. You stay signed in after changing it.
- Inline field-level validation errors and toast notifications for success and failure.

### Experience, performance, and developer workflow

- Custom responsive design in an olive and cream palette (`#657153` primary, `#879477` secondary, `#F7F8F5` background, `#252B22` text, `#8B9186` muted, `#DC5555` danger) with the Plus Jakarta Sans typeface.
- **Route-level code splitting:** every page is loaded with `React.lazy` + dynamic `import()` inside its own per-route `<Suspense>` boundary. Authenticated pages keep the app shell visible while a route chunk loads; public pages show a full-page spinner. Recharts and the dashboard UI only download when the Dashboard is opened.
- Fixed desktop sidebar; on smaller screens it becomes a slide-in drawer with an overlay, Escape-to-close, body scroll lock, and automatic close on navigation.
- Accessible forms and controls: labels, `aria-invalid`, error descriptions, focus-visible rings, focus-trapped modal dialogs, keyboard Escape to close modals, and a skip link.
- Friendly loading spinners, empty states, error cards with retry, and a dedicated 404 page.
- **Dev auto-restart:** the API dev script uses Node's built-in watch mode scoped to backend source paths, so backend edits restart the server without restarting manually.
- **Sample data seed script:** one command creates a local demo account with 28 realistic, relative-date tasks for testing the dashboard, filters, and pagination.
- **Automated Playwright suite:** 18 functional browser tests cover the public pages, auth, protected redirects, dashboard, task CRUD, filters, pagination, profile, password change, and mobile layouts.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router DOM 7, Tailwind CSS v4 (`@tailwindcss/vite`), Axios, Recharts, Lucide React, React Hot Toast |
| **Backend** | Node.js (ES Modules), Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `dotenv` |
| **Database** | MongoDB (local service or MongoDB Atlas) |
| **Tooling** | oxlint for both client and server, Node's built-in test runner (`node --test`) for API integration tests, Playwright Test (`@playwright/test`) for browser E2E tests, npm |

---

## Getting Started

### Prerequisites

- **Node.js 20.13 or newer** (verified on Node 24.21.0) and npm. Node 20.13+ is required for the stable watch mode used by the server's `npm run dev`.
- **MongoDB** running locally (verified with MongoDB 9.0.9 on `127.0.0.1:27017`) **or** a MongoDB Atlas connection string.
- Two free local ports for normal development: `5173` for the Vite dev server and `5000` for the API (both are configurable).
- For the automated browser tests: **Google Chrome** installed (Playwright drives the installed Chrome by default), or Playwright's bundled Chromium via `npx playwright install chromium`. The E2E suite also needs ports `5174` and `5060` free while it runs.

### Installation

From the `taskflow/` folder, install all three dependency sets:

```bash
# 1. Backend dependencies
cd server
npm install

# 2. Frontend dependencies
cd ../client
npm install

# 3. Root dependencies (Playwright test runner for the E2E suite)
cd ..
npm install
```

The root `package.json` only holds the Playwright dev dependency and E2E scripts; the frontend and backend remain independent npm packages.

### Environment Variables

Never commit real `.env` files or secrets. Both `.env` files are already ignored by `taskflow/.gitignore`; only the `.env.example` templates belong in version control.

#### Backend — `server/.env`

Copy `server/.env.example` to `server/.env` and fill in your values.

| Variable | Required | Default / example | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | Set to `production` for deployed builds (enables `Secure; SameSite=None` cookies). |
| `PORT` | No | `5000` | Port the Express API listens on. |
| `MONGO_URI` | **Yes** | `mongodb://127.0.0.1:27017/taskflow` or an Atlas URI | MongoDB connection string. |
| `JWT_SECRET` | **Yes** | *(placeholder — use your own)* | Secret used to sign JWTs. Must be **at least 32 characters**. Generate one with the command below. |
| `JWT_EXPIRES_IN` | No | `7d` | JWT lifetime. |
| `CLIENT_URL` | No | `http://localhost:5173` | Frontend origin allowed by CORS. Comma-separate multiple origins. |
| `COOKIE_NAME` | No | `token` | Name of the auth cookie. |
| `COOKIE_MAX_AGE_DAYS` | No | `7` | Auth cookie lifetime in days. |
| `BCRYPT_SALT_ROUNDS` | No | `12` | Password hashing cost. |

The server loads `server/.env` relative to its own folder, so scripts and tests work regardless of the directory you launch them from; real environment variables override the file.

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

#### Frontend — `client/.env`

Copy `client/.env.example` to `client/.env`. Both variables are optional.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Base URL Axios uses for API calls. Keep `/api` in development so Vite proxies requests on the same origin. For a separately hosted API, use its full URL including `/api`. |
| `VITE_API_PROXY_TARGET` | `http://localhost:5000` | Where the Vite dev server forwards `/api` requests. Set this if you change `PORT` in `server/.env`. |

> **If port 5000 is already in use on your machine:** pick another port (for example `5050`) for `PORT` in `server/.env`, and set `VITE_API_PROXY_TARGET=http://localhost:5050` in `client/.env`. The proxy target is automatically picked up by `vite.config.js`; restart both dev servers after changing it. This is exactly how the app was verified locally in this workspace, where a different project was occupying port 5000. The example files keep `5000` as the default.

For the production build, `client/.env.production` is not committed. Copy `client/.env.production.example` to `client/.env.production` and set `VITE_API_URL` to the deployed Render API URL (ending in `/api`). If the frontend calls `/api` on Firebase Hosting with no API behind it, the SPA fallback returns HTML; the client now detects that and shows an "API is not reachable at the configured URL" error instead of a misleading "response does not contain a user" message.

#### Production cookie note

In development the auth cookie is `httpOnly`, `SameSite=Lax`, and not `Secure`, which works over `http://localhost` with the Vite proxy. With `NODE_ENV=production`, the API sets `SameSite=None; Secure`, so the frontend and API must be served over **HTTPS** and `CLIENT_URL` must match the deployed frontend origin.

### Sample Data (Seed Script)

To populate a local demo account for testing and screenshots, run the seed script against the database configured in `server/.env`:

```bash
cd server
npm run seed
```

Default local demo account created by the script:

| Name | Email | Password |
| --- | --- | --- |
| `Demo User` | `demo@taskflow.local` | `DemoPass123` |

> **Local development only.** These credentials are public in the repository and README. Never reuse this password or leave the demo account enabled in a deployed environment. Every account you register yourself starts with zero tasks regardless of whether you run the seed script.

What the script does:

- Creates or resets **only** the demo account (`SEED_EMAIL`) and **replaces only that account's tasks**. Other users and their tasks are never touched.
- Inserts **28 realistic sample tasks** across every category, priority, and status, including overdue tasks, tasks due today, upcoming deadlines, and completed work. Due dates are relative to the day you run the script, so filters and dashboard stats stay meaningful over time.
- Spreads creation timestamps across the last seven days so the dashboard's Weekly activity chart and Recent tasks list have realistic variation.
- Produces this local summary: **28 tasks — 11 Todo, 8 In Progress, 9 Completed, 2 overdue, 32% completion rate, 4 pages at 9 tasks per page.**
- Overrides (useful for a different local test account):
  - `SEED_NAME`, `SEED_EMAIL`, `SEED_PASSWORD`
  - Example for PowerShell: `$env:SEED_EMAIL="tester@example.com"; $env:SEED_PASSWORD="LocalTest123"; npm run seed`
- Prints only a machine-readable JSON summary with `npm run seed -- --json`.
- Safe to run repeatedly: it resets the demo account's name/password and re-creates its 28 tasks.

The Playwright suite does not use your development database. Its `e2e/start-server.js` wrapper runs the same seed with its own `MONGO_URI` (`taskflow_e2e`) before starting the test API.

### Running the App

Open **two terminals** from `taskflow/`. Optionally run `npm run seed` first if you want the demo account available.

**Terminal 1 — API server**

```bash
cd server
npm run dev
```

You should see:

```text
MongoDB connected: 127.0.0.1/taskflow
TaskFlow API running at http://localhost:5000
Environment: development
```

With the local port workaround described above, the second line shows `http://localhost:5050`.

Quick check: `GET http://localhost:5000/api/health` (or your configured port) returns:

```json
{ "success": true, "message": "TaskFlow API is running.", "data": { "environment": "development" } }
```

**Auto-restart in development:** `npm run dev` launches Node with `--watch-path` scoped to `config`, `controllers`, `middleware`, `models`, `routes`, `utils`, `app.js`, and `server.js`. Saving any backend source file prints `Change detected ... Restarting 'server.js'` and reloads the API automatically. Scoping the paths avoids restarts from OneDrive sync activity, `node_modules`, tests, scripts, or log files. `npm start` runs the same entry point without watch mode.

> **Platform note:** Node's `--watch-path` flag is supported on Windows and macOS (stable in Node 20.13+/22+). On Linux, `npm run dev` is not supported by Node's watch-path flag; use `npm start` (or `node --watch server.js`) and restart the API manually when needed.

**Terminal 2 — React client**

```bash
cd client
npm run dev
```

Open the URL Vite prints (by default **http://localhost:5173**). Create an account or sign in with the seeded demo account.

**Production build (optional)**

```bash
cd client
npm run build     # outputs static assets to client/dist
npm run preview   # serves the production build locally
```

If you preview the build separately, set `VITE_API_URL` to the full API URL (for example `http://localhost:5000/api`) and add the preview origin to `CLIENT_URL` on the server before building.

### Tests, Lint, Build, and E2E Tests

| Command | Folder | What it does |
| --- | --- | --- |
| `npm test` | `server/` | Runs the API integration test suite (`node --test tests/api.test.js`). Uses a separate `taskflow_test` database and drops it afterward, so your development data is untouched. Requires MongoDB to be running locally. |
| `npm run lint` | `server/` and `client/` | Runs oxlint. |
| `npm run build` | `client/` | Creates the production bundle in `client/dist` with route-level code splitting. |
| `npm run test:e2e` | `taskflow/` | Runs the 18 Playwright functional browser tests headless using the installed Chrome. Playwright starts its own isolated API and Vite server, so do not start them on the E2E ports yourself. |
| `npm run test:e2e:headed` | `taskflow/` | Same suite with a visible browser window (useful for watching or debugging). |
| `npm run test:e2e:report` | `taskflow/` | Opens the HTML report from the last run (`playwright-report/`). |

#### Automated browser tests (Playwright) details

- **Self-contained servers:** `playwright.config.js` starts two web servers for the test run:
  - API: `node e2e/start-server.js` on `http://localhost:5060`, using its own MongoDB database `mongodb://127.0.0.1:27017/taskflow_e2e` and a throwaway test JWT secret. The wrapper reseeds the demo account in that database before starting `server/server.js`. Your `server/.env` database (`taskflow`) and dev servers on ports `5050`/`5173` are untouched.
  - Client: `npm --prefix client run dev -- --port 5174 --strictPort` with `VITE_API_PROXY_TARGET=http://localhost:5060`, served at `http://localhost:5174`.
  - Make sure ports `5060` and `5174` are free before running. MongoDB must be running locally.
- **Data isolation:** tests that change data register fresh unique users through the API, while the seeded demo account is used for read-only dashboard, preset, and pagination expectations. Re-running the suite reseeds the demo account and creates new users in `taskflow_e2e`; that database can safely be dropped at any time.
- **Browser selection:** by default the config uses `channel: 'chrome'` (your installed Google Chrome), so no browser download is required. To use Playwright's bundled Chromium instead:
  ```bash
  npx playwright install chromium
  # PowerShell: $env:E2E_BROWSER_CHANNEL="bundled"; npm run test:e2e
  E2E_BROWSER_CHANNEL=bundled npm run test:e2e
  ```
- **Failure artifacts:** traces are kept on failure, screenshots are captured on failure, and the HTML report is written to `playwright-report/`; both `playwright-report/` and `test-results/` are git-ignored.
- **Console health assertions:** every spec uses the shared fixture in `e2e/fixtures.js`, which fails a test if the page throws an uncaught error or logs an unexpected browser console error. Deliberate expected network errors (400/401/404/409 from negative validation tests) are ignored.
- **What the suite covers (5 spec files, 18 tests):**
  - `auth.spec.js`: landing page content and links, login validation/password visibility/bad credentials/sign-out, public-only route redirects, protected-route redirect preserving query strings, registration validation/duplicate emails, registration redirect preservation, guest and signed-in 404 pages, missing/malformed task IDs.
  - `dashboard.spec.js`: empty states with zero data, Quick Add modal (Escape/Cancel/validation/create), live stats/upcoming/recent/charts refresh, and seeded demo stats (28 tasks, 9 completed, 8 in progress, 11 pending, 2 overdue, 32%), chart rendering, Refresh, and dashboard links into filtered task views.
  - `tasks.spec.js`: complete UI CRUD, form validation, status quick-updates, edit cancel/save, card and table views with persisted preference, delete cancel/confirm from list and details, search (including Escape clear), every filter, combined filters, sorting, URL deep links, browser back/forward, sidebar presets and active filter removal, and pagination (21 tasks over 3 pages, page ranges, disabled Previous/Next at bounds, numbered pages, reload persistence, filter resets to page 1, out-of-range page correction, invalid page fallback, deleting every task on the final page steps back and fills from page 2).
  - `profile.spec.js`: profile loading, read-only email, name validation/saving across the UI and after reload/login, password form validation, visibility toggle, wrong current password, successful password change, old password rejection and new password login.
  - `mobile.spec.js` (390 × 844): landing mobile menu open/close/navigate, authenticated drawer open/Escape/close button/navigation link auto-close, mobile task creation, zero horizontal overflow on key pages, and mobile pagination controls.

### Deployment (Firebase Hosting + Render + Atlas)

Production configuration targets the intended stack while keeping the existing custom JWT auth:

- **Frontend (React + Vite):** Firebase Hosting serving `client/dist` with SPA fallback (`firebase.json`, project `task-flow-94b62`, live at `https://task-flow-94b62.web.app`).
- **Backend (Express API):** Render Web Service deployed from `render.yaml` (branch `main`, `rootDir: server`, build `npm install`, start `npm start`, health check `/api/health`). Set `MONGO_URI` and a generated `JWT_SECRET` in the Render dashboard; `NODE_ENV=production` enables `Secure; SameSite=None` cookies. If Render logs `Missing script: "start"`, its Root Directory is blank — set it to `server` in the service settings and redeploy; the repository root `package.json` only has Playwright scripts.
- **Database:** MongoDB Atlas. Local `127.0.0.1` MongoDB is not reachable from Render.
- **Frontend production URL:** Copy `client/.env.production.example` to `client/.env.production`, set `VITE_API_URL=https://<your-render-service>.onrender.com/api`, then run `npm run build` in `client/` and `firebase deploy --only hosting --project task-flow-94b62`.

The Firebase Hosting site currently serves only the frontend. Until the Render API is deployed and the frontend is rebuilt with its URL, `/api/*` on the Hosting domain returns `index.html` and registration fails. `firebase.json` therefore intentionally contains only the SPA fallback; Firebase Hosting cannot proxy to an external Render URL.

See [docs/FIREBASE_DEPLOYMENT.md](docs/FIREBASE_DEPLOYMENT.md) for Atlas setup, Render Blueprint/manual steps, frontend build and Firebase deploy commands, verification, troubleshooting, and the security checklist. Optional container/Cloud Run files (`server/Dockerfile`, `server/.dockerignore`, `server/cloudrun.env.example.yaml`) are kept for a same-origin Hosting-rewrite alternative but are not used by the Render setup.

---

## API Reference

**Base URL (development):** `http://localhost:5000/api` — the frontend calls `/api` on its own origin, and Vite proxies it. If the API runs on another port (for example `5050`), use that port.

**Authentication:** send the auth cookie (`token`) with each private request. The browser does this automatically via `withCredentials: true` and the Vite proxy. Private endpoints return `401` when the cookie is missing, expired, invalid, or belongs to a deleted user.

**Success envelope**

```json
{ "success": true, "message": "Human-readable message.", "data": { } }
```

**Error envelope**

```json
{
  "success": false,
  "message": "Human-readable message.",
  "errors": [{ "field": "email", "message": "Field-level detail." }]
}
```

`errors` is included for validation failures and omitted otherwise.

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Creates an account, hashes the password, sets the auth cookie, and signs the user in. Body: `name`, `email`, `password`, `confirmPassword`. Returns `409` if the email already exists. |
| `POST` | `/api/auth/login` | Public | Verifies credentials and sets the auth cookie. Body: `email`, `password`. Returns a generic `401` message on failure. |
| `POST` | `/api/auth/logout` | Public | Clears the auth cookie. |
| `GET` | `/api/auth/me` | Private | Returns the currently signed-in user (`id`, `name`, `email`, `createdAt`). Used to restore the session on page load. |

### Tasks

All task endpoints require authentication and operate only on the signed-in user's tasks.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | Lists the user's tasks paginated, newest first by default. Supports the filter, sort, and pagination query parameters below. Returns `{ tasks, count, pagination }`. |
| `POST` | `/api/tasks` | Creates a task. Returns `201` with `{ task }`. |
| `GET` | `/api/tasks/:id` | Returns one task (`{ task }`). Invalid IDs return `400`; tasks that do not exist or belong to someone else return `404`. |
| `PUT` | `/api/tasks/:id` | Updates a task. Send a full task payload or a partial one such as `{ "status": "Completed" }`. Returns `{ task }`. |
| `DELETE` | `/api/tasks/:id` | Deletes a task and returns `data: null`. |

**Task fields**

| Field | Type | Rules |
| --- | --- | --- |
| `title` | String | Required, 2–100 characters after trimming. |
| `description` | String | Optional, maximum 1,000 characters, defaults to `""`. |
| `category` | String | One of `Personal`, `Work`, `Study`, `Shopping`, `Other`. Defaults to `Personal`. |
| `priority` | String | One of `Low`, `Medium`, `High`. Defaults to `Medium`. |
| `status` | String | One of `Todo`, `In Progress`, `Completed`. Defaults to `Todo`. |
| `dueDate` | Date | Required, must be a valid date. The client converts the chosen calendar day to the end of that day before sending it. |
| `user` | ObjectId | Set by the server from the authenticated session. Any `user` value in the request body is ignored. |

**`GET /api/tasks` query parameters**

| Parameter | Accepted values | Notes |
| --- | --- | --- |
| `search` | Text, up to 100 characters | Case-insensitive match on the title. Regex special characters are escaped. |
| `status` | `Todo`, `In Progress`, `Completed` | Exact status match. |
| `priority` | `Low`, `Medium`, `High` | Exact priority match. |
| `category` | `Personal`, `Work`, `Study`, `Shopping`, `Other` | Exact category match. |
| `due` | `overdue`, `today`, `next7days`, `upcoming` | `overdue`: not Completed and due before now. `upcoming`: not Completed and due now or later. `today`: due within today's local calendar day (any status). `next7days`: due from today through the next 7 calendar days (any status). |
| `scope` | `active` | Only tasks whose status is `Todo` or `In Progress`. |
| `sort` | `newest` (default), `oldest`, `dueSoonest`, `dueLatest` | Sort order for the result list. |
| `page` | Positive whole number, default `1` | 1-based page number. |
| `limit` | Whole number `1`–`100`, default `10` | Page size. The TaskFlow web client sends `limit=9`. |

Unknown, repeated, or invalid query parameters return `400` with field-level errors (for example `?status=Blocked`, `?unknown=value`, `?page=0`, `?page=abc`, `?page=1.5`, `?limit=101`, `?page=1&page=2`). Empty values such as `?status=` are ignored and fall back to defaults.

**Paginated response `data`**

```json
{
  "tasks": [
    {
      "_id": "6758f1c2a4b9d3e4f5a6b7c8",
      "title": "Prepare slides for client presentation",
      "description": "Finish the narrative arc, add the latest metrics, and rehearse the opening five minutes.",
      "category": "Work",
      "priority": "High",
      "status": "In Progress",
      "dueDate": "2026-12-23T18:59:59.999Z",
      "user": "6758e9a1a4b9d3e4f5a6b7b0",
      "createdAt": "2026-12-19T13:47:00.000Z",
      "updatedAt": "2026-12-19T13:47:00.000Z"
    }
  ],
  "count": 11,
  "pagination": {
    "page": 2,
    "limit": 9,
    "total": 11,
    "totalPages": 2,
    "hasNextPage": false,
    "hasPreviousPage": true
  }
}
```

Example request: `GET /api/tasks?status=Todo&sort=dueSoonest&page=2&limit=9`

- `tasks` contains only the requested page of results.
- `count` is the **total number of tasks matching the filters across all pages** (not `tasks.length`). `pagination.total` carries the same number.
- `totalPages` is `Math.ceil(total / limit)`, or `0` when there are no matches.
- `hasNextPage` is `page < totalPages`; `hasPreviousPage` is `page > 1`.
- A page beyond the last page is not an error: the API returns `200` with an empty `tasks` array, the echoed `page`, `total`, `totalPages`, `hasNextPage: false`, and `hasPreviousPage: true` (for example `?page=99`). The web client automatically steps back to the last valid page.
- Pagination metadata always reflects the active filters, search, and scope.

### Dashboard

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Private | Returns live statistics computed from the signed-in user's tasks. |

Response `data`:

```json
{
  "stats": {
    "total": 6,
    "completed": 1,
    "pending": 3,
    "inProgress": 2,
    "overdue": 1,
    "completionRate": 17
  },
  "statusDistribution": [
    { "name": "Todo", "value": 3 },
    { "name": "In Progress", "value": 2 },
    { "name": "Completed", "value": 1 }
  ],
  "weeklyActivity": [
    { "day": "Wed", "date": "2026-12-09", "tasks": 0 }
  ],
  "recentTasks": [],
  "upcomingDeadlines": []
}
```

- `pending` is the count of tasks in the `Todo` status.
- `completionRate` is `Math.round((completed / total) * 100)`, or `0` when there are no tasks.
- `statusDistribution` always contains all three statuses; `weeklyActivity` always contains seven entries, oldest first, ending today (local server time).
- `recentTasks` contains up to five tasks ordered by newest first. `upcomingDeadlines` contains up to five unfinished tasks due now or later, ordered by soonest due date.

### Users

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Private | Returns the signed-in user's profile (`{ user }`). |
| `PUT` | `/api/users/profile` | Private | Updates the display name. Body: `{ "name": "New name" }`. Email cannot be changed. |
| `PUT` | `/api/users/change-password` | Private | Body: `currentPassword`, `newPassword`, `confirmPassword`. Verifies the current password, requires a different new password that meets the password rules, stores the new hash, and keeps the current session valid. |

### Health

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns `{ success: true, message: "TaskFlow API is running.", data: { environment } }`. |

### Status codes used

| Code | Meaning |
| --- | --- |
| `200` | Success. |
| `201` | Task or account created. |
| `400` | Validation error, invalid task ID, invalid/unknown/repeated query parameters, or malformed JSON. |
| `401` | Missing/invalid session, incorrect credentials, or incorrect current password. |
| `404` | Task not found (including tasks owned by another user) or unknown API route. |
| `409` | An account with that email already exists. |
| `500` | Unexpected server error (generic message; details are not leaked). |

---

## Folder Structure

```text
taskflow/
├── README.md
├── .gitignore
├── package.json                         # Root Playwright dev dependency + E2E scripts
├── package-lock.json
├── playwright.config.js                 # E2E config, Chrome channel, isolated webServer entries
├── e2e/
│   ├── start-server.js                  # Seeds + boots isolated API (port 5060, taskflow_e2e DB)
│   ├── fixtures.js                      # Shared test fixture with console/page error assertions
│   ├── helpers.js                       # Shared API/browser test helpers and selectors
│   ├── auth.spec.js                     # Landing, auth forms, guards, redirects, 404s
│   ├── dashboard.spec.js                # Live dashboard, quick add, seeded stats and links
│   ├── tasks.spec.js                    # CRUD, filters/search/sort, presets, pagination
│   ├── profile.spec.js                  # Name updates, read-only email, password change
│   └── mobile.spec.js                   # Mobile menu/drawer, no overflow, mobile pagination
├── docs/
│   └── screenshots/                     # Real desktop and mobile captures used in this README
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js                   # React + Tailwind plugins, /api dev proxy
│   └── src/
│       ├── main.jsx                     # StrictMode, BrowserRouter, AuthProvider
│       ├── App.jsx                      # Route table, lazy routes + Suspense, layouts, guards, Toaster
│       ├── index.css                    # Tailwind v4 theme tokens and component classes
│       ├── assets/logo.svg
│       ├── components/
│       │   ├── dashboard/               # DashboardCard, StatusPieChart, WeeklyActivityChart
│       │   ├── landing/                 # LandingNavbar, CtaSection, LandingFooter
│       │   ├── layout/                  # Sidebar, Navbar
│       │   ├── routing/                 # ProtectedRoute, PublicOnlyRoute
│       │   ├── tasks/                   # SearchBar, FilterDropdown, Pagination, TaskModal,
│       │   │                            # ConfirmDeleteModal, TaskForm, TaskCard, TaskTable
│       │   └── ui/                      # Logo, LoadingSpinner, EmptyState, PasswordInput,
│       │                                # StatusBadge, PriorityBadge
│       ├── context/AuthContext.jsx      # Session restore, login/register/logout, 401 handling
│       ├── hooks/                       # useAuth, useDebounce, useDocumentTitle, useTasks
│       ├── layouts/                     # MainLayout (sidebar + navbar), AuthLayout
│       ├── pages/                       # Landing, Login, Register, Dashboard, AllTasks,
│       │                                # CreateTask, EditTask, TaskDetails, Profile, NotFound
│       ├── services/                    # api (Axios instance + error helpers),
│       │                                # authService, userService, taskService, dashboardService
│       └── utils/                       # constants (incl. TASK_PAGE_SIZE = 9), formatters,
│                                        # redirect, taskHelpers, validators
└── server/
    ├── .env.example
    ├── package.json
    ├── app.js                           # Express app (exported for tests)
    ├── server.js                        # Entry point: connect DB, start HTTP server, graceful shutdown
    ├── config/                          # env.js (validated config, loads server/.env), db.js
    ├── controllers/                     # auth, task (paginated list), dashboard, user controllers
    ├── middleware/                      # auth (protect), validate (body validation), error handler + 404
    ├── models/                          # User.js, Task.js
    ├── routes/                          # auth, task, dashboard, user routers
    ├── scripts/seed.js                  # Local demo account + 28 sample tasks (CLI + importable)
    ├── tests/api.test.js                # 16 integration tests against a temporary test database
    └── utils/                           # ApiError, asyncHandler, constants, taskQuery (filters +
                                         # pagination), token (JWT + cookie helpers), validators
```

`node_modules/`, `dist/`, `playwright-report/`, and `test-results/` are generated locally and not listed above.

---

## How It Works

### Request flow

```text
Browser (React + Axios, withCredentials)
   │  same-origin /api/* in development
   ▼
Vite dev server proxy  ──►  Express API (/api/auth, /api/tasks, /api/dashboard, /api/users)
                                   │
                                   ├─ cors (CLIENT_URL, credentials) + cookie-parser
                                   ├─ protect middleware → verifies JWT cookie → loads user
                                   ├─ route validation → controller
                                   └─ Mongoose models ──► MongoDB (users, tasks)
```

### Key design decisions

- **Session restore through `/auth/me`.** Because the auth cookie is `httpOnly`, the frontend never tries to read it. `AuthContext` calls `GET /api/auth/me` once on load; private routes show a session spinner until that check finishes.
- **Ownership enforced in the database query.** Every task lookup uses `{ _id, user: req.user._id }`, so a forged ID or body field cannot reach another user's data. Other users' tasks deliberately look like "not found".
- **Centralised validation with field-level errors.** Server validators return `{ field, message }` entries. The client maps them back to the matching inputs, while also validating before submitting for instant feedback.
- **URL as the source of truth for task filters, sort, and page.** `AllTasks` reads search, filters, sort, preset hints, and `page` from `useSearchParams`. Invalid or repeated values are sanitised in the UI, the debounced search only applies once it matches the typed value (preventing stale requests from reverting a newer filter change), and changing the status filter clears `scope` so presets never conflict with an explicit status. `page` is omitted at page 1, resets to 1 whenever search/filters/sort change, and an out-of-range page is replaced with the last valid page using `replace: true` so the Back button is not polluted.
- **Server-side pagination with filter-aware totals.** `GET /api/tasks` validates query parameters, builds the ownership-scoped filter, and runs `Task.find(filter).sort(sort).skip(skip).limit(limit)` in parallel with `Task.countDocuments(filter)`. The response returns both the page of `tasks` and totals/pagination metadata, so the client knows the size of the whole filtered result set without fetching every row. The web client fixes its page size at `TASK_PAGE_SIZE = 9`; the API default is 10 and maximum is 100. `useTasks` guards against stale responses with a request id, and deleting a task updates the current page locally, then silently re-fetches so the next page's items slide in.
- **Explicit logout vs. protected redirects.** `ProtectedRoute` stores the full blocked location (`pathname`, `search`, `hash`) when a signed-out visitor tries to open a private page. It remembers whether the route had already been rendered for a signed-in user: explicit logout (or session expiry) clears the user and sends them to `/login` without a `from` destination, so their next sign-in lands on `/dashboard` rather than reopening the page they just left. Guests deep-linking to a private URL still return there after signing in. `PublicOnlyRoute`, `Login`, and `Register` share `getRedirectTarget()` so query strings survive the round trip.
- **Route-level code splitting.** `App.jsx` wraps each page in `React.lazy(() => import(...))` via a small `createLazyPage` helper with its own `<Suspense>` boundary. Authenticated routes show an in-shell spinner while their page chunk loads; Landing and NotFound show a full-page spinner. Because only the Dashboard imports Recharts, the main application chunk no longer carries the charting library, and every emitted JS chunk stays under the 500 kB advisory.
- **Real-time dashboard with honest failure states.** Quick Add creates the task through the API, closes the modal, and then re-fetches `GET /api/dashboard/stats`. If a refresh fails, existing data stays on screen with a clear alert and retry action instead of silently ignoring the error or showing fake numbers.
- **Date handling.** Due dates are chosen as calendar days in the browser, converted to the end of that local day before sending, and stored as UTC instants. `overdue` / `upcoming` compare against the current instant; `today` and `next7days` use calendar-day boundaries on the server. The displayed date is formatted back in the viewer's locale.
- **Predictable sample data.** `server/scripts/seed.js` exports `seedDemoData()` and `SAMPLE_TASKS` for programmatic use (the Playwright server wrapper calls it) and runs as a CLI when executed directly. It rewrites `createdAt`/`updatedAt` on seeded tasks so the weekly chart and newest-first lists reflect the intended seven-day spread, and it scopes every delete/create to the demo user's `_id`.
- **Dev auto-restart without restart loops.** `server/package.json` uses `node --watch-path=... server.js`, listing only backend source directories/files instead of plain `--watch` (which watched all loaded modules and looped on a OneDrive-synced workspace). Changing a watched file triggers a clean restart; tests and scripts do not.
- **No hardcoded dashboard data.** The stat cards, donut chart, weekly bar chart, recent tasks, and upcoming deadlines all derive from the API response. Empty accounts see empty states rather than placeholder numbers.

---

## Verification

The following checks were run locally against the finished code (Node 24.21.0, npm 11.19.0, MongoDB 9.0.9, Google Chrome on Windows). Only these tested behaviours are claimed.

### Automated checks

| Check | Result |
| --- | --- |
| `npm test` in `server/` | **16 / 16 integration tests pass.** Covers health, registration validation + password hashing + cookie flags + duplicate email, login/session/logout/tampered cookie, `401` on private routes, task validation + defaults + ignored forged `user` field, full CRUD + invalid/missing IDs, cross-user ownership isolation, search/filters/scope/sorting/regex escaping, invalid/unknown/repeated query parameters (including every invalid `page`/`limit` case), pagination pages + custom limit with filters + out-of-range page + empty matches + metadata + stable newest-first ordering across pages, dashboard stats/charts/lists scoping, profile update rules, password change + hash verification + login with the new password, malformed JSON + unknown API routes. |
| `npm run lint` in `server/` | Passes with no findings. |
| `npm run lint` in `client/` | Passes with no findings. |
| `npm run build` in `client/` | Succeeds: **2,947 modules transformed**; CSS 63.79 kB (gzip 10.26 kB); initial app entry `index` 357.11 kB (gzip 117.86 kB); lazy `Dashboard` chunk 453.78 kB (gzip 128.36 kB, isolates Recharts); lazy `AllTasks` 20.81 kB (gzip 6.22 kB), `Landing` 20.52 kB (gzip 5.75 kB), `Profile` 10.78 kB, `TaskDetails` 8.20 kB, `TaskForm` 5.86 kB, and smaller per-route chunks. No chunk exceeds Vite's 500 kB advisory. |
| `npm run test:e2e` in `taskflow/` | **18 / 18 Playwright tests pass** across 5 spec files (about 1.7 minutes headless in installed Chrome). Playwright automatically started the isolated API (port 5060, `taskflow_e2e`) and Vite (port 5174); all tests include unexpected-console-error assertions. |
| `npm run seed` in `server/` | Passes against local `taskflow` DB: `demo@taskflow.local` / `DemoPass123`, 28 tasks, 11 TODO, 8 in progress, 9 completed, 2 overdue, 32% completion, 4 pages at 9 per page. Also verified twice against a temporary database (human-readable and `--json` output) and then the temporary DB was dropped. |
| Dev auto-restart | Verified by spawning `npm run dev` on port 5050 and adding/removing a temporary file under `server/utils/`: Node logged `Change detected ... Restarting 'server.js'` for both changes, and `/api/health` returned `200` after each restart. The probe file was removed. |
| Local dev servers / proxy | Backend `npm run dev` on `http://localhost:5050` and client `npm run dev` on `http://localhost:5173` were run together; `GET /api/health` through the Vite proxy returned `{ "success": true, ... }`. |
| Screenshots / responsive audit | 16 screenshots regenerated in real Chrome from the seeded 28-task demo account at desktop 1440 × 900 and mobile 390 × 844. Every checked page (10 desktop checks, 11 mobile checks) reported **0 px horizontal overflow**. |

### What the browser tests verified

- **Public pages and navigation:** landing hero/sections/CTAs, landing footer and header links, sign-in/register cross-links, 404 pages for guests, signed-in users, and missing/invalid task IDs, plus keyboard/close behaviors.
- **Authentication:** login required-field/email validation, password visibility toggles, wrong-password alert, successful login, logout toast + redirect + protected routes blocked again, public-only routes redirecting signed-in users, registration field validation, duplicate email (case-insensitive) rejection, and redirect preservation of protected URLs and query strings.
- **Dashboard:** zero-data empty states, Quick Add modal (Escape, Cancel, validation, create), live stat updates after adding pending/overdue tasks, upcoming vs. recent lists, chart rendering, Refresh, seeded 28-task stats (11 Todo / 8 In Progress / 9 Completed / 32%), Links to All Tasks and Upcoming (`due=upcoming&sort=dueSoonest` with 17 upcoming tasks).
- **Task list and pagination:** 21-task pagination (9/9/3), summary ranges, Previous/Next disabled at bounds, numbered page buttons with `aria-current`, URL `?page=` updates, reload persistence, browser Back, filter reset to page 1, filtered totals/pagination metadata, out-of-range `?page=99` corrected to the last page, invalid `?page=abc` fallback, deleting the last items on the final page filling from page 2 and stepping back, and search/filter/sort/clear behavior with sidebar presets (`All Tasks`, `My Tasks`, `Completed`, `Upcoming`).
- **Task CRUD and views:** empty list → create form defaults → cancel → validation (required title/date, title length) → create → details page with correct fields → one-click status changes → edit cancel → edit/save → back to list → card edit shortcut → table/card view toggle with `localStorage` persistence across reload → delete modal cancel and confirm from the card/list and details pages.
- **Profile and password:** profile load, read-only/disabled email, name validation, save and propagation to profile heading/sidebar/navbar/dashboard greeting, reload persistence, logout/login persistence; password form empty/weak/same/mismatch validation, show/hide toggle, server rejection of wrong current password, successful change keeping session, old password rejected and new password working after login.
- **Mobile (390 × 844):** landing menu open/aria-expanded/close/anchor scroll/link navigation; authenticated sidebar drawer closed by default with `Open navigation`/`aria-expanded`, opened, closed via Escape, close button, or navigation link, no horizontal overflow on landing/dashboard/tasks/create/profile, and working mobile pagination across pages with the summary updated.
- **Console health:** the shared fixture reported no uncaught exceptions or unexpected browser console errors across all 18 tests. Expected network responses deliberately triggered by negative tests (400/401/404/409) are whitelisted.

> Screenshots and overflow checks were generated with a separate headless-Chrome CDP helper against the local dev servers; the functional regression suite is the committed Playwright suite described above.

---

## Known Notes and Limitations

- **Dev auto-restart platform support:** `npm run dev` relies on Node's `--watch-path`, which is supported on Windows and macOS only (stable in Node 20.13+/22+). On Linux use `npm start` or `node --watch server.js`.
- **Code splitting vs. Dashboard chunk:** the initial app entry is about 357 kB (118 kB gzipped) and the lazy Dashboard chunk is about 454 kB (128 kB gzipped), mostly Recharts. Both are below Vite's 500 kB warning threshold; further shrinking the dashboard would require replacing or more deeply splitting Recharts components.
- **Pagination scope:** the UI uses a fixed page size of 9 and numbered pages. The API supports `limit` up to 100 and page-based offsets, not cursor pagination; very large task collections may eventually benefit from cursor pagination or virtualised lists. The client shows at most 100 tasks per API request.
- **Seed data and demo credentials:** `demo@taskflow.local` / `DemoPass123` is a public local-only account created only when `npm run seed` (or the E2E wrapper) runs. It is not intended for production; change the seeded email/password via env overrides or do not run the seed in deployed environments.
- **E2E environment:** the Playwright suite expects MongoDB on `127.0.0.1:27017`, free ports `5060` and `5174`, and Google Chrome installed unless `E2E_BROWSER_CHANNEL=bundled` is used after `npx playwright install chromium`. It uses and reseeds the separate `taskflow_e2e` database, which accumulates uniquely registered test users between runs; dropping that database is safe at any time.
- **Stateless sessions:** logout clears the cookie, but an already-issued JWT is not tracked in a server-side denylist and remains valid until it expires. Changing a password keeps the current session valid by design (there is no refresh-token rotation or "log out everywhere" feature yet).
- **Login/API startup troubleshooting:** if `/login` shows "Unable to reach the TaskFlow API", the frontend could not reach the backend. Start the API with `npm run dev` or `npm start` inside `server/`, and make sure `PORT` in `server/.env` matches `VITE_API_PROXY_TARGET` in `client/.env` (or `VITE_API_URL` in a built client). `npm start` in `server/` must remain `node server.js`; changing it to target a nested `server/` folder causes an `ENOENT` startup failure.
- **No rate limiting or security headers middleware yet:** login and registration are validated but not rate-limited, and `helmet` is not installed. These are recommended before a public deployment.
- **Production cookies require HTTPS:** with `NODE_ENV=production`, cookies are sent with `SameSite=None; Secure`, so both the client and API must be served over HTTPS and `CLIENT_URL` must be set to the frontend origin.
- **Password rules:** 8–72 characters with at least one letter and one number. No password reset, email verification, or multi-factor authentication is implemented.
- **Image/link assets:** screenshots in `docs/screenshots/` are captured from the local demo account on 2026-12-21; dates inside them will look older later, while new seed runs always generate relative dates.

---

## Future Improvements

- **CI and component tests:** run server tests, both linters, the production build, and the Playwright suite on every push, and add Vitest + React Testing Library unit/component tests for hooks, validators, and UI states. Add Firefox/WebKit Playwright projects if broader browser coverage is needed.
- **Pagination at scale:** user-selectable page size, cursor-based pagination, database indexes for common filter/sort combinations, and server-side full-text search for very large task collections.
- **Security hardening:** add login/registration rate limiting, `helmet`, CSRF protection appropriate for the chosen deployment topology, refresh-token rotation with server-side session revocation, "log out of all devices", and stronger password strength feedback.
- **Account management:** email verification, password reset via emailed one-time link, ability to change email with verification, account deletion, and data export.
- **Richer task workflows:** recurring tasks, subtasks and checklists, reminders and notifications (email or browser push), tags, task attachments, Kanban board and calendar views, bulk actions, drag-and-drop prioritization, and natural-language due dates.
- **Collaboration:** shared workspaces and lists, assignees, comments and mentions, activity history, and real-time updates via WebSockets.
- **Dashboard depth:** date-range comparisons, completion trends over time, category breakdowns, productivity streaks, and CSV export.
- **UX and accessibility:** dark mode, internationalisation and locale-aware date parsing, keyboard shortcuts, optimistic UI updates, and offline support with background sync.
- **Backend maturity:** OpenAPI/Swagger documentation, structured request logging, health/readiness probes, configurable task limits per user, and a cross-platform dev watcher (or nodemon-style tool) for Linux contributors.
- **Deployment:** Compose setup for local full-stack development; CI/CD pipeline; error monitoring and uptime alerts; automated database backups and restore drills.

---

<p align="center">Built with care for focused work. TaskFlow © 2026.</p>
