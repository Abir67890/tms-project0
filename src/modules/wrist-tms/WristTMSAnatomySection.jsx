"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const ZONES = [
  {
    id: "carpal",
    title: "Canal carpien / Carpal Tunnel",
    risk: 88,
    tms: "Syndrome du canal carpien",
    cause: "Compression nerveuse lors de flexion/extension répétée du poignet.",
    prevention: "Poignet neutre, réduction force de préhension, pauses courtes."
  },
  {
    id: "tendons",
    title: "Tendons fléchisseurs / extenseurs",
    risk: 82,
    tms: "Tendinite / ténosynovite",
    cause: "Gestes répétitifs, outils mal adaptés, effort de pince prolongé.",
    prevention: "Poignées ergonomiques, alternance tâches, cadence maîtrisée."
  },
  {
    id: "thumb",
    title: "Tabatière anatomique / pouce",
    risk: 76,
    tms: "Ténosynovite de De Quervain",
    cause: "Abduction du pouce, coupe, tension textile, manipulation fine.",
    prevention: "Limiter pince pouce-index, adapter ciseaux/outils, support textile."
  },
  {
    id: "ulnar",
    title: "Zone ulnaire",
    risk: 64,
    tms: "Compression / conflit ulnaire",
    cause: "Appui prolongé sur bord de table ou outil vibrant.",
    prevention: "Bord arrondi, repose-poignet souple, éviter appuis directs."
  },
  {
    id: "radial",
    title: "Artère radiale / styloïde radiale",
    risk: 58,
    tms: "Irritation locale / douleur radiale",
    cause: "Déviation radiale répétée et pression outil.",
    prevention: "Alignement avant-bras-main, outil dans l’axe, réduire amplitude."
  }
];

function color(v) {
  if (v >= 80) return "#ef4444";
  if (v >= 65) return "#f59e0b";
  return "#22c55e";
}

export default function WristTMSAnatomySection() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [active, setActive] = useState(ZONES[0]);
  const globalRisk = useMemo(
    () => Math.round(ZONES.reduce((s, z) => s + z.risk, 0) / ZONES.length),
    []
  );

  return (
    <section
      style={{
        marginTop: 24,
        padding: 22,
        borderRadius: 28,
        color: "#f8fafc",
        border: "1px solid rgba(255,255,255,.14)",
        background:
          "radial-gradient(circle at 10% 0%, rgba(59,130,246,.20), transparent 30%), radial-gradient(circle at 90% 20%, rgba(239,68,68,.16), transparent 34%), #05070b",
        boxShadow: "0 24px 70px rgba(0,0,0,.38)"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ color: "#38bdf8", fontWeight: 900, letterSpacing: 1, fontSize: 13 }}>
            BIOMÉCANIQUE MAIN · POIGNET · TMS
          </div>
          <h2 style={{ margin: "8px 0", fontSize: 28 }}>
            Cartographie anatomique interactive du poignet
          </h2>
          <p style={{ margin: 0, maxWidth: 900, color: "#94a3b8" }}>
            Section dédiée aux zones de pression mécanique lors de l’usage d’outils manuels :
            canal carpien, tendons, artères radiale/ulnaire, tabatière anatomique et zones de déviation.
          </p>
        </div>

        <div style={card()}>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>Risque global main/poignet</div>
          <div style={{ color: color(globalRisk), fontSize: 34, fontWeight: 950 }}>{globalRisk}/100</div>
        </div>
      </div>

      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1.2fr .9fr", gap: 16 }}>
        <div style={card()}>
          <h3 style={{ marginTop: 0 }}>Schéma de référence anatomique</h3>

          <div
            style={{
              position: "relative",
              borderRadius: 22,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,.12)",
              background: "rgba(255,255,255,.04)"
            }}
          >
            <img
              src="/reference-media/wrist-hand-anatomy-tms.jpg"
              alt="Anatomie main poignet TMS"
              style={{ width: "100%", display: "block" }}
            />

            <Hotspot top="68%" left="52%" label="Canal carpien" onClick={() => setActive(ZONES[0])} />
            <Hotspot top="55%" left="34%" label="Tendons" onClick={() => setActive(ZONES[1])} />
            <Hotspot top="47%" left="13%" label="Pouce" onClick={() => setActive(ZONES[2])} />
            <Hotspot top="77%" left="58%" label="Ulnaire" onClick={() => setActive(ZONES[3])} />
            <Hotspot top="70%" left="72%" label="Radiale" onClick={() => setActive(ZONES[4])} />
          </div>
        </div>

        <div style={card()}>
          <h3 style={{ marginTop: 0 }}>Diagnostic actif</h3>
          <div style={{ fontSize: 22, fontWeight: 950 }}>{active.title}</div>

          <div style={{ marginTop: 14 }}>
            <Bar label="Niveau de risque" value={active.risk} />
          </div>

          <Info title="TMS probable" text={active.tms} />
          <Info title="Cause mécanique" text={active.cause} />
          <Info title="Prévention ergonomique" text={active.prevention} />

          <div
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: 18,
              background: "rgba(56,189,248,.10)",
              border: "1px solid rgba(56,189,248,.25)",
              color: "#dbeafe"
            }}
          >
            العربية: الهدف هو إبقاء المعصم في الوضعية المحايدة وتقليل الضغط على الأوتار
            والشرايين لتفادي TMS مثل النفق الرسغي والتهاب الأوتار.
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
        {ZONES.map((z) => (
          <button
            key={z.id}
            onClick={() => setActive(z)}
            style={{
              cursor: "pointer",
              padding: 12,
              borderRadius: 18,
              border: `1px solid ${active.id === z.id ? color(z.risk) : "rgba(255,255,255,.12)"}`,
              background: active.id === z.id ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.05)",
              color: "#f8fafc",
              textAlign: "left"
            }}
          >
            <strong>{z.title}</strong>
            <div style={{ marginTop: 8, color: color(z.risk), fontWeight: 900 }}>{z.risk}/100</div>
          </button>
        ))}
      </div>
    </section>
  );
}

function Hotspot({ top, left, label, onClick }) {
  return (
    <button
      onClick={onClick}
      title={label}
      style={{
        position: "absolute",
        top,
        left,
        transform: "translate(-50%, -50%)",
        width: 18,
        height: 18,
        borderRadius: "50%",
        cursor: "pointer",
        border: "2px solid white",
        background: "#ef4444",
        boxShadow: "0 0 0 8px rgba(239,68,68,.25), 0 0 22px rgba(239,68,68,.75)"
      }}
    />
  );
}

function Bar({ label, value }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", color: "#94a3b8" }}>
        <span>{label}</span>
        <strong style={{ color: color(value) }}>{value}%</strong>
      </div>
      <div style={{ marginTop: 7, height: 10, borderRadius: 999, background: "rgba(255,255,255,.08)" }}>
        <div style={{ width: `${value}%`, height: "100%", borderRadius: 999, background: color(value) }} />
      </div>
    </div>
  );
}

function Info({ title, text }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ color: "#38bdf8", fontWeight: 900 }}>{title}</div>
      <div style={{ color: "#cbd5e1", marginTop: 4 }}>{text}</div>
    </div>
  );
}

function card() {
  return {
    padding: 16,
    borderRadius: 22,
    border: "1px solid rgba(255,255,255,.14)",
    background: "rgba(255,255,255,.06)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.08)"
  };
}

