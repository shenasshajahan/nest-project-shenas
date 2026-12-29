# Antigravity Project Guide

## Project objective
Build and maintain **Appointly**, a full-stack appointment booking system using JavaScript only.

## Required technology
- Frontend: React with Vite.
- Backend: Node.js with Express.
- Database: MongoDB with Mongoose.
- Backend module system: **CommonJS** (`require` and `module.exports`).
- Frontend module system: ES modules as required by Vite.
- Use JavaScript files only. Do not introduce TypeScript, TSX, Python, or another programming language.
- Keep styling in JavaScript (inline React styles); do not add a CSS framework or stylesheet unless the project owner explicitly requests it.

## Existing architecture
- `client/src/App.js`: React booking form, appointment list, filters, cancellation and API calls.
- `client/src/main.js`: React entry point.
- `server/server.js`: Express API, Mongoose schema, validation and routes.
- `server/.env.example`: environment variable template.
- The frontend calls the backend through `VITE_API_URL`, defaulting to `http://localhost:5000/api`.

## Functional requirements
1. A visitor can submit an appointment with name, email, phone, service, date and time.
2. Notes are optional.
3. Visitors can view appointments and filter by All, Booked or Cancelled.
4. A booked appointment can be cancelled.
5. The backend validates required fields, email format and future date/time.
6. The database must prevent two active bookings for the same date and time.
7. API errors must be returned as useful JSON messages and displayed in the UI.

## Engineering rules
- Preserve CommonJS in all backend JavaScript files.
- Do not migrate the project to TypeScript.
- Keep secrets in environment variables; never commit `.env`.
- Validate all user input on the server, even when the browser also validates it.
- Use async/await and handle rejected database/API operations.
- Do not trust client-side availability checks as the final authority; MongoDB's unique index is the final duplicate-booking guard.
- Keep API response shapes consistent and avoid exposing stack traces to clients.
- When changing API routes, update `README.md` and the frontend calls together.
- Prefer small, readable functions and meaningful names.
- Do not add authentication, payment processing, email/SMS notifications, or external calendar integration unless explicitly requested.

## Development commands
- Install root helper: `npm install`
- Install app dependencies: `npm run install:all`
- Run frontend and backend: `npm run dev`
- Run backend only: `npm start`
- Frontend URL: `http://localhost:5173`
- Backend URL: `http://localhost:5000`

## Before considering a change complete
- Check that the frontend builds.
- Check that the backend starts and connects to MongoDB.
- Test successful appointment creation.
- Test missing/invalid fields.
- Test a duplicate date/time booking.
- Test cancellation and appointment filtering.
- Update the README when setup or behavior changes.
