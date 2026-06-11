import { useEffect, useState } from "react";
import { api } from "../api";

const EVENT_TYPES = ["", "order_placed", "payment_confirmed", "pickup", "delivered", "cancelled"];
const PAGE_SIZE = 20;

const TYPE_COLORS = {
  order_placed:      { bg: "#dbeafe", color: "#1d4ed8" },
  payment_confirmed: { bg: "#dcfce7", color: "#15803d" },
  pickup:            { bg: "#fef9c3", color: "#854d0e" },
  delivered:         { bg: "#d1fae5", color: "#065f46" },
  cancelled:         { bg: "#fee2e2", color: "#b91c1c" },
};

export function EventList({ refreshKey }) {
  const [filters, setFilters] = useState({ user_id: "", type: "", created_after: "", created_before: "" });
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => { setPage(0); }, [filters, refreshKey]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .listEvents({
        user_id: filters.user_id || undefined,
        type: filters.type || undefined,
        created_after: filters.created_after || undefined,
        created_before: filters.created_before || undefined,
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
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#111827" }}>
          Events {data != null && <span style={{ fontWeight: 400, color: "#6b7280", fontSize: 14 }}>({data.total})</span>}
        </h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            name="user_id"
            value={filters.user_id}
            onChange={handleFilter}
            placeholder="Filter by user ID…"
            style={filterInput}
          />
          <select name="type" value={filters.type} onChange={handleFilter} style={filterInput}>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{t || "All types"}</option>
            ))}
          </select>
          <input
            name="created_after"
            type="datetime-local"
            value={filters.created_after}
            onChange={handleFilter}
            title="From date"
            style={filterInput}
          />
          <input
            name="created_before"
            type="datetime-local"
            value={filters.created_before}
            onChange={handleFilter}
            title="To date"
            style={filterInput}
          />
        </div>
      </div>

      {loading && <p style={{ color: "#6b7280", fontSize: 13 }}>Loading…</p>}
      {error && <p style={{ color: "#ef4444", fontSize: 13 }}>⚠ {error}</p>}

      {data && (
        <>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f9fafb", borderBottom: "2px solid #e5e7eb" }}>
                  <th style={th}>User ID</th>
                  <th style={th}>Type</th>
                  <th style={th}>Created at</th>
                  <th style={th}>Payload</th>
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: 32, color: "#9ca3af" }}>
                      No events found
                    </td>
                  </tr>
                )}
                {data.items.map((e, i) => (
                  <tr
                    key={e.id}
                    style={{ borderBottom: "1px solid #f3f4f6", background: i % 2 === 0 ? "#fff" : "#fafafa" }}
                  >
                    <td style={td}>
                      <code style={{ fontSize: 12, background: "#f3f4f6", padding: "2px 6px", borderRadius: 4 }}>
                        {e.user_id}
                      </code>
                    </td>
                    <td style={td}>
                      <TypeBadge type={e.type} />
                    </td>
                    <td style={{ ...td, color: "#6b7280" }}>
                      {new Date(e.created_at).toLocaleString()}
                    </td>
                    <td style={td}>
                      {e.payload
                        ? <code style={{ fontSize: 11, color: "#374151" }}>{JSON.stringify(e.payload)}</code>
                        : <span style={{ color: "#d1d5db" }}>—</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center", justifyContent: "flex-end" }}>
              <button onClick={() => setPage((p) => p - 1)} disabled={page === 0} style={pageBtn}>
                ← Prev
              </button>
              <span style={{ fontSize: 13, color: "#6b7280" }}>Page {page + 1} / {totalPages}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages - 1} style={pageBtn}>
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TypeBadge({ type }) {
  const { bg, color } = TYPE_COLORS[type] || { bg: "#f3f4f6", color: "#374151" };
  return (
    <span style={{ background: bg, color, borderRadius: 4, padding: "3px 8px", fontSize: 12, fontWeight: 600 }}>
      {type}
    </span>
  );
}

const th = { padding: "10px 14px", textAlign: "left", fontWeight: 600, color: "#374151", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em" };
const td = { padding: "10px 14px" };
const filterInput = { padding: "6px 10px", border: "1.5px solid #d1d5db", borderRadius: 6, fontSize: 13, outline: "none" };
const pageBtn = { padding: "5px 12px", border: "1.5px solid #d1d5db", borderRadius: 6, background: "#fff", cursor: "pointer", fontSize: 13 };
