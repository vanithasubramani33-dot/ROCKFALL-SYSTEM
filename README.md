# Rockfall Sentinel
### AI-Based Rockfall Prediction and Alert System for Open-Pit Mines

A full-stack MERN application that continuously analyzes geotechnical sensor data
(rock displacement, ground vibration, rainfall, slope angle, temperature) to predict
rockfall risk in open-pit mines, automatically raises alerts on High/Critical risk
events, and gives safety teams a real-time monitoring dashboard, historical trend
analysis, and downloadable PDF reports.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Chart.js, jsPDF |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens), bcrypt password hashing |
| AI/ML | Explainable rule-based multi-factor risk scoring engine (see §4) |
| Security | Helmet, CORS, express-rate-limit, express-validator, RBAC |

## 2. Project Structure

```
rockfall-system/
├── client/                      # React frontend
│   ├── src/
│   │   ├── api/axiosInstance.js     # Axios instance + JWT interceptor
│   │   ├── components/              # Reusable UI components
│   │   ├── context/                 # AuthContext, ThemeContext
│   │   ├── pages/                   # Route-level pages (Dashboard, Sensors, etc.)
│   │   ├── utils/pdfGenerator.js    # Client-side PDF report builder
│   │   ├── App.jsx                  # Route definitions
│   │   └── main.jsx                 # App entry point
│   └── package.json
│
├── server/                      # Express backend
│   ├── config/db.js                 # MongoDB connection
│   ├── controllers/                 # Route handler logic (7 modules)
│   ├── models/                      # Mongoose schemas (7 collections)
│   ├── routes/                      # Express routers (7 modules)
│   ├── middleware/                  # auth, error handling, validation
│   ├── services/                    # predictionService, alertService, emailService
│   ├── utils/                       # generateToken, asyncHandler, logger
│   ├── seed/sampleData.js           # Database seed script
│   ├── app.js                       # Server entry point
│   └── package.json
│
├── sample-dataset/
│   └── rockfall_sample_dataset.csv  # 720-row synthetic sensor + prediction dataset
│
├── README.md
└── INSTALLATION.md
```

## 3. Core Features

**Authentication & Security** — JWT-based login/registration, bcrypt password hashing,
role-based access control (`admin` / `user`), centralized error handling, input
validation on every write endpoint, and basic rate limiting.

**Sensor Monitoring** — Register sensors per mine zone, submit new readings (simulating
IoT ingestion), and view live status cards with the five core parameters.

**AI Risk Prediction** — Run the prediction engine against any sensor's data and get
back a risk score (0-100), a categorical risk level, a confidence percentage, and a
per-factor contribution breakdown for explainability.

**Alerts** — Predictions with High or Critical risk automatically generate an alert,
optionally trigger an email notification (Nodemailer), and flow through an
active → acknowledged → resolved lifecycle.

**Historical Data & Charts** — Per-sensor time-series charts (Chart.js) for all five
monitored parameters, plus a 7-day network-wide trend on the dashboard.

**Reports** — Generate a date-ranged safety summary and download it as a formatted PDF
(jsPDF + autotable), with a history of previously generated reports.

**Admin Control Panel** — Manage user roles and account activation status.

**UI** — Dark/light theme toggle, fully responsive layout, and a distinctive visual
language: risk is shown as a vertical "core sample" strip (a nod to the geological
core samples mining engineers actually examine) instead of a generic colored badge.

## 4. The AI/ML Prediction Module

`server/services/predictionService.js` implements an **explainable, rule-based
multi-factor risk-scoring model**, deliberately chosen over an opaque black box so
every prediction can show its reasoning in the UI.

**How it works:**
1. Each of the 5 sensor inputs is normalized to a 0–1 "danger score" using
   geotechnically-informed safe/warning/danger thresholds (e.g. rock displacement:
   safe ≤5mm, warning 15mm, danger ≥30mm).
2. Each normalized score is multiplied by a domain-informed weight — displacement
   (32%) and vibration (26%) matter most; temperature (6%) least.
3. Weighted scores sum into a single composite **risk score (0–100)**.
4. The score maps to a **risk level**: Low (<25), Medium (<50), High (<75), Critical (≥75).
5. **Confidence** is derived from how far the score sits from the nearest
   Low/Medium/High/Critical decision boundary — readings deep inside a band report
   high confidence (~98%); readings right at a threshold report lower confidence (~60%).

This design is intentionally **model-agnostic at the API boundary**: the function
signature (`runPrediction(inputs) → { riskScore, riskLevel, confidence,
contributingFactors }`) would not need to change if this were swapped for a trained
ML model (Random Forest / XGBoost / LSTM) — only the function body would. The
`sample-dataset/rockfall_sample_dataset.csv` file is provided as a ready-made starting
point for that kind of supervised training exercise.

## 5. Database Collections

| Collection | Purpose |
|---|---|
| `users` | Accounts, hashed passwords, roles |
| `sensors` | Sensor devices, location, latest reading snapshot |
| `monitoringdatas` | Full historical time-series of every reading |
| `predictions` | Every AI prediction run, with inputs and explainability data |
| `alerts` | Alerts generated from High/Critical predictions, with lifecycle status |
| `reports` | Metadata for generated PDF safety reports |
| `systemlogs` | Audit trail of logins, predictions, alerts, and admin actions |

## 6. REST API Reference

All endpoints are prefixed with `/api`. Routes marked 🔒 require a valid JWT
(`Authorization: Bearer <token>`); 🔒👑 additionally requires the `admin` role.

**Auth** (`/auth`)
`POST /register` · `POST /login` · `GET /me` 🔒 · `PUT /me` 🔒 · `PUT /change-password` 🔒

**Sensors** (`/sensors`) — all 🔒
`GET /` · `GET /:id` · `GET /history/:sensorId` · `POST /` 👑 · `PUT /:id` 👑 ·
`DELETE /:id` 👑 · `POST /:id/reading`

**Predictions** (`/predictions`) — all 🔒
`POST /run` · `GET /` · `GET /latest` · `GET /:id`

**Alerts** (`/alerts`) — all 🔒
`GET /` · `GET /active/count` · `PUT /:id/acknowledge` · `PUT /:id/resolve` 👑

**Reports** (`/reports`) — all 🔒
`POST /generate` · `GET /` · `GET /:id` · `DELETE /:id` 👑

**Users** (`/users`) — all 🔒👑
`GET /` · `GET /:id` · `PUT /:id/role` · `PUT /:id/status` · `DELETE /:id`

**Dashboard** (`/dashboard`) — all 🔒
`GET /stats` · `GET /trend?days=7`

## 7. Default Demo Credentials (after running the seed script)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@rockfall.com` | `Admin@123` |
| User | `ravi.shankar@rockfall.com` | `User@123` |
| User | `priya.menon@rockfall.com` | `User@123` |

See **INSTALLATION.md** for full setup instructions.