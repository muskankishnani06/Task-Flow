# TaskFlow Production Deployment: Firebase Hosting + Render + MongoDB Atlas

TaskFlow keeps its existing custom authentication (bcrypt password hashes + JWT in an `httpOnly` cookie). Firebase Authentication, Cloud Functions, and Firebase SDK setup are **not** required.

This guide prepares the repository for production. The frontend hosting site for this project already exists (`https://task-flow-94b62.web.app`), but it is only useful after an API is deployed and the frontend is rebuilt with that API URL. The Render API and production Atlas database must be created from your own accounts.

---

## 1. Architecture

| Layer | Service | Notes |
| --- | --- | --- |
| React/Vite static frontend | **Firebase Hosting** | Serves `client/dist` with SPA fallback. Firebase project `task-flow-94b62` serves `https://task-flow-94b62.web.app`. |
| Express REST API | **Render Web Service** | Runs `server/` with `npm start` and exposes `GET /api/health`. |
| MongoDB | **MongoDB Atlas** | Local `127.0.0.1` MongoDB is not reachable from Render. |
| Auth | Existing JWT cookie auth | In production the cookie is `HttpOnly; Secure; SameSite=None`, which is required for the cross-site Firebase-to-Render request. |

### Why the deployed site currently shows "Registration response does not contain a user."

Firebase Hosting is a static host. When the deployed frontend posts to `/api/auth/register` on its own origin and no API is connected, the SPA fallback returns `index.html` with HTTP `200`. The browser receives HTML instead of `{ success, message, data: { user } }`, so `response.data.user` is missing and the frontend raises that error. Rendering a web page is not an API. Deploying the API, setting `VITE_API_URL` to the Render URL, rebuilding, and redeploying fixes it.

---

## 2. Files Prepared in This Repo

| File | Purpose |
| --- | --- |
| `render.yaml` | Render Blueprint for the API: branch `main`, root directory `server`, build `npm install`, start `npm start`, health check `/api/health`, non-secret env vars, `MONGO_URI` entered in the dashboard, generated `JWT_SECRET`. |
| `firebase.json` | Serves `client/dist`, adds cache headers for `index.html` and hashed assets, and rewrites app routes to `/index.html`. |
| `.firebaserc` / `.firebaserc.example` | Links this folder to Firebase project `task-flow-94b62` (example uses a placeholder). |
| `client/.env.production.example` | Template for the production `VITE_API_URL` (your Render API URL plus `/api`). |
| `server/.env.example` | Template for local backend environment variables. |
| `server/Dockerfile`, `server/.dockerignore`, `server/cloudrun.env.example.yaml` | Optional container/Cloud Run alternative, not used by the Render setup below. |

> Do **not** run `firebase init hosting` in `taskflow/`; it can overwrite `firebase.json`.

---

## 3. MongoDB Atlas Setup

