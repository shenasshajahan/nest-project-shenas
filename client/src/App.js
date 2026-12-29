import React, { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVICES = ["General consultation", "Dental consultation", "Eye check-up", "Follow-up visit", "Other"];
const TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

const styles = {
  page: { minHeight: "100vh", background: "#f5f7fb", color: "#182230", fontFamily: "Inter, Arial, sans-serif", padding: "28px 18px", boxSizing: "border-box" },
  wrap: { maxWidth: 1080, margin: "0 auto" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 26 },
  brand: { fontSize: 25, fontWeight: 800, letterSpacing: "-1px", color: "#3157d5" },
  muted: { color: "#667085", fontSize: 14 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, alignItems: "start" },
  card: { background: "#fff", border: "1px solid #e7eaf0", borderRadius: 18, padding: 22, boxShadow: "0 8px 28px rgba(16,24,40,.04)" },
  heading: { fontSize: 20, margin: "0 0 6px", letterSpacing: "-.4px" },
  field: { display: "grid", gap: 7, marginTop: 14 },
  label: { fontSize: 13, fontWeight: 650, color: "#344054" },
  input: { width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #d0d5dd", borderRadius: 9, fontSize: 14, background: "#fff", color: "#182230" },
  button: { border: 0, borderRadius: 9, padding: "12px 16px", background: "#3157d5", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14 },
  secondary: { border: "1px solid #d0d5dd", borderRadius: 8, padding: "7px 10px", background: "#fff", color: "#344054", cursor: "pointer", fontWeight: 600, fontSize: 13 },
  row: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" },
  item: { border: "1px solid #eaecf0", borderRadius: 12, padding: 14, marginTop: 12 },
  pill: { display: "inline-block", padding: "4px 8px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#e9f8ef", color: "#18794e" },
  error: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "#fff1f0", color: "#b42318", border: "1px solid #fecdca", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 16 },
  success: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "#ecfdf3", color: "#067647", border: "1px solid #abefc6", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 16 },
  dismiss: { background: "transparent", border: 0, color: "inherit", cursor: "pointer", fontSize: 16, fontWeight: 700, lineHeight: 1, padding: "0 4px" }
};

