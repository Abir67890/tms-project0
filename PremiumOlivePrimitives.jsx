import React from "react";

export const icon = (d) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconShield = () => icon("M12 3L19 6V11C19 16 15.5 20 12 21C8.5 20 5 16 5 11V6L12 3Z");
export const IconBolt = () => icon("M13 2L6 13H11L10 22L18 10H13L13 2Z");
export const IconStar = () => icon("M12 3L14.9 8.86L21 9.75L16.5 14.13L17.56 20.25L12 17.33L6.44 20.25L7.5 14.13L3 9.75L9.1 8.86L12 3Z");
export const IconMoon = () => icon("M20 15.5A8.5 8.5 0 1 1 8.5 4A7 7 0 0 0 20 15.5Z");

export const IconChart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 19H20" stroke="currentColor" strokeWidth="1.8" />
    <path d="M7 16V10" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 16V6" stroke="currentColor" strokeWidth="1.8" />
    <path d="M17 16V12" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconBody = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 8V14" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 11L12 9L16 11" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10 21L12 14L14 21" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconFile = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M8 3H14L19 8V21H8C6.9 21 6 20.1 6 19V5C6 3.9 6.9 3 8 3Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M14 3V8H19" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconRefresh = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 11A8 8 0 0 0 6.3 5.3L4 8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 4V8H8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 13A8 8 0 0 0 17.7 18.7L20 16" stroke="currentColor" strokeWidth="1.8" />
    <path d="M16 16H20V20" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M20 20L16.2 16.2" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconDownload = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4V15" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 11L12 15L16 11" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 20H20" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconCopy = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="9" y="9" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <rect x="5" y="5" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" opacity="0.6" />
  </svg>
);

export const IconCompare = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 4V20" stroke="currentColor" strokeWidth="1.8" />
    <path d="M17 4V20" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 8H15" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 12H15" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 16H15" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconPlus = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 5V19" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5 12H19" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconImage = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="8" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M21 16L15.5 11L10 16L7.5 14L3 18" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconChecklist = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 11L11 13L15 9" stroke="currentColor" strokeWidth="1.8" />
    <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconTarget = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" />
  </svg>
);

export const IconLayers = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4L20 8L12 12L4 8L12 4Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 12L12 16L20 12" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 16L12 20L20 16" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconNav = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12H19" stroke="currentColor" strokeWidth="1.8" />
    <path d="M13 6L19 12L13 18" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconSun = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 2V5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 19V22" stroke="currentColor" strokeWidth="1.8" />
    <path d="M2 12H5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M19 12H22" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconExpand = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 3H3V9" stroke="currentColor" strokeWidth="1.8" />
    <path d="M15 3H21V9" stroke="currentColor" strokeWidth="1.8" />
    <path d="M21 15V21H15" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 21H3V15" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const IconClose = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6L18 18" stroke="currentColor" strokeWidth="1.8" />
    <path d="M18 6L6 18" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number(n || 0)));
}

export function scoreColor(P, v) {
  if (v >= 80) return P.danger;
  if (v >= 50) return P.warn;
  return P.ok;
}

export function getRiskColor(P, risk) {
  if (risk === "VERY HIGH" || risk === "CRITICAL") return P.danger;
  if (risk === "HIGH") return "#d65d42";
  if (risk === "MEDIUM" || risk === "MODERATE") return P.warn;
  return P.ok;
}

export function getRiskRank(risk) {
  const m = { LOW: 1, MEDIUM: 2, MODERATE: 2, HIGH: 3, "VERY HIGH": 4, CRITICAL: 5 };
  return m[risk] || 0;
}

export function kineticParticleGradient(P, riskLevel = "LOW") {
  if (riskLevel === "VERY HIGH" || riskLevel === "CRITICAL") return `linear-gradient(90deg, ${P.amber}, ${P.danger}, ${P.royal})`;
  if (riskLevel === "HIGH") return `linear-gradient(90deg, ${P.warn}, ${P.amber}, ${P.royal})`;
  return `linear-gradient(90deg, ${P.electric}, ${P.accent}, ${P.ok})`;
}

export function layerStyle(P, depth = 1, accent = "") {
  const translateY = depth * 6;
  const translateX = depth * 2;
  const blur = depth === 1 ? 18 : depth === 2 ? 14 : 10;
  return {
    position: "relative",
    background: depth === 1 ? P.glassStrong : P.glass,
    border: `1px solid ${accent || P.border}`,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    boxShadow: `${P.deepShadow}, ${accent ? `0 0 24px ${accent}22` : P.bloom}`,
    transform: `translate3d(${translateX}px, ${translateY}px, 0)`,
    overflow: "hidden",
  };
}

export function holographicTextStyle(P, color = "") {
  return {
    color: color || P.ink,
    textShadow: `0 0 10px ${color || P.electric}33, 0 0 22px ${color || P.electric}18`,
    letterSpacing: "0.02em",
  };
}

export function monoMetricStyle(P, color = "") {
  return {
    fontFamily: 'var(--tms-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace)',
    color: color || P.ink,
    textShadow: `0 0 10px ${color || P.electric}22`,
  };
}