1. In [MongoDB Atlas](https://cloud.mongodb.com/), create a cluster (the free tier is enough to start), or reuse the cluster already configured in `server/.env`.
2. Create a database user with `readWrite` on the production database (least privilege). Do not reuse your Atlas login account.
3. Under **Network Access**, allow Render to connect. Render's outbound IPs can change, so the simplest starting point is `0.0.0.0/0` together with a strong database password and TLS (`mongodb+srv://`). For tighter rules, use Render's static outbound IPs (paid feature) or a private network and allow only those addresses.
4. Copy the Atlas connection string from **Database -> Cluster -> Connect -> Drivers -> Node.js**, URL-encode special characters in the password, and choose a database name. For example:
   ```text
   mongodb+srv://<user>:<password>@<cluster-host>.mongodb.net/taskflow?retryWrites=true&w=majority
   ```
   An Atlas URI with no database name before `?` uses MongoDB's default `test` database. That is easy to miss; the production URI should normally name the database explicitly (for example `/taskflow`). The existing local `server/.env` URI has no database name and therefore currently uses the `test` database.
5. Never commit the Atlas URI. Store it only in `server/.env` locally and in Render's environment settings.

---

## 4. Deploy the Backend on Render

### Why Render says `npm error Missing script: "start"`

The repository root has its own `package.json`, but it only contains Playwright test scripts (`test:e2e`, etc.) and **no `start` script**. The API's `package.json` with `"start": "node server.js"` lives in `server/`. That error means Render is running `npm start` at the repository root instead of inside `server/` — almost always because the service's **Root Directory** is blank or `.`.

If your service was created manually (or before `render.yaml` existed), it will not pick up `render.yaml` automatically. Fix it in the Render dashboard under **Settings -> Build & Deploy** using the settings in the table below, save, then use **Manual Deploy -> Clear build cache & deploy**. Alternatively, create a new Blueprint service from `render.yaml` as in Option A.

| Setting | Required value |
| --- | --- |
| Branch | `main` |
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

### Option A: Blueprint (recommended for a new service)

1. Commit and push this repository to GitHub (`https://github.com/muskankishnani06/Task-Flow.git`). Render deploys from GitHub, so local uncommitted changes are not visible to Render.
2. In the [Render Dashboard](https://dashboard.render.com/), choose **New + -> Blueprint** and connect the TaskFlow repository.
3. Render reads `render.yaml` (branch `main`, `rootDir: server`, build `npm install`, start `npm start`, health check `/api/health`). It prompts for `MONGO_URI`; paste the full Atlas connection string (including the database name and query string).
4. Create the service. Render generates `JWT_SECRET`, sets `NODE_ENV=production`, and assigns a URL such as `https://taskflow-api.onrender.com` (the exact URL is shown in the service dashboard; `taskflow-api` may receive a suffix if the name is taken).
5. Open **Environment** on the service and confirm these values:
   - `NODE_ENV=production` (required for `Secure; SameSite=None` auth cookies)
   - `CLIENT_URL=https://task-flow-94b62.web.app,https://task-flow-94b62.firebaseapp.com` (add any custom domain too)
   - `MONGO_URI=<your Atlas URI>`
   - `JWT_SECRET=<generated by Render, at least 32 characters>`
   - `COOKIE_NAME=token`, `JWT_EXPIRES_IN=7d`, `COOKIE_MAX_AGE_DAYS=7`, `BCRYPT_SALT_ROUNDS=12`
   - Do not set `PORT`; Render supplies it.
6. Wait for the deploy to finish, then check the health endpoint and logs:
   ```powershell
   $apiUrl = "https://YOUR_RENDER_SERVICE.onrender.com"
   Invoke-RestMethod "$apiUrl/api/health"
   ```
   Expected: `success = True` and `environment = production`. The Render logs should also show `MongoDB connected: <host>/<database>` and `TaskFlow API running at http://localhost:<port>`.

### Option B: Manual Web Service (or fixing an existing service)

If you prefer not to use the Blueprint, or need to fix the service that is already failing: open the service in Render, go to **Settings -> Build & Deploy**, and set:

| Setting | Value |
| --- | --- |
| Branch | `main` |
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Save the settings and run **Manual Deploy -> Clear build cache & deploy**. The build logs should show npm installing dependencies from `server/package.json` and the start log should include `TaskFlow API running at http://localhost:<PORT>`.

Add the same environment variables listed in Option A (generate a `JWT_SECRET` locally with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and paste it into Render).

> Render's free instance spins down after inactivity, so the first request after a while can take roughly a minute. If the frontend reports that it cannot reach the API, check the Render service status first.

---

## 5. Configure and Deploy the Frontend on Firebase Hosting

The production bundle must use the Render API origin, including `/api`. Vite bakes `VITE_API_URL` into the built JavaScript at build time, so changing it requires a rebuild and redeploy.

1. Create `client/.env.production` with your real Render API URL (this URL is public, not a secret):
   ```powershell
   Set-Location client
   $renderApiUrl = "https://YOUR_RENDER_SERVICE.onrender.com/api"
   "VITE_API_URL=$renderApiUrl" | Set-Content .env.production -Encoding ascii
   ```
   Replace `YOUR_RENDER_SERVICE` with the real service hostname from step 4, and keep the `/api` suffix. Use the full URL from Render, not a relative `/api`.
2. Build and deploy Hosting:
   ```powershell
   npm run build
   Set-Location ..
   firebase deploy --only hosting --project task-flow-94b62
   ```
   `firebase login` is required on a new machine. The Firebase CLI is already logged in on this workstation.
3. Open `https://task-flow-94b62.web.app` and verify the checklist below.

If you use a custom domain, add it in **Firebase Console -> Build -> Hosting -> Add custom domain**, then append `https://your-domain.example` to `CLIENT_URL` in Render and let the API redeploy.

---

## 6. Production Verification Checklist

1. `GET https://task-flow-94b62.web.app/` loads the TaskFlow landing page.
2. `GET https://YOUR_RENDER_SERVICE.onrender.com/api/health` returns JSON with `success: true` and `environment: "production"`.
3. Open `/register`, create a fresh account, and confirm you are taken to `/dashboard`.
4. On `POST /api/auth/register` and `POST /api/auth/login` in browser DevTools -> Network:
   - status `201`/`200` and JSON body `{ "success": true, "data": { "user": ... } }`;
   - `Set-Cookie` includes `HttpOnly`, `Secure`, `SameSite=None`;
   - there is no CORS error (if there is, `CLIENT_URL` on Render does not match the Hosting origin).
5. Refresh `/dashboard`; the session must be restored (`GET /api/auth/me` returns `200`).
6. Log out, confirm `/dashboard` redirects to `/login`, then log in again.
7. Register a second user, create a task in each account, and confirm each user sees only their own tasks.
8. In the Render logs, confirm `MongoDB connected` and no errors. In Atlas, confirm the new documents exist in the database named in `MONGO_URI`.

### Troubleshooting

- **Render logs show `npm error Missing script: "start"`** The service is running npm in the repository root. Set **Root Directory** to `server` (and Branch `main`, Build `npm install`, Start `npm start`) in the Render dashboard, then redeploy. The root `package.json` intentionally has no `start` script.
- **Render logs show `Missing required environment variable: MONGO_URI` or `JWT_SECRET`** Add both under the Render service's **Environment** tab; they are not stored in `render.yaml`.
- **"The TaskFlow API is not reachable at the configured URL. The server returned a web page instead of API data."** The frontend is still calling `/api` on Firebase Hosting, or `VITE_API_URL` points at a host that returns HTML. Set `VITE_API_URL` to the Render URL ending in `/api`, rebuild, and redeploy Hosting.
- **"Unable to reach the TaskFlow API..."** The Render service is down, sleeping, or the URL in `VITE_API_URL` is wrong. Open `/api/health` on the Render URL directly.
- **Login works but refresh logs the user out** Usually the cookie was not stored: confirm `NODE_ENV=production` on Render, the site is HTTPS, and the response has `SameSite=None; Secure`.
- **CORS error in the browser** Add the exact frontend origin (no trailing slash) to Render's `CLIENT_URL`, comma-separated if there are several.
- **Backend fails to start with a MongoDB error** Confirm the Atlas user password is URL-encoded, the user has access to the database, and Render's outbound IP is allowed under Atlas Network Access.

---

## 7. Security and Operational Notes

- Never commit `.env`, `.env.production`, `MONGO_URI`, or `JWT_SECRET`. Only `VITE_API_URL` belongs in the frontend build, and it is public.
- Use a unique production `JWT_SECRET`; rotating it signs out all users.
- Do not run `npm run seed` against production; the demo credentials are public in this README.
- TaskFlow does not yet rate-limit login/registration or set `helmet` security headers. Add rate limiting (for example via `express-rate-limit` or at a proxy) before wide public exposure.
- Logout clears the cookie, but issued JWTs remain valid until expiry; there is no server-side token revocation list yet.
- Redeploy order: deploy the API first, then rebuild and deploy the frontend.