function getTomorrowLocal() {
  const next = new Date();
  next.setDate(next.getDate() + 1);
  const year = next.getFullYear();
  const month = String(next.getMonth() + 1).padStart(2, "0");
  const day = String(next.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Field({ label, children }) {
  return React.createElement("label", { style: styles.field },
    React.createElement("span", { style: styles.label }, label), children);
}

export default function App() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: SERVICES[0], date: "", time: "", notes: "" });
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [filter, setFilter] = useState("All");

  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const minDate = useMemo(() => getTomorrowLocal(), []);

  async function loadAppointments() {
    setLoadingList(true);
    try {
      const response = await fetch(`${API}/appointments`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error((data && data.message) || "Unable to load appointments.");
      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage({ type: "error", text: `${error.message} Check that the backend and MongoDB are running.` });
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => { loadAppointments(); }, []);

  const bookedSlots = useMemo(() => appointments
    .filter(item => item.status === "Booked" && item.date === form.date)
    .map(item => item.time), [appointments, form.date]);

  const counts = useMemo(() => {
    const booked = appointments.filter(item => item.status === "Booked").length;
    const cancelled = appointments.filter(item => item.status === "Cancelled").length;
    return { All: appointments.length, Booked: booked, Cancelled: cancelled };
  }, [appointments]);

  const visibleAppointments = appointments.filter(item => filter === "All" || item.status === filter);

  async function book(event) {
    event.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const response = await fetch(`${API}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Booking failed.");
      setMessage({ type: "success", text: "Your appointment has been booked successfully." });
      setForm({ name: "", email: "", phone: "", service: SERVICES[0], date: "", time: "", notes: "" });
      await loadAppointments();
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function cancel(id) {
    if (!window.confirm("Cancel this appointment?")) return;
    setCancellingId(id);
    setMessage(null);
    try {
      const response = await fetch(`${API}/appointments/${id}/cancel`, { method: "PATCH" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not cancel appointment.");
      setMessage({ type: "success", text: "Appointment cancelled." });
      await loadAppointments();
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setCancellingId(null);
    }
  }

  return React.createElement("main", { style: styles.page },
    React.createElement("div", { style: styles.wrap },
      React.createElement("header", { style: styles.header },
        React.createElement("div", null,
          React.createElement("div", { style: styles.brand }, "✦ Appointly"),
          React.createElement("div", { style: styles.muted }, "Simple, stress-free appointment scheduling")),
        React.createElement("div", { style: { ...styles.muted, background: "#fff", padding: "9px 13px", borderRadius: 20, border: "1px solid #e7eaf0" } }, "● Booking portal")),
      message && React.createElement("div", { style: message.type === "error" ? styles.error : styles.success, role: "status" },
        React.createElement("span", null, message.text),
        React.createElement("button", { type: "button", style: styles.dismiss, onClick: () => setMessage(null), "aria-label": "Dismiss message" }, "×")),
      React.createElement("div", { style: styles.grid },
        React.createElement("section", { style: styles.card },
          React.createElement("h2", { style: styles.heading }, "Book an appointment"),
          React.createElement("p", { style: styles.muted }, "Enter your details and select an available time."),
          React.createElement("form", { onSubmit: book },
            React.createElement(Field, { label: "Full name *" }, React.createElement("input", { style: styles.input, required: true, value: form.name, onChange: e => update("name", e.target.value), placeholder: "Your name" })),
            React.createElement(Field, { label: "Email address *" }, React.createElement("input", { style: styles.input, required: true, type: "email", value: form.email, onChange: e => update("email", e.target.value), placeholder: "you@example.com" })),
            React.createElement(Field, { label: "Phone number *" }, React.createElement("input", { style: styles.input, required: true, type: "tel", value: form.phone, onChange: e => update("phone", e.target.value), placeholder: "Your contact number" })),
            React.createElement(Field, { label: "Service *" }, React.createElement("select", { style: styles.input, value: form.service, onChange: e => update("service", e.target.value) }, SERVICES.map(service => React.createElement("option", { key: service, value: service }, service)))),
            React.createElement(Field, { label: "Appointment date *" }, React.createElement("input", { style: styles.input, type: "date", required: true, min: minDate, value: form.date, onChange: e => { update("date", e.target.value); update("time", ""); } })),
            React.createElement(Field, { label: "Available time *" }, React.createElement("select", { style: styles.input, required: true, value: form.time, onChange: e => update("time", e.target.value), disabled: !form.date },
              React.createElement("option", { value: "" }, form.date ? "Choose a time" : "Select a date first"),
              TIMES.map(time => React.createElement("option", { key: time, value: time, disabled: bookedSlots.includes(time) }, `${time}${bookedSlots.includes(time) ? " — Booked" : ""}`)))),
            React.createElement(Field, { label: "Additional notes" }, React.createElement("textarea", { style: { ...styles.input, minHeight: 75, resize: "vertical" }, value: form.notes, onChange: e => update("notes", e.target.value), placeholder: "Anything we should know? (optional)" })),
            React.createElement("button", { type: "submit", style: { ...styles.button, width: "100%", marginTop: 18, opacity: loading ? 0.7 : 1 }, disabled: loading }, loading ? "Booking..." : "Confirm appointment"))),
        React.createElement("section", { style: styles.card },
          React.createElement("div", { style: styles.row },
            React.createElement("div", null,
              React.createElement("h2", { style: styles.heading }, "Appointments"),
              React.createElement("p", { style: { ...styles.muted, margin: 0 } }, `${appointments.length} total booking(s)`)),
            React.createElement("button", { type: "button", style: styles.secondary, onClick: loadAppointments, disabled: loadingList }, loadingList ? "Loading..." : "↻ Refresh")),
          React.createElement("div", { style: { display: "flex", gap: 7, marginTop: 16, flexWrap: "wrap" } },
            ["All", "Booked", "Cancelled"].map(value => React.createElement("button", { type: "button", key: value, onClick: () => setFilter(value), style: { ...styles.secondary, background: filter === value ? "#eef2ff" : "#fff", borderColor: filter === value ? "#a5b4fc" : "#d0d5dd", color: filter === value ? "#3157d5" : "#344054" } }, `${value} (${counts[value]})`))),
          loadingList
            ? React.createElement("div", { style: { textAlign: "center", padding: "42px 12px", color: "#667085" } }, "Loading appointments...")
            : visibleAppointments.length === 0
              ? React.createElement("div", { style: { textAlign: "center", padding: "42px 12px", color: "#667085" } }, filter === "All" ? "No appointments to display yet." : `No ${filter.toLowerCase()} appointments.`)
              : visibleAppointments.map(item => React.createElement("article", { key: item._id, style: styles.item },
                  React.createElement("div", { style: styles.row },
                    React.createElement("strong", null, item.name),
                    React.createElement("span", { style: item.status === "Booked" ? styles.pill : { ...styles.pill, background: "#f2f4f7", color: "#667085" } }, item.status)),
                  React.createElement("div", { style: { ...styles.muted, marginTop: 7 } }, `${item.service} · ${item.date} · ${item.time}`),
                  React.createElement("div", { style: { ...styles.muted, marginTop: 4 } }, `${item.email} · ${item.phone}`),
                  item.notes && React.createElement("p", { style: { fontSize: 13, color: "#475467", marginBottom: 0 } }, item.notes),
                  item.status === "Booked" && React.createElement("div", { style: { textAlign: "right", marginTop: 10 } },
                    React.createElement("button", { type: "button", style: { ...styles.secondary, color: "#b42318", borderColor: "#fecdca", opacity: cancellingId === item._id ? 0.6 : 1 }, disabled: cancellingId === item._id, onClick: () => cancel(item._id) }, cancellingId === item._id ? "Cancelling..." : "Cancel booking")))))
      ),
      React.createElement("footer", { style: { textAlign: "center", color: "#98a2b3", fontSize: 12, marginTop: 24 } }, "Appointly · Appointment booking made easy")
    )
  );
}