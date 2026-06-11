import { useState } from "react";
import { EventForm } from "./components/EventForm";
import { EventList } from "./components/EventList";
import { UserSummary } from "./components/UserSummary";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleCreated() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ borderBottom: "2px solid #333", paddingBottom: 8 }}>Piver Events</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, marginBottom: 32 }}>
        <section style={card}>
          <EventForm onCreated={handleCreated} />
        </section>
        <section style={card}>
          <UserSummary />
        </section>
      </div>

      <section style={card}>
        <EventList refreshKey={refreshKey} />
      </section>
    </div>
  );
}

const card = {
  border: "1px solid #ddd",
  borderRadius: 8,
  padding: 20,
  background: "#fafafa",
};