export function Card({ P, title, subtitle, icon, children, style = {}, right }) {
  return (
    <div
      style={{
        background: `linear-gradient(180deg, ${P.card}, ${P.paper})`,
        border: `1px solid ${P.border}`,
        borderRadius: 32,
        padding: 20,
        boxShadow: P.shadow,
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 18% 12%, rgba(255,255,255,0.10), transparent 18%), radial-gradient(circle at 82% 76%, rgba(217,164,255,0.10), transparent 18%)",
          opacity: 0.9,
        }}
      />
      <div style={{ marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {icon ? (
            <div style={{ width: 38, height: 38, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: P.oliveSoft, color: P.olive, border: `1px solid ${P.border}` }}>
              {icon}
            </div>
          ) : null}
          <div>
            <h3 style={{ margin: 0, fontSize: 20, color: P.ink, fontFamily: "var(--premium-display)", letterSpacing: "-0.02em" }}>{title}</h3>
            {subtitle ? <div style={{ color: P.muted, fontSize: 13, marginTop: 4 }}>{subtitle}</div> : null}
          </div>
        </div>
        {right || null}
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}

export function KPI({ P, title, value, color, helper }) {
  return (
    <div style={{ borderRadius: 28, padding: 18, background: `linear-gradient(180deg, ${P.paper}, ${P.oliveSoft})`, border: `1px solid ${P.border}`, minHeight: 118 }}>
      <div style={{ color: P.muted, fontSize: 13, ...monoMetricStyle(P, P.metal) }}>{title}</div>
      <div style={{ fontSize: 30, fontWeight: 800, marginTop: 10, color, ...monoMetricStyle(P, color) }}>{value}</div>
      {helper ? <div style={{ color: P.muted, fontSize: 12, marginTop: 8 }}>{helper}</div> : null}
    </div>
  );
}

export function Metric({ P, label, value, accent }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: `1px solid ${P.border}` }}>
      <span style={{ color: P.ink, ...monoMetricStyle(P, P.metal) }}>{label}</span>
      <strong style={{ color: accent || P.ink, ...monoMetricStyle(P, accent || P.ink) }}>{value ?? "-"}</strong>
    </div>
  );
}

export function Pill({ text, bg, color }) {
  return <span style={{ display: "inline-block", padding: "8px 12px", borderRadius: 999, background: bg, color, fontSize: 12, fontWeight: 700 }}>{text}</span>;
}

export function SeverityBadge({ P, risk }) {
  const color = getRiskColor(P, risk || "LOW");
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 999, background: `${color}22`, color, fontWeight: 800, border: `1px solid ${color}55`, fontSize: 12 }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, background: color }} />
      {risk || "LOW"}
    </span>
  );
}

export function SmallButton({ P, children, onClick, icon, tone = "default", type = "button", disabled = false }) {
  const styles =
    tone === "primary"
      ? { background: `linear-gradient(135deg, ${P.olive}, ${P.royal})`, color: "#1a0820", borderColor: `${P.royal}` }
      : tone === "success"
        ? { background: P.ok, color: "#1a0820", borderColor: `${P.ok}` }
        : tone === "warning"
          ? { background: P.warn, color: "#1a0820", borderColor: `${P.warn}` }
          : { background: `linear-gradient(180deg, ${P.paper}, ${P.oliveSoft})`, color: P.ink, borderColor: `${P.border}` };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ padding: "11px 14px", borderRadius: 999, border: `1px solid ${styles.borderColor || P.border}`, cursor: disabled ? "not-allowed" : "pointer", fontWeight: 700, display: "inline-flex", gap: 8, alignItems: "center", opacity: disabled ? 0.65 : 1, boxShadow: "0 10px 24px rgba(0,0,0,0.18)", ...styles }}
    >
      {icon || null}
      {children}
    </button>
  );
}

export function NavChip({ P, active, onClick, icon, label }) {
  return (
    <button onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 8, border: `1px solid ${active ? P.royal : P.border}`, background: active ? `linear-gradient(135deg, ${P.oliveSoft}, ${P.paper})` : `linear-gradient(180deg, ${P.card}, ${P.paper})`, color: active ? P.olive : P.ink, borderRadius: 999, padding: "10px 14px", fontWeight: 700, cursor: "pointer", boxShadow: active ? `0 12px 24px ${P.royal}22` : "none" }}>
      {icon}
      {label}
    </button>
  );
}

export function MethodTab({ P, active, onClick, label }) {
  return (
    <button onClick={onClick} style={{ padding: "10px 14px", borderRadius: 14, border: `1px solid ${active ? P.olive : P.border}`, background: active ? P.oliveSoft : P.paper, color: P.ink, fontWeight: 700, cursor: "pointer" }}>
      {label}
    </button>
  );
}

export function EmptyHint({ P, text }) {
  return <div style={{ borderRadius: 16, border: `1px dashed ${P.border}`, padding: 18, color: P.muted, textAlign: "center" }}>{text}</div>;
}
