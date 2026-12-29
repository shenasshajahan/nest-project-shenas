# Appointly — Appointment Booking System

A JavaScript-only full-stack appointment booking application built with React, Node.js, Express and MongoDB.

## Features
- Create appointments with contact details, service, date, time and notes.
- View all appointments and filter by booking status.
- Prevent duplicate bookings for the same date and time using a MongoDB unique index.
- Cancel an appointment.
- Server-side required-field, email and future-date validation.
- Responsive layout with inline JavaScript styles; no CSS or TypeScript files.

## Requirements
- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- npm

## Run locally
1. Open a terminal in the project root.
2. Install the root helper package:
   ```bash
   npm install
   ```
3. Install the backend and frontend dependencies:
   ```bash
   npm run install:all
   ```
4. Create `server/.env` by copying `server/.env.example`. Set `MONGODB_URI` to your MongoDB connection string.
5. Start both applications:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

You can also start only the API with `npm start` from the root, and the frontend with `npm run dev` inside `client`.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/appointments` | List appointments; optional `date` and `status` query filters |
| POST | `/api/appointments` | Create an appointment |
| PATCH | `/api/appointments/:id/cancel` | Cancel an appointment |
| DELETE | `/api/appointments/:id` | Permanently delete an appointment |

### Example POST body
```json
{
  "name": "Asha",
  "email": "asha@example.com",
  "phone": "9876543210",
  "service": "General consultation",
  "date": "2027-01-10",
  "time": "10:00",
  "notes": "First visit"
}
```

## Project structure
```text
appointment-booking-system/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.js
│       └── App.js
├── server/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── ANTIGRAVITY.md
├── package.json
└── README.md
```

## Important production notes
This is a learning/demo application. Before public deployment, add authentication and role-based access, rate limiting, stricter phone/date validation, timezone-aware scheduling, pagination, audit logging, automated tests, HTTPS, and secure secrets management. The current unique index treats a time slot as globally unique across services; adapt the index if you later add multiple staff members or rooms.
