const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

const app = express();
app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins }));
app.use(express.json());

const VALID_STATUSES = ["Booked", "Cancelled"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}$/;

const appointmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true },
  service: { type: String, required: true, trim: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  notes: { type: String, default: "", trim: true },
  status: { type: String, enum: VALID_STATUSES, default: "Booked" }
}, { timestamps: true });

appointmentSchema.index({ date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: "Booked" } });

const Appointment = mongoose.model("Appointment", appointmentSchema);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateAppointmentInput(body) {
  const { name, email, phone, service, date, time, notes } = body || {};

  if (![name, email, phone, service, date, time].every(isNonEmptyString)) {
    return { error: "Please complete all required fields." };
  }

  const trimmedEmail = email.trim();
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return { error: "Enter a valid email address." };
  }

  const trimmedDate = date.trim();
  const trimmedTime = time.trim();
  if (!DATE_PATTERN.test(trimmedDate) || !TIME_PATTERN.test(trimmedTime)) {
    return { error: "Enter a valid appointment date (YYYY-MM-DD) and time (HH:mm)." };
  }

  const requested = new Date(`${trimmedDate}T${trimmedTime}:00`);
  if (Number.isNaN(requested.getTime()) || requested <= new Date()) {
    return { error: "Choose a future appointment date and time." };
  }

  return {
    data: {
      name: name.trim(),
      email: trimmedEmail,
      phone: phone.trim(),
      service: service.trim(),
      date: trimmedDate,
      time: trimmedTime,
      notes: typeof notes === "string" ? notes.trim() : ""
    }
  };
}

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/appointments", async (req, res) => {
  try {
    const filter = {};
    if (req.query.date) {
      if (typeof req.query.date !== "string" || !DATE_PATTERN.test(req.query.date)) {
        return res.status(400).json({ message: "Invalid date filter." });
      }
      filter.date = req.query.date;
    }
    if (req.query.status) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        return res.status(400).json({ message: "Invalid status filter." });
      }
      filter.status = req.query.status;
    }
    const appointments = await Appointment.find(filter).sort({ date: 1, time: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Could not load appointments." });
  }
});

app.post("/api/appointments", async (req, res) => {
  try {
    const { data, error } = validateAppointmentInput(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }
    const appointment = await Appointment.create(data);
    res.status(201).json(appointment);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "That time slot has already been booked. Please choose another." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Could not create appointment." });
  }
});

app.patch("/api/appointments/:id/cancel", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid appointment ID." });
  }
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id, { status: "Cancelled" }, { new: true, runValidators: true }
    );
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: "Could not cancel appointment." });
  }
});

app.delete("/api/appointments/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid appointment ID." });
  }
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });
    res.json({ message: "Appointment deleted." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete appointment." });
  }
});

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }
  res.status(500).json({ message: "Unexpected server error." });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/appointment_booking")
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
  })
  .catch(error => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });