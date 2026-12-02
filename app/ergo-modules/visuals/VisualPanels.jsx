"use client";
import React from "react";
import { LIGHT, scoreColor, layerStyle } from "../theme/ergonomics";
import { Card, KPI, EmptyHint, Metric, IconBody, IconImage, IconChecklist, IconSearch } from "../ui/core";

export function DeepTechBackground({ P = LIGHT }) {
  return <div style={{ position: "fixed", inset: 0, pointerEvents: "none", background: `radial-gradient(circle at 15% 20%, ${P.electric}14, transparent 22%), radial-gradient(circle at 82% 18%, ${P.royal}12, transparent 20%)`, zIndex: 0 }} />;
}

export function HolographicHeader({ P = LIGHT, globalDeepRisk = 0, themeMode, setThemeMode, setFullscreenKey }) {
  return <Card P={P} title="TMS Ultra Scientific Cockpit" subtitle="Executive ergonomics intelligence · SBM textile · video + questionnaire + ROI" style={{ ...layerStyle(P, 1, `${P.electric}33`) }} right={<button onClick={() => setFullscreenKey?.("stats")}>Fullscreen Stats</button>}><KPI P={P} title="Deep Risk" value={`${globalDeepRisk}/100`} color={scoreColor(P, globalDeepRisk)} helper={themeMode || "live"} /></Card>;
}

export function QuantumTwinPanel({ P = LIGHT, heatmap = {}, risk = "LOW" }) {
  return <Card P={P} title="Musculoskeletal Quantum Twin" subtitle="Segmental exposure and body risk map" icon={<IconBody />}><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}><KPI P={P} title="Neck" value={heatmap.neck || 0} color={scoreColor(P, heatmap.neck || 0)} /><KPI P={P} title="Wrists" value={heatmap.wrists || 0} color={scoreColor(P, heatmap.wrists || 0)} /><KPI P={P} title="Trunk" value={heatmap.trunk || 0} color={scoreColor(P, heatmap.trunk || 0)} /><KPI P={P} title="Risk" value={risk} color={scoreColor(P, 80)} /></div></Card>;
}

export function DNASpiralHistory({ P = LIGHT, history = [] }) {
  return <Card P={P} title="Neuro-History DNA Spiral" subtitle="Previous ergonomic sessions" icon={<IconSearch />}>{history.length ? history.slice(0, 6).map((h, i) => <Metric key={i} P={P} label={h.filename || `Session ${i + 1}`} value={h?.result?.risk || "LOW"} />) : <EmptyHint P={P} text="No history yet." />}</Card>;
}

export function StressMannequins({ P = LIGHT, visuals = [] }) {
  return <Card P={P} title="Holographic Stress Mannequins" icon={<IconImage />}>{visuals.length ? visuals.map((v, i) => <KPI key={i} P={P} title={v.label} value={v.value} color={scoreColor(P, v.value)} />) : <EmptyHint P={P} text="No stress visuals yet." />}</Card>;
}

export function SimulationRoadmap({ P = LIGHT, actions = [] }) {
  return <Card P={P} title="Simulation-Verified Roadmap" icon={<IconChecklist />}>{actions.length ? actions.map((a, i) => <Metric key={i} P={P} label={a.title || `Action ${i + 1}`} value={a.action || "Recommended"} />) : <EmptyHint P={P} text="No corrective plan generated yet." />}</Card>;
}

