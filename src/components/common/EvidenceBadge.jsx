const STATUS_TONES = {
  measured: { background: "rgba(34,197,94,0.14)", border: "rgba(34,197,94,0.5)" },
  derived: { background: "rgba(56,189,248,0.14)", border: "rgba(56,189,248,0.5)" },
  proxy: { background: "rgba(168,85,247,0.14)", border: "rgba(168,85,247,0.5)" },
  estimated: { background: "rgba(250,204,21,0.14)", border: "rgba(250,204,21,0.5)" },
  documented: { background: "rgba(34,197,94,0.14)", border: "rgba(34,197,94,0.5)" },
  "request-payload": { background: "rgba(56,189,248,0.14)", border: "rgba(56,189,248,0.5)" },
  "applied-sheet": { background: "rgba(34,197,94,0.14)", border: "rgba(34,197,94,0.5)" },
  "non-documented": { background: "rgba(250,204,21,0.14)", border: "rgba(250,204,21,0.5)" },
  unavailable: { background: "rgba(250,204,21,0.14)", border: "rgba(250,204,21,0.5)" },
};

function normalizeStatus(status) {
  const raw = String(status || "derived");

  if (
    raw === "waiting_for_measured_evidence" ||
    raw === "insufficient-evidence" ||
    raw === "insufficient" ||
    raw === "missing" ||
    raw === "unavailable" ||
    raw === "non-documented"
  ) {
    return "unavailable";
  }

  return raw;
}

function humanizeStatus(status) {
  return String(normalizeStatus(status))
    .replace(/-/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

export default function EvidenceBadge({ P, status, label }) {
  const safeStatus = normalizeStatus(status);
  const tone = STATUS_TONES[safeStatus] || STATUS_TONES.derived;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 8px",
        borderRadius: 999,
        border: `1px solid ${tone.border}`,
        background: tone.background,
        color: P?.textPrimary || "#e5e7eb",
        fontSize: 10,
        fontWeight: 800,
        letterSpacing: 0.25,
      }}
    >
      {label || humanizeStatus(safeStatus)}
    </span>
  );
}
