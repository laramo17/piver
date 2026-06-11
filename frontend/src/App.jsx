import { useState } from "react";
import { EventForm } from "./components/EventForm";
import { EventList } from "./components/EventList";
import { UserSummary } from "./components/UserSummary";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9" }}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <span style={styles.logo}>⚡</span>
          <div>
            <h1 style={styles.title}>Piver Events</h1>
            <p style={styles.subtitle}>Event ingestion &amp; user activity platform</p>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.grid}>
          <section style={card}>
            <EventForm onCreated={() => setRefreshKey((k) => k + 1)} />
          </section>
          <section style={card}>
            <UserSummary />
          </section>
        </div>

        <section style={{ ...card, marginTop: 24 }}>
          <EventList refreshKey={refreshKey} />
        </section>
      </main>
    </div>
  );
}

const card = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 24,
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
};

const styles = {
  header: {
    background: "#fff",
    borderBottom: "1px solid #e5e7eb",
    padding: "16px 24px",
  },
  headerInner: {
    maxWidth: 960,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  logo: { fontSize: 28 },
  title: { margin: 0, fontSize: 20, fontWeight: 800, color: "#111827", letterSpacing: "-0.3px" },
  subtitle: { margin: 0, fontSize: 13, color: "#6b7280" },
  main: { maxWidth: 960, margin: "0 auto", padding: "28px 20px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
};
