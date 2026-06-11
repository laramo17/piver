import { useState } from "react";
import { api } from "../api";

const EVENT_TYPES = ["login", "logout", "transaction", "signup", "report"];

export function EventForm({ onCreated }) {
  const [form, setForm] = useState({ user_id: "", type: "login", payload: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let payload = null;
      if (form.payload.trim()) {
        try {
          payload = JSON.parse(form.payload);
        } catch {
          setError("Payload must be valid JSON or empty");
          return;
        }
      }
      const created = await api.createEvent({
        user_id: form.user_id,
        type: form.type,
        payload,
      });
      onCreated(created);
      setForm((f) => ({ ...f, user_id: "", payload: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h2>Create Event</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <label>
        User ID
        <input
          name="user_id"
          value={form.user_id}
          onChange={handleChange}
          required
          placeholder="user_42"
          style={{ marginLeft: 8 }}
        />
      </label>
      <label>
        Type
        <select name="type" value={form.type} onChange={handleChange} style={{ marginLeft: 8 }}>
          {EVENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label>
        Payload (JSON, optional)
        <textarea
          name="payload"
          value={form.payload}
          onChange={handleChange}
          placeholder='{"amount": 42}'
          rows={2}
          style={{ marginLeft: 8, display: "block", width: "100%" }}
        />
      </label>
      <button type="submit" disabled={loading}>
        {loading ? "Sending…" : "Create"}
      </button>
    </form>
  );
}
