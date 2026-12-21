# TaskFlow

**A calm, focused task management app built with the MERN stack.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?logo=mongodb&logoColor=white)
![Node](https://img.shields.io/badge/Node-%E2%89%A5%2020.13-339933?logo=nodedotjs&logoColor=white)
![Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33)

TaskFlow helps you capture tasks, plan due dates and track your progress. Each user sees only their own tasks, and every number and chart comes from data stored in MongoDB.

<img width="1920" height="3650" alt="image" src="https://github.com/user-attachments/assets/cdb799e2-09f4-49a7-853d-3efafb975eba" />


## Features

- **Secure accounts:** JWT in an `httpOnly` cookie, bcrypt password hashing and protected routes
- **Task management:** create, view, edit and delete tasks with category, priority, status and due date
- **Find things fast:** search, filters, sorting and pagination, all synced to the URL
- **Two views:** switch between cards and a table
- **Live dashboard:** stat cards, weekly activity, status breakdown and upcoming deadlines
- **Profile:** update your name and change your password
- **Responsive and accessible:** mobile drawer, keyboard support and focus-trapped dialogs


## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Recharts |
| Backend | Node.js, Express 5, Mongoose 9, JSON Web Tokens, bcryptjs |
| Database | MongoDB (local or Atlas) |
| Testing and linting | Node test runner, Playwright, oxlint |

## Getting Started

### Prerequisites

- Node.js 20.13 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Install

Clone the repository, then run these from the project root:

```bash
npm install                # Playwright (E2E tests)
npm --prefix server install
npm --prefix client install
```

### 2. Configure

Copy `server/.env.example` to `server/.env` and set at least:

```env
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_random_string_of_32_or_more_characters
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The client works without a `.env` file. If port `5000` is busy, set `PORT` in `server/.env` and point `VITE_API_PROXY_TARGET` in `client/.env` to the same port.

### 3. Add demo data (optional)

```bash
npm --prefix server run seed
```

This creates a demo account with 28 sample tasks:

- Email: `demo@taskflow.local`
- Password: `DemoPass123`

> These credentials are public and meant for local development only. Don't seed a deployed database. Running the script again replaces the demo account's tasks.

### 4. Run

Use two terminals:

```bash
npm --prefix server run dev    # API at http://localhost:5000
```

```bash
npm --prefix client run dev    # App at http://localhost:5173
```

> On Linux, `npm run dev` for the server may fail because it uses Node's `--watch-path`. Use `npm --prefix server start` instead.

## Testing

| Command (from the project root) | What it does |
| --- | --- |
| `npm --prefix server test` | API integration tests on a temporary `taskflow_test` database |
| `npm run test:e2e` | Playwright browser tests |
| `npm run test:e2e:headed` | Browser tests with a visible window |
| `npm run test:e2e:report` | Open the last HTML report |
| `npm --prefix server run lint` | Lint the API |
| `npm --prefix client run lint` | Lint the client |

The browser tests need local MongoDB and free ports `5060` and `5174`. They start their own servers and use a separate `taskflow_e2e` database.

They use your installed Google Chrome by default. To use Playwright's Chromium instead:

```bash
npx playwright install chromium
E2E_BROWSER_CHANNEL=bundled npm run test:e2e
# PowerShell: $env:E2E_BROWSER_CHANNEL="bundled"; npm run test:e2e
```

## API Overview

All task, dashboard and user routes require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/auth/me` | Current user |
| `GET`, `POST` | `/api/tasks` | List or create tasks |
| `GET`, `PUT`, `DELETE` | `/api/tasks/:id` | Read, update or delete a task |
| `GET` | `/api/dashboard/stats` | Dashboard statistics |
| `GET`, `PUT` | `/api/users/profile` | Read or update the profile |
| `PUT` | `/api/users/change-password` | Change the password |
| `GET` | `/api/health` | Health check |

`GET /api/tasks` accepts `search`, `status`, `priority`, `category`, `due`, `scope`, `sort`, `page` and `limit`.

## Project Structure

```text
taskflow/
├── client/              # React + Vite front end
├── server/              # Express + MongoDB API
├── e2e/                 # Playwright tests
├── docs/screenshots/    # README images
├── playwright.config.js
└── package.json         # E2E scripts
```

## Production Notes

- Set `NODE_ENV=production`, serve both client and API over HTTPS, and set `CLIENT_URL` to the front-end address.
- Add rate limiting and security headers (for example `helmet`) before a public launch.
- Password reset and email verification are not implemented yet.
