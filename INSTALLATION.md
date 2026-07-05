# Installation Guide

This guide walks through running **Rockfall Sentinel** locally for development or
academic demonstration purposes.

## Prerequisites

- **Node.js** v18 or later ([nodejs.org](https://nodejs.org))
- **MongoDB** — either:
  - A local installation ([Community Server](https://www.mongodb.com/try/download/community)), or
  - A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (recommended if you don't want to install MongoDB locally)
- **npm** (bundled with Node.js)

## 1. Extract the project

Unzip the project archive. You should see two top-level folders: `client/` and `server/`.

## 2. Backend setup

```bash
cd server
npm install
```

Create your environment file from the example:

```bash
cp .env.example .env
```

Open `.env` and configure:

- `MONGO_URI` — your MongoDB connection string.
  - Local: `mongodb://localhost:27017/rockfall_prediction_db`
  - Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/rockfall_prediction_db`
- `JWT_SECRET` — replace with any long random string.
- `EMAIL_ENABLED` — set to `true` only if you want real email alerts (requires
  `EMAIL_USER`, `EMAIL_PASS` — a Gmail "App Password" works well — and
  `ALERT_RECEIVER_EMAIL`). Leave `false` for a normal demo; alerts will still be
  created and shown in the dashboard, just not emailed.

**Seed the database** with the sample dataset (sensors, users, 14 days of historical
readings, and AI-generated predictions/alerts):

```bash
npm run seed
```

You should see output ending in a list of demo credentials (also documented in the
main README).

**Start the API server:**

```bash
npm run dev      # with auto-reload (nodemon)
# or
npm start        # plain node
```

The API will be running at `http://localhost:5000`. Verify it's alive:

```bash
curl http://localhost:5000/api/health
```

## 3. Frontend setup

In a new terminal:

```bash
cd client
npm install
cp .env.example .env
```

The default `VITE_API_URL=http://localhost:5000/api` in `.env` matches the backend's
default port — change it only if you changed `PORT` in the server's `.env`.

**Start the frontend dev server:**

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. Log in with one of the seeded demo
accounts, or register a new account (the very first registered user on a fresh,
un-seeded database automatically becomes an admin).

## 4. Building for production

```bash
cd client
npm run build      # outputs static files to client/dist
```

Serve `client/dist` with any static host (Nginx, Vercel, Netlify, or Express's
`express.static`), and deploy the `server/` folder to any Node host (Render, Railway,
a VPS, etc.) with the same environment variables configured. Remember to update
`CLIENT_URL` in the server's `.env` to your deployed frontend URL (for CORS), and
`VITE_API_URL` in the client's `.env` to your deployed backend URL.

## 5. Troubleshooting

**"MongoDB Connection Error" on server start** — double-check `MONGO_URI`. For Atlas,
make sure your current IP address is allow-listed under Network Access in the Atlas
dashboard.

**Login works but the dashboard shows no data** — you likely haven't run `npm run
seed` yet, or you registered a brand-new account with no sensors yet. Run the seed
script, or use the Sensor Monitoring page to register sensors and submit readings
manually as an admin.

**CORS errors in the browser console** — confirm `CLIENT_URL` in the server's `.env`
exactly matches the URL the frontend is actually served from (including port).

**Emails aren't being sent for Critical alerts** — this is expected unless
`EMAIL_ENABLED=true` and valid SMTP credentials are set; alerts are still recorded
and shown in the UI regardless.