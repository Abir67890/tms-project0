"use client";
import React from "react";
import { LIGHT, scoreColor, getRiskColor, layerStyle } from "../theme/ergonomics";
import { Card, KPI, Metric, EmptyHint, SeverityBadge, IconChecklist, IconImage, IconLayers, IconShield } from "../ui/core";

export function PremiumFloatingAlert({ error, successMsg }) {
  if (!error && !successMsg) return null;
  return <div style={{ position: "sticky", top: 10, zIndex: 30, marginBottom: 14 }}>{error ? <div style={{ padding: 12, borderRadius: 14, background: "#fee2e2", color: "#991b1b" }}>{error}</div> : null}{successMsg ? <div style={{ padding: 12, borderRadius: 14, background: "#dcfce7", color: "#166534" }}>{successMsg}</div> : null}</div>;
}

export function PremiumQuickStats({ P = LIGHT, compositeScore = 0, globalDeepRisk = 0, confidenceIndex = 0, predictiveMultiScore = 0 }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12, marginBottom: 18 }}><KPI P={P} title="Composite" value={compositeScore} color={scoreColor(P, compositeScore)} /><KPI P={P} title="Deep Risk" value={globalDeepRisk} color={scoreColor(P, globalDeepRisk)} /><KPI P={P} title="Confidence" value={confidenceIndex} color={scoreColor(P, confidenceIndex)} /><KPI P={P} title="Predictive" value={predictiveMultiScore} color={scoreColor(P, predictiveMultiScore)} /></div>;
}

export function PremiumSectionTitle({ title, subtitle, badge = "LIVE" }) {
  return <div style={{ marginBottom: 16, padding: 18, borderRadius: 18, background: "rgba(255,255,255,0.05)", color: "white" }}><strong style={{ fontSize: 24 }}>{title}</strong><div style={{ opacity: .72, marginTop: 6 }}>{subtitle}</div><span>{badge}</span></div>;
}

export function PremiumMediaCarousel({ images = [] }) {
  const [idx, setIdx] = React.useState(0);
  if (!images.length) return null;
  const current = images[idx];
  return <div style={{ padding: 14, borderRadius: 18, border: "1px solid #ddd" }}><img src={current.src} alt={current.label} style={{ width: "100%", height: 240, objectFit: "cover", borderRadius: 14 }} /><div>{current.label}</div><button onClick={() => setIdx((idx + 1) % images.length)}>Next</button></div>;
}

const scales = [
  { key: "rula", name: "RULA", max: 7, desc: "Upper limb posture load" },
  { key: "reba", name: "REBA", max: 15, desc: "Whole-body ergonomic risk" },
  { key: "ocra", name: "OCRA", max: 9, desc: "Repetitive upper-limb actions" },
  { key: "composite", name: "Composite", max: 100, desc: "Combined ergonomic risk" },
];

export function ScientificEvaluationMatrix({ P = LIGHT, analysis = {} }) {
  return <Card P={P} title="Échelle scientifique d'évaluation fiable" subtitle="RULA · REBA · OCRA · Composite" icon={<IconChecklist />} style={{ ...layerStyle(P, 1, `${P.electric}33`) }}><div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>{scales.map(s => { const value = Number(analysis[s.key] || 0); const pct = Math.min(100, Math.round((value / s.max) * 100)); return <KPI key={s.key} P={P} title={s.name} value={value || "-"} color={scoreColor(P, pct)} helper={s.desc} />; })}</div></Card>;
}

export function ScientificMediaDemoLab({ P = LIGHT }) {
  return <Card P={P} title="Laboratoire photos & vidéos de démonstration" subtitle="Coupe, assemblage, repassage, contrôle qualité" icon={<IconImage />}><EmptyHint P={P} text="Place your textile demo media under /public/tms-demo/ to activate previews." /></Card>;
}

export function TextileEvidenceGrid({ P = LIGHT }) {
  const items = ["Poste de coupe", "Piquage / ourlet", "Repassage", "Contrôle qualité"];
  return <Card P={P} title="Preuves ergonomiques textile" icon={<IconLayers />}><div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>{items.map((x, i) => <KPI key={x} P={P} title={x} value={[78, 82, 72, 61][i]} color={scoreColor(P, [78, 82, 72, 61][i])} helper="Composite expected risk" />)}</div></Card>;
}

export function ReliabilityProtocolPanel({ P = LIGHT }) {
  const rules = ["Donnée observée", "Donnée calculée", "Donnée déclarée", "Hypothèse interprétative"];
  return <Card P={P} title="Protocole de fiabilité scientifique" icon={<IconShield />}>{rules.map((r, i) => <Metric key={r} P={P} label={r} value={`Evidence ${String.fromCharCode(65 + i)}`} accent={getRiskColor(P, i > 2 ? "MEDIUM" : "LOW")} />)}</Card>;
}

