"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#07111F",
  panel: "rgba(255,255,255,.92)",
  ink: "#0F172A",
  text: "#253247",
  muted: "#64748B",
  line: "rgba(15,23,42,.12)",
  navy: "#0F172A",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
};

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(d) {
  return Math.round((Number(d.frequency || 0) * Number(d.severity || 0) * Number(d.detectability || 1)) / 100);
}

function risk(d) {
  return clamp(Math.round(
    Number(d.severity || 0) * 0.22 +
    Number(d.qualityImpact || d.severity || 0) * 0.20 +
    Number(d.ergoImpact || d.severity || 0) * 0.24 +
    Number(d.costImpact || 0) * 0.12 +
    Number(d.cycleDelta || 0) * 0.10 +
    rpn(d) * 0.12
  ));
}

function kpiScore(k) {
  const c = Number(k.current || 0);
  const t = Math.max(Number(k.target || 1), 0.1);
  return k.lower ? clamp((t / Math.max(c, 0.1)) * 100) : clamp((c / t) * 100);
}

function tone(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function label(v) {
  if (v >= 85) return "Critique";
  if (v >= 70) return "Élevé";
  if (v >= 55) return "Modéré";
  return "Maîtrisé";
}

function Card({ children, accent = C.blue, dark = false, style }) {
  return (
    <section
      style={{
        border: `1px solid ${dark ? "rgba(255,255,255,.12)" : C.line}`,
        borderTop: `5px solid ${accent}`,
        borderRadius: 28,
        background: dark ? "rgba(15,23,42,.78)" : "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
        color: dark ? "#EAF2FF" : C.ink,
        padding: 18,
        boxShadow: dark ? "0 24px 70px rgba(0,0,0,.28)" : "0 18px 52px rgba(15,23,42,.10)",
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Badge({ children, color = C.blue }) {
  return (
    <span
      style={{
        display: "inline-flex",
        borderRadius: 999,
        padding: "6px 10px",
        background: `${color}18`,
        color,
        fontSize: 10,
        fontWeight: 950,
        letterSpacing: ".08em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

function Mini({ label, value, color = C.blue, hint }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 20, padding: 14, background: "#FFFFFF" }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
      <strong style={{ display: "block", marginTop: 6, color, fontSize: 30, lineHeight: 1 }}>{value}</strong>
      {hint && <p style={{ margin: "8px 0 0", color: C.text, fontSize: 12, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

function PremiumHistogram({ defects }) {
  const bins = [
    { label: "Maîtrisé", min: 0, max: 54, color: C.green },
    { label: "Modéré", min: 55, max: 69, color: C.blue },
    { label: "Élevé", min: 70, max: 84, color: C.amber },
    { label: "Critique", min: 85, max: 100, color: C.red },
  ].map((b) => ({
    ...b,
    count: defects.filter((d) => risk(d) >= b.min && risk(d) <= b.max).length,
  }));

  const max = Math.max(...bins.map((b) => b.count), 1);

  return (
    <svg viewBox="0 0 920 390" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id="histBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#EEF6FF" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id="softShadow"><feDropShadow dx="0" dy="12" stdDeviation="8" floodOpacity=".14" /></filter>
      </defs>
      <rect x="22" y="20" width="876" height="335" rx="32" fill="url(#histBg)" stroke="#CBD5E1" />
      <text x="54" y="58" fill="#0F172A" fontSize="20" fontWeight="1000">Risk Distribution Intelligence</text>
      <text x="54" y="82" fill="#64748B" fontSize="12" fontWeight="800">Répartition des défauts par niveau de risque QEI</text>

      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="76" x2="850" y1={295 - i * 55} y2={295 - i * 55} stroke="#E2E8F0" strokeDasharray="5 8" />
      ))}

      {bins.map((b, i) => {
        const h = 35 + (b.count / max) * 165;
        const x = 128 + i * 175;
        const y = 295 - h;
        return (
          <g key={b.label} filter="url(#softShadow)">
            <rect x={x} y={y} width="104" height={h} rx="24" fill={b.color} opacity=".94" />
            <rect x={x + 16} y={y + 16} width="28" height={h - 32} rx="14" fill="rgba(255,255,255,.22)" />
            <text x={x + 52} y={y - 14} textAnchor="middle" fill={b.color} fontSize="25" fontWeight="1000">{b.count}</text>
            <text x={x + 52} y="324" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="950">{b.label}</text>
            <text x={x + 52} y="342" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="850">{b.min}-{b.max}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ParetoExecutive({ defects }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  const total = Math.max(rows.reduce((s, d) => s + risk(d), 0), 1);
  let cumulative = 0;
  const points = [];

  rows.forEach((d, i) => {
    cumulative += risk(d);
    const x = 105 + i * 112;
    const y = 285 - (cumulative / total) * 190;
    points.push(`${x + 34},${y}`);
  });

  return (
    <svg viewBox="0 0 920 390" style={{ width: "100%", display: "block" }}>
      <rect x="22" y="20" width="876" height="335" rx="32" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="54" y="58" fill="#0F172A" fontSize="20" fontWeight="1000">Pareto 80/20 · Défauts qui pilotent le risque</text>
      <text x="54" y="82" fill="#64748B" fontSize="12" fontWeight="800">Lecture : traiter les premiers défauts produit le plus grand effet santé-performance.</text>
      <line x1="70" y1="285" x2="850" y2="285" stroke="#0F172A" strokeWidth="2" />

      {rows.map((d, i) => {
        const v = risk(d);
        const h = v * 1.95;
        const x = 105 + i * 112;
        const y = 285 - h;
        return (
          <g key={d.id}>
            <rect x={x} y={y} width="68" height={h} rx="18" fill={tone(v)} opacity=".90" />
            <text x={x + 34} y={y - 8} textAnchor="middle" fill={tone(v)} fontSize="13" fontWeight="1000">{v}</text>
            <text x={x + 34} y="312" textAnchor="middle" fill="#0F172A" fontSize="9" fontWeight="850">{String(d.family || d.defect).slice(0, 11)}</text>
          </g>
        );
      })}

      <polyline points={points.join(" ")} fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => {
        const [x, y] = p.split(",").map(Number);
        return <circle key={i} cx={x} cy={y} r="6" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />;
      })}
    </svg>
  );
}

function RiskTreemap({ defects }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  const total = Math.max(rows.reduce((s, d) => s + risk(d), 0), 1);
  let cursor = 40;

  return (
    <svg viewBox="0 0 920 380" style={{ width: "100%", display: "block" }}>
      <rect x="22" y="20" width="876" height="325" rx="32" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="54" y="58" fill="#0F172A" fontSize="20" fontWeight="1000">Risk Treemap · poids relatif des signaux</text>
      <g transform="translate(54,88)">
        {rows.map((d, i) => {
          const w = Math.max(85, (risk(d) / total) * 760);
          const h = i < 2 ? 84 : 58;
          const x = cursor;
          cursor += w + 10;
          if (cursor > 790) cursor = 40 + i * 18;
          const y = i < 2 ? 0 : 105 + (i - 2) * 65;
          const v = risk(d);

          return (
            <g key={d.id}>
              <rect x={i < 2 ? x : 40 + (i - 2) * 180} y={y} width={i < 2 ? w : 160} height={h} rx="20" fill={tone(v)} opacity=".88" />
              <text x={(i < 2 ? x : 40 + (i - 2) * 180) + 16} y={y + 28} fill="#FFFFFF" fontSize="13" fontWeight="1000">{d.defect}</text>
              <text x={(i < 2 ? x : 40 + (i - 2) * 180) + 16} y={y + 50} fill="rgba(255,255,255,.86)" fontSize="11" fontWeight="850">{v}/100 · {d.station}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function RadarKpi({ kpis }) {
  const domains = Array.from(new Set(kpis.map((k) => k.domain)));
  const items = domains.map((domain) => {
    const rows = kpis.filter((k) => k.domain === domain);
    const score = Math.round(rows.reduce((s, k) => s + kpiScore(k), 0) / Math.max(rows.length, 1));
    return { domain, score };
  });

  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 135;

  const points = items.map((item, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / items.length;
    const r = radius * item.score / 100;
    return {
      ...item,
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      ax: cx + Math.cos(a) * radius,
      ay: cy + Math.sin(a) * radius,
      lx: cx + Math.cos(a) * (radius + 42),
      ly: cy + Math.sin(a) * (radius + 42),
    };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
      <rect x="10" y="10" width={size - 20} height={size - 20} rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      {[25, 50, 75, 100].map((p) => (
        <circle key={p} cx={cx} cy={cy} r={radius * p / 100} fill="none" stroke="#E2E8F0" />
      ))}
      {points.map((p) => (
        <g key={p.domain}>
          <line x1={cx} y1={cy} x2={p.ax} y2={p.ay} stroke="#CBD5E1" />
          <text x={p.lx} y={p.ly} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="950">{p.domain}</text>
        </g>
      ))}
      <polygon points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="rgba(37,99,235,.22)" stroke={C.blue} strokeWidth="4" />
      {points.map((p) => (
        <g key={p.domain + p.score}>
          <circle cx={p.x} cy={p.y} r="7" fill={p.score >= 75 ? C.green : p.score >= 55 ? C.amber : C.red} stroke="#FFFFFF" strokeWidth="3" />
          <text x={p.x + 10} y={p.y - 8} fill="#0F172A" fontSize="11" fontWeight="1000">{p.score}%</text>
        </g>
      ))}
    </svg>
  );
}

function WaterfallPrevention({ defects }) {
  const before = Math.round(defects.reduce((s, d) => s + risk(d), 0) / defects.length);
  const gains = defects.map((d) => Math.round(risk(d) * Number(d.gain || 20) / 100));
  const totalGain = gains.reduce((s, v) => s + v, 0);
  const after = Math.max(20, before - Math.round(totalGain / defects.length));

  const bars = [
    { label: "Avant", value: before, start: 0, color: C.red },
    ...defects.slice(0, 4).map((d, i) => ({ label: d.family, value: -gains[i], start: before - gains.slice(0, i).reduce((s, v) => s + v, 0), color: C.green })),
    { label: "Après", value: after, start: 0, color: C.blue },
  ];

  return (
    <svg viewBox="0 0 920 360" style={{ width: "100%", display: "block" }}>
      <rect x="22" y="20" width="876" height="300" rx="32" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="54" y="58" fill="#0F172A" fontSize="20" fontWeight="1000">Waterfall prévention · impact avant/après</text>
      {bars.map((b, i) => {
        const x = 95 + i * 125;
        const y = 270 - Math.abs(b.value) * 2.2;
        const h = Math.abs(b.value) * 2.2;
        return (
          <g key={b.label}>
            <rect x={x} y={y} width="76" height={h} rx="18" fill={b.color} opacity=".90" />
            <text x={x + 38} y={y - 8} textAnchor="middle" fill={b.color} fontSize="13" fontWeight="1000">{b.value > 0 ? b.value : b.value}</text>
            <text x={x + 38} y="296" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="900">{b.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function FlowMap({ defects }) {
  const active = [...defects].sort((a, b) => risk(b) - risk(a))[0] || defects[0];
  const nodes = [
    ["Défaut", active.defect, C.red],
    ["Geste réel", active.operation || active.station, C.blue],
    ["TMS", active.segment, C.amber],
    ["Preuve", active.proof, C.violet],
    ["CAPA", active.action, C.green],
  ];

  return (
    <svg viewBox="0 0 1060 300" style={{ width: "100%", display: "block" }}>
      <defs>
        <marker id="flowArrowPro" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill="#0F172A" />
        </marker>
      </defs>
      <rect x="20" y="20" width="1020" height="240" rx="32" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="52" y="58" fill="#0F172A" fontSize="20" fontWeight="1000">Quality → TMS → Evidence → CAPA intelligence flow</text>
      {nodes.map(([a, b, c], i) => {
        const x = 52 + i * 198;
        return (
          <g key={a}>
            <rect x={x} y="95" width="150" height="96" rx="24" fill={`${c}18`} stroke={c} strokeWidth="2" />
            <text x={x + 75} y="128" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="1000">{a}</text>
            <text x={x + 75} y="153" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="850">{String(b || "").slice(0, 30)}</text>
            {i < nodes.length - 1 && <path d={`M${x + 150} 143 H${x + 198}`} stroke="#0F172A" strokeWidth="3" markerEnd="url(#flowArrowPro)" />}
          </g>
        );
      })}
    </svg>
  );
}

function EvidenceMatrix({ defects }) {
  const cols = ["Photo", "Vidéo", "Mesure", "QRQC", "J+30"];
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 760 }}>
        <thead>
          <tr>
            <th style={th}>Défaut</th>
            {cols.map((c) => <th key={c} style={th}>{c}</th>)}
            <th style={th}>Maturité</th>
          </tr>
        </thead>
        <tbody>
          {defects.map((d) => {
            const v = Number(d.proofRate || 40);
            return (
              <tr key={d.id}>
                <td style={td}><b>{d.defect}</b><br/><span style={{ color: C.muted }}>{d.station}</span></td>
                {cols.map((c, i) => {
                  const ok = v >= 25 + i * 14;
                  return <td key={c} style={td}><Badge color={ok ? C.green : C.amber}>{ok ? "OK" : "À compléter"}</Badge></td>;
                })}
                <td style={{ ...td, color: tone(v), fontWeight: 1000 }}>{v}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function InterpretationPanel({ defects, kpis }) {
  const sorted = [...defects].sort((a, b) => risk(b) - risk(a));
  const top = sorted[0];
  const spread = Math.max(...defects.map(risk)) - Math.min(...defects.map(risk));
  const critical = defects.filter((d) => risk(d) >= 85).length;
  const kpiCritical = kpis.filter((k) => kpiScore(k) < 55).length;
  const proofAvg = Math.round(defects.reduce((s, d) => s + Number(d.proofRate || 0), 0) / defects.length);

  return (
    <section style={{ display: "grid", gridTemplateColumns: "1.15fr .85fr", gap: 14 }}>
      <Card accent={tone(risk(top))}>
        <Badge color={tone(risk(top))}>Executive interpretation</Badge>
        <h3 style={{ margin: "10px 0 6px", fontSize: 28, letterSpacing: "-.04em" }}>Décision intelligente recommandée</h3>
        <p style={p}>
          Le signal dominant est <b>{top.defect}</b> au poste <b>{top.station}</b>, avec un score QEI de
          <b style={{ color: tone(risk(top)) }}> {risk(top)}/100</b>. La priorité n’est pas seulement de corriger le défaut produit,
          mais de réduire la source biomécanique et organisationnelle qui produit la répétition.
        </p>
        <p style={p}>
          La dispersion du risque est de <b>{spread} points</b>. Cela indique une priorisation nécessaire :
          commencer par les postes qui combinent gravité TMS, retouche et manque de preuve terrain.
        </p>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Mini label="Défauts critiques" value={critical} color={C.red} hint="À traiter en QRQC court" />
        <Mini label="KPIs critiques" value={kpiCritical} color={C.amber} hint="Sous le seuil 55%" />
        <Mini label="Preuves moyennes" value={`${proofAvg}%`} color={C.violet} hint="Fiabilité de diagnostic" />
        <Mini label="Amplitude risque" value={`${spread} pts`} color={C.blue} hint="Dispersion terrain" />
      </div>
    </section>
  );
}

const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 28, letterSpacing: "-.05em", fontWeight: 1000 };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 11, textAlign: "left", fontWeight: 950, fontSize: 12 };
const td = { borderBottom: `1px solid ${C.line}`, padding: 11, verticalAlign: "top", color: C.text, background: "#fff", fontSize: 12 };

export default function PremiumAnalyticsProStudio({ defects = [], kpis = [] }) {
  const [view, setView] = useState("executive");

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <section
        style={{
          borderRadius: 34,
          padding: 22,
          background:
            "radial-gradient(circle at 12% 0%, rgba(34,211,238,.16), transparent 34%), radial-gradient(circle at 90% 6%, rgba(139,92,246,.13), transparent 32%), linear-gradient(135deg,#07111F,#0F172A)",
          color: "#EAF2FF",
          boxShadow: "0 28px 90px rgba(2,6,23,.32)",
        }}
      >
        <p style={{ margin: 0, color: "#67E8F9", fontSize: 11, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>
          Premium Analytics Pro Studio
        </p>
        <h2 style={{ margin: "6px 0 0", fontSize: "clamp(34px,4vw,58px)", letterSpacing: "-.07em", lineHeight: .95 }}>
          Smart visual intelligence for Quality · Ergonomics · TMS
        </h2>
        <p style={{ maxWidth: 1080, margin: "12px 0 0", color: "#BED3EA", lineHeight: 1.7, fontWeight: 700 }}>
          Visualisation décisionnelle : distribution, Pareto, radar KPI, treemap, waterfall, preuve et interprétation automatique.
          Objectif : rendre l’analyse immédiatement lisible et actionnable.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {[
            ["executive", "Executive view"],
            ["risk", "Risk lab"],
            ["kpi", "KPI radar"],
            ["proof", "Evidence matrix"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              style={{
                border: view === id ? "1px solid transparent" : "1px solid rgba(255,255,255,.18)",
                background: view === id ? "linear-gradient(135deg,#22D3EE,#2563EB)" : "rgba(255,255,255,.08)",
                color: "#fff",
                borderRadius: 999,
                minHeight: 40,
                padding: "0 14px",
                fontWeight: 950,
                cursor: "pointer",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {view === "executive" && (
        <>
          <InterpretationPanel defects={defects} kpis={kpis} />
          <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Card accent={C.blue}><PremiumHistogram defects={defects} /></Card>
            <Card accent={C.amber}><ParetoExecutive defects={defects} /></Card>
          </section>
          <Card accent={C.green}><FlowMap defects={defects} /></Card>
        </>
      )}

      {view === "risk" && (
        <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Card accent={C.red}><RiskTreemap defects={defects} /></Card>
          <Card accent={C.green}><WaterfallPrevention defects={defects} /></Card>
          <Card accent={C.amber} style={{ gridColumn: "1 / -1" }}><ParetoExecutive defects={defects} /></Card>
        </section>
      )}

      {view === "kpi" && (
        <section style={{ display: "grid", gridTemplateColumns: ".8fr 1.2fr", gap: 14 }}>
          <Card accent={C.violet}>
            <h2 style={h2}>Radar KPI premium</h2>
            <RadarKpi kpis={kpis} />
          </Card>
          <InterpretationPanel defects={defects} kpis={kpis} />
        </section>
      )}

      {view === "proof" && (
        <Card accent={C.violet}>
          <h2 style={h2}>Evidence maturity matrix</h2>
          <p style={p}>La preuve rend l’analyse fiable : photo, vidéo, mesure, QRQC et contrôle J+30.</p>
          <EvidenceMatrix defects={defects} />
        </Card>
      )}
    </section>
  );
}