"use client";
import React from "react";
import { LIGHT, scoreColor, getRiskColor, monoMetricStyle } from "../theme/ergonomics";

const icon = (d) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconShield = () => icon("M12 3L19 6V11C19 16 15.5 20 12 21C8.5 20 5 16 5 11V6L12 3Z");
export const IconBolt = () => icon("M13 2L6 13H11L10 22L18 10H13L13 2Z");
export const IconStar = () => icon("M12 3L14.9 8.86L21 9.75L16.5 14.13L17.56 20.25L12 17.33L6.44 20.25L7.5 14.13L3 9.75L9.1 8.86L12 3Z");
export const IconMoon = () => icon("M20 15.5A8.5 8.5 0 1 1 8.5 4A7 7 0 0 0 20 15.5Z");
export const IconClock = () => icon("M12 8V12L15 14 M12 4A8 8 0 1 0 12 20A8 8 0 0 0 12 4Z");
export const IconPlus = () => icon("M12 5V19 M5 12H19");
export const IconCompare = () => icon("M7 4V20 M17 4V20 M9 8H15 M9 12H15 M9 16H15");
export const IconRefresh = () => icon("M20 11A8 8 0 0 0 6.3 5.3L4 8 M4 4V8H8 M4 13A8 8 0 0 0 17.7 18.7L20 16 M16 16H20V20");
export const IconSearch = () => icon("M20 20L16.2 16.2 M11 17.5A6.5 6.5 0 1 0 11 4A6.5 6.5 0 0 0 11 17.5Z");
export const IconDownload = () => icon("M12 4V15 M8 11L12 15L16 11 M4 20H20");
export const IconCopy = () => icon("M9 9H17C18.1 9 19 9.9 19 11V17C19 18.1 18.1 19 17 19H11C9.9 19 9 18.1 9 17V9Z M5 5H13C14.1 5 15 5.9 15 7V9H9V15H7C5.9 15 5 14.1 5 13V5Z");
export const IconChecklist = () => icon("M9 11L11 13L15 9 M4 4H20V20H4V4Z");
export const IconTarget = () => icon("M12 4A8 8 0 1 0 12 20A8 8 0 0 0 12 4Z M12 8A4 4 0 1 0 12 16A4 4 0 0 0 12 8Z");
export const IconLayers = () => icon("M12 4L20 8L12 12L4 8L12 4Z M4 12L12 16L20 12 M4 16L12 20L20 16");
export const IconNav = () => icon("M5 12H19 M13 6L19 12L13 18");
export const IconSun = () => icon("M12 8A4 4 0 1 0 12 16A4 4 0 0 0 12 8Z M12 2V5 M12 19V22 M2 12H5 M19 12H22");
export const IconExpand = () => icon("M9 3H3V9 M15 3H21V9 M21 15V21H15 M9 21H3V15");
export const IconClose = () => icon("M6 6L18 18 M18 6L6 18");
export const IconChart = () => icon("M4 19H20 M7 16V10 M12 16V6 M17 16V12");
export const IconBody = () => icon("M12 8V14 M8 11L12 9L16 11 M10 21L12 14L14 21");
export const IconFile = () => icon("M8 3H14L19 8V21H8C6.9 21 6 20.1 6 19V5C6 3.9 6.9 3 8 3Z M14 3V8H19");
export const IconImage = () => icon("M3 5H21V19H3V5Z M21 16L15.5 11L10 16L7.5 14L3 18");

export function Card({ P = LIGHT, title, subtitle, icon, children, style = {}, right }) {
  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 24, padding: 18, boxShadow: P.shadow, ...style }}>
      <div style={{ marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {icon ? <div style={{ width: 36, height: 36, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: P.oliveSoft, color: P.olive }}>{icon}</div> : null}
          <div>
            {title ? <h3 style={{ margin: 0, fontSize: 20, color: P.ink }}>{title}</h3> : null}
            {subtitle ? <div style={{ color: P.muted, fontSize: 13, marginTop: 4 }}>{subtitle}</div> : null}
          </div>
        </div>
        {right || null}
      </div>
      {children}
    </div>
  );
}

