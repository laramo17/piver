import { useEffect, useState } from "react";

export function Snackbar({ message, type = "success", onDone }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 300);
    }, 3000);
    return () => clearTimeout(t);
  }, [onDone]);

  const bg = type === "success" ? "#22c55e" : "#ef4444";

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: `translateX(-50%) translateY(${visible ? 0 : 16}px)`,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s, transform 0.3s",
        background: bg,
        color: "#fff",
        padding: "12px 24px",
        borderRadius: 8,
        boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
        fontSize: 14,
        fontWeight: 500,
        zIndex: 1000,
        whiteSpace: "nowrap",
      }}
    >
      {type === "success" ? "✓ " : "✕ "}
      {message}
    </div>
  );
}

export function useSnackbar() {
  const [snack, setSnack] = useState(null);

  const show = (message, type = "success") =>
    setSnack({ message, type, key: Date.now() });

  const dismiss = () => setSnack(null);

  const node = snack ? (
    <Snackbar key={snack.key} message={snack.message} type={snack.type} onDone={dismiss} />
  ) : null;

  return { show, node };
}
