import { useState } from "react";
import { api } from "../api";
import { useSnackbar } from "./Snackbar";

const EVENT_TYPES = ["order_placed", "payment_confirmed", "pickup", "delivered", "cancelled"];

function validate(form) {
  const errors = {};
  if (!form.user_id.trim()) {
    errors.user_id = "Required";
  } else if (form.user_id.trim().length > 255) {
    errors.user_id = "Max 255 characters";
  }
  if (form.payload.trim()) {
    try {
      JSON.parse(form.payload);
    } catch {
      errors.payload = "Must be valid JSON (e.g. {\"key\": \"value\"})";
    }
  }
  return errors;
}

export function EventForm({ onCreated }) {
  const [form, setForm] = useState({ user_id: "", type: "order_placed", payload: "" });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const { show, node } = useSnackbar();

  const errors = validate(form);
  const hasErrors = Object.keys(errors).length > 0;

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ user_id: true, payload: true });
    if (hasErrors) return;

    setLoading(true);
    try {
      const payload = form.payload.trim() ? JSON.parse(form.payload) : null;
      const created = await api.createEvent({ user_id: form.user_id.trim(), type: form.type, payload });
      onCreated(created);
      setForm((f) => ({ ...f, user_id: "", payload: "" }));
      setTouched({});
      show("Event created successfully");
    } catch (err) {
      show(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {node}
      <h2 style={styles.sectionTitle}>Create Event</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field
          label="User ID"
          hint="Any non-empty string, max 255 chars"
          error={touched.user_id && errors.user_id}
        >
          <input
            name="user_id"
            value={form.user_id}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="alice or 42 or user_123"
            style={inputStyle(touched.user_id && errors.user_id)}
          />
        </Field>

        <Field label="Type" hint="Select one of the 5 event types">
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            style={{ ...inputStyle(), textTransform: "capitalize" }}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>

        <Field
          label="Payload"
          hint="Optional — must be valid JSON if provided"
          error={touched.payload && errors.payload}
        >
          <textarea
            name="payload"
            value={form.payload}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder='{"amount": 42}'
            rows={3}
            style={{ ...inputStyle(touched.payload && errors.payload), resize: "vertical" }}
          />
        </Field>

        <button
          type="submit"
          disabled={loading}
          style={styles.button(loading)}
        >
          {loading ? "Sending…" : "Create Event"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, hint, error, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontWeight: 600, fontSize: 13, color: "#374151" }}>{label}</label>
      {children}
      {error
        ? <span style={{ color: "#ef4444", fontSize: 12 }}>⚠ {error}</span>
        : hint && <span style={{ color: "#9ca3af", fontSize: 12 }}>{hint}</span>
      }
    </div>
  );
}

function inputStyle(hasError) {
  return {
    padding: "8px 10px",
    border: `1.5px solid ${hasError ? "#ef4444" : "#d1d5db"}`,
    borderRadius: 6,
    fontSize: 14,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    background: hasError ? "#fef2f2" : "#fff",
    transition: "border-color 0.15s",
  };
}

const styles = {
  sectionTitle: { margin: "0 0 16px", fontSize: 17, fontWeight: 700, color: "#111827" },
  button: (disabled) => ({
    padding: "10px 0",
    background: disabled ? "#d1d5db" : "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontWeight: 600,
    fontSize: 14,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "background 0.15s",
  }),
};
