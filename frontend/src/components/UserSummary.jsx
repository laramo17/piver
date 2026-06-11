import { useState } from "react";
import { api } from "../api";

const TYPE_COLORS = {
  order_placed:      { bg: "#dbeafe", color: "#1d4ed8" },
  payment_confirmed: { bg: "#dcfce7", color: "#15803d" },
  pickup:            { bg: "#fef9c3", color: "#854d0e" },
  delivered:         { bg: "#d1fae5", color: "#065f46" },
  cancelled:         { bg: "#fee2e2", color: "#b91c1c" },
};

export function UserSummary() {
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [touched, setTouched] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function validateInput(v) {
    if (!v.trim()) return "User ID is required";
    if (v.trim().length > 255) return "Max 255 characters";
    return "";
  }

  function handleChange(e) {
    const v = e.target.value;
    setInput(v);
    if (touched) setInputError(validateInput(v));
  }

  function handleBlur() {
    setTouched(true);
    setInputError(validateInput(input));
  }

  async function handleSearch(e) {
    e.preventDefault();
    setTouched(true);
    const err = validateInput(input);
    if (err) { setInputError(err); return; }

    setError(null);
    setLoading(true);
    try {
      const data = await api.getUserSummary(input.trim());
      setSummary(data);
    } catch (err) {
      setSummary(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 style={{ margin: "0 0 16px", fontSize: 17, fontWeight: 700, color: "#111827" }}>
        User Summary
      </h2>

      <form onSubmit={handleSearch} style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter a user ID…"
            style={{
              flex: 1,
              padding: "8px 10px",
              border: `1.5px solid ${inputError ? "#ef4444" : "#d1d5db"}`,
              borderRadius: 6,
              fontSize: 14,
              background: inputError ? "#fef2f2" : "#fff",
              outline: "none",
            }}
          />
          <button type="submit" disabled={loading} style={searchBtn(loading)}>
            {loading ? "…" : "Search"}
          </button>
        </div>
        {inputError && (
          <span style={{ color: "#ef4444", fontSize: 12 }}>⚠ {inputError}</span>
        )}
        {!inputError && (
          <span style={{ color: "#9ca3af", fontSize: 12 }}>Any non-empty string, max 255 chars</span>
        )}
      </form>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, padding: "10px 14px", color: "#b91c1c", fontSize: 13 }}>
          ⚠ {error}
        </div>
      )}

      {summary && (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ background: "#f9fafb", padding: "12px 16px", borderBottom: "1px solid #e5e7eb" }}>
            <code style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>{summary.user_id}</code>
            <span style={{ marginLeft: 10, fontSize: 13, color: "#6b7280" }}>{summary.total_events} event{summary.total_events !== 1 ? "s" : ""}</span>
          </div>

          <div style={{ padding: "12px 16px", display: "flex", gap: 24, fontSize: 13, color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
            <span>First: <strong style={{ color: "#374151" }}>{fmt(summary.first_event_at)}</strong></span>
            <span>Last: <strong style={{ color: "#374151" }}>{fmt(summary.last_event_at)}</strong></span>
          </div>

          <div style={{ padding: "12px 16px" }}>
            {summary.breakdown.map((b) => {
              const { bg, color } = TYPE_COLORS[b.type] || { bg: "#f3f4f6", color: "#374151" };
              const pct = ((b.count / summary.total_events) * 100).toFixed(1);
              return (
                <div key={b.type} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
                    <span style={{ background: bg, color, padding: "2px 8px", borderRadius: 4, fontWeight: 600, fontSize: 12 }}>
                      {b.type}
                    </span>
                    <span style={{ color: "#374151", fontWeight: 600 }}>{b.count} <span style={{ color: "#9ca3af", fontWeight: 400 }}>({pct}%)</span></span>
                  </div>
                  <div style={{ height: 6, background: "#f3f4f6", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 3, transition: "width 0.4s" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function fmt(d) {
  return d ? new Date(d).toLocaleString() : "—";
}

function searchBtn(disabled) {
  return {
    padding: "8px 18px",
    background: disabled ? "#d1d5db" : "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontWeight: 600,
    fontSize: 14,
    cursor: disabled ? "not-allowed" : "pointer",
  };
}