export function KPI({ P = LIGHT, title, value, color, helper }) {
  return <div style={{ borderRadius: 18, padding: 16, background: P.paper, border: `1px solid ${P.border}`, minHeight: 112 }}>
    <div style={{ color: P.muted, fontSize: 12, fontWeight: 800 }}>{title}</div>
    <div style={{ fontSize: 30, fontWeight: 900, marginTop: 8, color: color || P.ink, ...monoMetricStyle(P, color || P.ink) }}>{value}</div>
    {helper ? <div style={{ color: P.muted, fontSize: 12, marginTop: 8 }}>{helper}</div> : null}
  </div>;
}

export function Metric({ P = LIGHT, label, value, accent }) {
  return <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: `1px solid ${P.border}` }}>
    <span style={{ color: P.ink }}>{label}</span>
    <strong style={{ color: accent || P.ink }}>{value ?? "-"}</strong>
  </div>;
}

export function Pill({ text, bg, color }) {
  return <span style={{ display: "inline-block", padding: "8px 12px", borderRadius: 999, background: bg || "#e2e8f0", color: color || "#0f172a", fontSize: 12, fontWeight: 800 }}>{text}</span>;
}

export function SeverityBadge({ P = LIGHT, risk }) {
  const color = getRiskColor(P, risk || "LOW");
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 999, background: `${color}22`, color, fontWeight: 900, border: `1px solid ${color}55`, fontSize: 12 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: color }} />{risk || "LOW"}</span>;
}

export function SmallButton({ P = LIGHT, children, onClick, icon, tone = "default", type = "button", disabled = false }) {
  const styles = tone === "primary" ? { background: P.olive, color: "white" } : tone === "success" ? { background: P.ok, color: "white" } : tone === "warning" ? { background: P.warn, color: "white" } : { background: P.paper, color: P.ink };
  return <button type={type} onClick={onClick} disabled={disabled} style={{ padding: "10px 14px", borderRadius: 12, border: `1px solid ${P.border}`, cursor: disabled ? "not-allowed" : "pointer", fontWeight: 800, display: "inline-flex", gap: 8, alignItems: "center", opacity: disabled ? 0.65 : 1, ...styles }}>{icon || null}{children}</button>;
}

export function EmptyHint({ P = LIGHT, text }) {
  return <div style={{ borderRadius: 16, border: `1px dashed ${P.border}`, padding: 18, color: P.muted, textAlign: "center" }}>{text}</div>;
}

export function DonutGauge({ P = LIGHT, value = 0, label = "Score", color }) {
  const v = Math.max(0, Math.min(100, Number(value || 0)));
  return <div style={{ display: "grid", placeItems: "center", width: 130, height: 130, borderRadius: "50%", border: `12px solid ${color || scoreColor(P, v)}`, color: P.ink, fontWeight: 900 }}><div style={{ textAlign: "center" }}><div style={{ fontSize: 28 }}>{v}</div><div style={{ fontSize: 11, color: P.muted }}>{label}</div></div></div>;
}

export function SegmentExposureTable({ P = LIGHT, heatmap = {} }) {
  const rows = [["Neck", heatmap.neck || 0], ["Shoulders", heatmap.shoulders || 0], ["Elbows", heatmap.elbows || 0], ["Wrists", heatmap.wrists || 0], ["Trunk", heatmap.trunk || 0], ["Hips", heatmap.hips || 0], ["Knees", heatmap.knees || 0]];
  return <div style={{ display: "grid", gap: 6 }}>{rows.map(([label, value]) => <Metric P={P} key={label} label={label} value={Number(value).toFixed(1)} accent={scoreColor(P, value)} />)}</div>;
}

export function BodySchema({ P = LIGHT, heatmap = {}, risk = "LOW" }) {
  return <div style={{ background: P.paper, borderRadius: 18, padding: 16, border: `1px solid ${P.border}` }}><div style={{ textAlign: "center", color: P.ink, fontWeight: 900 }}>Interactive Segment Body Map</div><SegmentExposureTable P={P} heatmap={heatmap} /><div style={{ marginTop: 10 }}><SeverityBadge P={P} risk={risk} /></div></div>;
}

