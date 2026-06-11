import { useEffect, useState } from "react";
import { api } from "../api";

const EVENT_TYPES = ["", "login", "logout", "transaction", "signup", "report"];
const PAGE_SIZE = 20;

export function EventList({ refreshKey }) {
  const [filters, setFilters] = useState({ user_id: "", type: "" });
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setPage(0);
  }, [filters, refreshKey]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .listEvents({
        user_id: filters.user_id || undefined,
        type: filters.type || undefined,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters, page, refreshKey]);

  function handleFilter(e) {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  return (
    <div>
      <h2>Events {data ? `(${data.total})` : ""}</h2>

      <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <label>
          User ID
          <input
            name="user_id"
            value={filters.user_id}
            onChange={handleFilter}
            placeholder="filter by user"
            style={{ marginLeft: 6 }}
          />
        </label>
        <label>
          Type
          <select name="type" value={filters.type} onChange={handleFilter} style={{ marginLeft: 6 }}>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t || "all"}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {data && (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th style={th}>User ID</th>
                <th style={th}>Type</th>
                <th style={th}>Created at</th>
                <th style={th}>Payload</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: 16 }}>
                    No events found
                  </td>
                </tr>
              )}
              {data.items.map((e) => (
                <tr key={e.id} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={td}>{e.user_id}</td>
                  <td style={td}>
                    <span style={badge(e.type)}>{e.type}</span>
                  </td>
                  <td style={td}>{new Date(e.created_at).toLocaleString()}</td>
                  <td style={td}>
                    {e.payload ? (
                      <code style={{ fontSize: 12 }}>{JSON.stringify(e.payload)}</code>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
              <button onClick={() => setPage((p) => p - 1)} disabled={page === 0}>
                ←
              </button>
              <span>
                Page {page + 1} / {totalPages}
              </span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages - 1}>
                →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const th = { padding: "8px 12px", textAlign: "left", fontWeight: 600 };
const td = { padding: "6px 12px" };

const TYPE_COLORS = {
  login: "#d4edda",
  logout: "#f8d7da",
  transaction: "#cce5ff",
  signup: "#fff3cd",
  report: "#e2d9f3",
};

function badge(type) {
  return {
    background: TYPE_COLORS[type] || "#eee",
    borderRadius: 4,
    padding: "2px 6px",
    fontSize: 12,
  };
}
