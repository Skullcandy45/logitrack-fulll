# LogiTrack — Full Stack Shipment Tracking Dashboard

React + Redux Toolkit frontend · Node/Express + MongoDB backend · JWT auth

---

## Structure

```
logitrack/
├── frontend/   React + Vite + Redux Toolkit + Tailwind CSS
└── backend/    Node.js + Express + MongoDB + JWT
```

---

## Quick Start

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm run dev
# API runs on http://localhost:5000
```

### 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

### 3. Seed the database (dev only)

Once the backend is running, hit this once to populate 20 Indian shipments and create an admin account:

```bash
curl -X POST http://localhost:5000/api/seed
```

Or open Postman → POST → `http://localhost:5000/api/seed`

**Demo login after seeding:**
- Email: `admin@logitrack.dev`
- Password: `admin123`

---

## Environment Variables (backend/.env)

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing JWTs (min 32 chars) |
| `JWT_EXPIRES_IN` | Token expiry e.g. `7d` |
| `CLIENT_URL` | Frontend URL for CORS (default http://localhost:5173) |
| `NODE_ENV` | `development` or `production` |

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register staff account |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current user |

### Shipments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/shipments` | Yes | List all (filterable) |
| POST | `/api/shipments` | Yes | Create shipment |
| GET | `/api/shipments/:id` | Yes | Get by ID |
| PUT | `/api/shipments/:id` | Yes | Update fields (not status) |
| DELETE | `/api/shipments/:id` | Yes | Delete |
| PATCH | `/api/shipments/:id/status` | Yes | Update status + timeline |

### Reports
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/reports/dashboard-stats` | Yes | Stat card counts |
| GET | `/api/reports/status-breakdown` | Yes | Per-status counts |
| GET | `/api/reports/by-date-range?from=&to=` | Yes | Shipments in date range |

### Dev only
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/seed` | No | Seed 20 shipments + admin user |

---

## Tech Stack

**Frontend**
- React 18 + Vite
- Redux Toolkit (createAsyncThunk for all API calls)
- React Router v6 with PrivateRoute
- Tailwind CSS
- Lucide React icons

**Backend**
- Node.js (ES Modules)
- Express
- Mongoose + MongoDB Atlas
- bcryptjs + jsonwebtoken
- No axios — native fetch on frontend
