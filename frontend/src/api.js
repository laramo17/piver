const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  createEvent: (data) =>
    request("/events", { method: "POST", body: JSON.stringify(data) }),

  listEvents: (params = {}) => {
    const q = new URLSearchParams();
    if (params.user_id) q.set("user_id", params.user_id);
    if (params.type) q.set("type", params.type);
    if (params.created_after) q.set("created_after", new Date(params.created_after).toISOString());
    if (params.created_before) q.set("created_before", new Date(params.created_before).toISOString());
    if (params.limit) q.set("limit", params.limit);
    if (params.offset) q.set("offset", params.offset);
    return request(`/events?${q}`);
  },

  getUserSummary: (userId) => request(`/users/${encodeURIComponent(userId)}/summary`),
};
