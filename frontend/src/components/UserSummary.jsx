import { useState } from "react";
import { api } from "../api";

export function UserSummary() {
  const [userId, setUserId] = useState("");
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    if (!input.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await api.getUserSummary(input.trim());
      setSummary(data);
      setUserId(input.trim());
    } catch (err) {
      setSummary(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>User Summary</h2>
      <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="user_42"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "…" : "Search"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {summary && (
        <div style={{ border: "1px solid #ddd", borderRadius: 6, padding: 16 }}>
          <h3 style={{ margin: "0 0 8px" }}>{summary.user_id}</h3>
          <p>
            <strong>Total events:</strong> {summary.total_events}
          </p>
          <p>
            <strong>First event:</strong>{" "}
            {summary.first_event_at
              ? new Date(summary.first_event_at).toLocaleString()
              : "—"}
          </p>
          <p>
            <strong>Last event:</strong>{" "}
            {summary.last_event_at
              ? new Date(summary.last_event_at).toLocaleString()
              : "—"}
          </p>
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th style={{ padding: "6px 10px", textAlign: "left" }}>Type</th>
                <th style={{ padding: "6px 10px", textAlign: "right" }}>Count</th>
                <th style={{ padding: "6px 10px", textAlign: "right" }}>%</th>
              </tr>
            </thead>
            <tbody>
              {summary.breakdown.map((b) => (
                <tr key={b.type} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "4px 10px" }}>{b.type}</td>
                  <td style={{ padding: "4px 10px", textAlign: "right" }}>{b.count}</td>
                  <td style={{ padding: "4px 10px", textAlign: "right" }}>
                    {((b.count / summary.total_events) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
