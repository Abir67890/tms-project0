"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#07111f",
  panel: "rgba(255,255,255,0.075)",
  panel2: "rgba(255,255,255,0.11)",
  border: "rgba(255,255,255,0.14)",
  text: "#f8fafc",
  muted: "rgba(226,232,240,0.72)",
  soft: "rgba(226,232,240,0.54)",
  cyan: "#38bdf8",
  mint: "#2dd4bf",
  lime: "#a3e635",
  amber: "#fbbf24",
  red: "#fb7185",
  violet: "#a78bfa",
};

const DATA = [
  {
    id: "coupe",
    title: "Coupe textile",
    nc: 18,
    tms: 86,
    quality: 72,
    cause: "Variabilité des dimensions, gestes de traction et flexion du tronc.",
    action: "Gabarits, table réglable, binômage ponctuel, réduction des reprises.",
  },
  {
    id: "repassage",
    title: "Repassage",
    nc: 12,
    tms: 78,
    quality: 81,
    cause: "Station debout prolongée, épaules élevées et cadence irrégulière.",
    action: "Micro-pauses, alternance tâches, tapis antifatigue, hauteur adaptée.",
  },
  {
    id: "assemblage",
    title: "Assemblage / couture",
    nc: 15,
    tms: 74,
    quality: 84,
    cause: "Précision visuelle, poignet en déviation, répétitivité des gestes fins.",
    action: "Poignet neutre, éclairage local, support avant-bras, rotation opérateur.",
  },
  {
    id: "controle",
    title: "Contrôle & finition",
    nc: 9,
    tms: 62,
    quality: 88,
    cause: "Inspection visuelle, manipulations fréquentes, reprise qualité.",
    action: "Checklist visuelle, seuils d'alerte, preuves photo, standard clair.",
  },
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function riskColor(value) {
  if (value >= 80) return C.red;
  if (value >= 65) return C.amber;
  if (value >= 45) return C.cyan;
  return C.mint;
}

function Card({ children, style }) {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        border: `1px solid ${C.border}`,
        borderRadius: 28,
        background: "linear-gradient(145deg, rgba(255,255,255,.105), rgba(255,255,255,.045))",
        boxShadow: "0 24px 70px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.09)",
        backdropFilter: "blur(18px)",
        padding: 20,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 10% 0%, rgba(56,189,248,.16), transparent 34%)",
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  );
}

function Button({ children, onClick, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: `1px solid ${active ? "rgba(163,230,53,.45)" : C.border}`,
        borderRadius: 999,
        padding: "10px 14px",
        background: active
          ? "linear-gradient(135deg, rgba(163,230,53,.22), rgba(56,189,248,.12))"
          : "rgba(255,255,255,.06)",
        color: C.text,
        fontWeight: 900,
        cursor: "pointer",
        boxShadow: active ? "0 12px 30px rgba(163,230,53,.12)" : "none",
      }}
    >
      {children}
    </button>
  );
}

function Metric({ label, value, hint, color }) {
  return (
    <Card>
      <div style={{ color: C.soft, fontSize: 11, fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ marginTop: 8, fontSize: 34, lineHeight: 1, fontWeight: 950, color }}>
        {value}
      </div>
      <p style={{ margin: "8px 0 0", color: C.muted, lineHeight: 1.55, fontSize: 13 }}>
        {hint}
      </p>
    </Card>
  );
}

function Bar({ label, value }) {
  const safe = clamp(value);

  return (
    <div style={{ display: "grid", gap: 7 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, color: C.muted, fontSize: 13, fontWeight: 800 }}>
        <span>{label}</span>
        <span style={{ color: riskColor(safe) }}>{safe}/100</span>
      </div>
      <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
        <div
          style={{
            width: `${safe}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${riskColor(safe)}, rgba(255,255,255,.75))`,
          }}
        />
      </div>
    </div>
  );
}

function FlowSchema() {
  return (
    <svg viewBox="0 0 940 260" width="100%" height="260" role="img" aria-label="Workflow qualité ergonomie">
      <defs>
        <linearGradient id="qg" x1="0" x2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#2dd4bf" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#a3e635" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {[
        ["Observer", "Geste réel + défaut", 50],
        ["Qualifier", "NC + risque TMS", 260],
        ["Prioriser", "Impact santé/qualité", 470],
        ["Agir", "Action terrain", 680],
      ].map(([title, sub, x], index) => (
        <g key={title}>
          <rect x={x} y="70" width="170" height="92" rx="22" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.18)" />
          <text x={x + 85} y="112" textAnchor="middle" fill="#f8fafc" fontSize="20" fontWeight="800">{title}</text>
          <text x={x + 85} y="138" textAnchor="middle" fill="rgba(226,232,240,.72)" fontSize="13">{sub}</text>
          {index < 3 && <path d={`M${x + 170} 116 L${x + 210} 116`} stroke="url(#qg)" strokeWidth="5" strokeLinecap="round" />}
        </g>
      ))}

      <path d="M135 178 C250 235, 610 235, 765 178" stroke="rgba(163,230,53,.55)" strokeWidth="4" fill="none" strokeDasharray="10 10" />
      <text x="470" y="232" textAnchor="middle" fill="#a3e635" fontSize="15" fontWeight="800">
        Boucle QRQC terrain · Vérifier · Standardiser · Suivre
      </text>
    </svg>
  );
}

export default function QualityErgonomicsModule() {
  const [activeId, setActiveId] = useState("coupe");
  const active = DATA.find((item) => item.id === activeId) || DATA[0];

  const global = useMemo(() => {
    const avgTms = Math.round(DATA.reduce((sum, item) => sum + item.tms, 0) / DATA.length);
    const avgQuality = Math.round(DATA.reduce((sum, item) => sum + item.quality, 0) / DATA.length);
    const totalNc = DATA.reduce((sum, item) => sum + item.nc, 0);
    const prevention = Math.round((avgQuality + (100 - avgTms)) / 2);
    return { avgTms, avgQuality, totalNc, prevention };
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 24,
        color: C.text,
        fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background:
          "radial-gradient(circle at 12% 6%, rgba(56,189,248,.22), transparent 30%), radial-gradient(circle at 88% 10%, rgba(163,230,53,.16), transparent 28%), linear-gradient(135deg, #07111f 0%, #0f172a 55%, #111827 100%)",
      }}
    >
      <section style={{ maxWidth: 1480, margin: "0 auto", display: "grid", gap: 18 }}>
        <header
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0,1fr) auto",
            gap: 16,
            alignItems: "center",
            padding: 22,
            borderRadius: 32,
            border: `1px solid ${C.border}`,
            background: "rgba(255,255,255,.075)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div>
            <p style={{ margin: 0, color: C.lime, fontSize: 12, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>
              SBM · Qualité produit · Ergonomie intégrée
            </p>
            <h1 style={{ margin: "8px 0 0", fontSize: "clamp(30px, 5vw, 58px)", lineHeight: .96, letterSpacing: "-.06em" }}>
              Quality Ergonomics Intelligence
            </h1>
            <p style={{ margin: "12px 0 0", maxWidth: 820, color: C.muted, lineHeight: 1.65 }}>
              Module actif reliant non-conformités, gestes réels, contraintes TMS, causes terrain et actions QRQC.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {DATA.map((item) => (
              <Button key={item.id} active={item.id === activeId} onClick={() => setActiveId(item.id)}>
                {item.title}
              </Button>
            ))}
          </div>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14 }}>
          <Metric label="NC terrain" value={global.totalNc} hint="Non-conformités simulées reliées au travail réel." color={C.amber} />
          <Metric label="Risque TMS moyen" value={`${global.avgTms}/100`} hint="Charge biomécanique globale estimée." color={riskColor(global.avgTms)} />
          <Metric label="Qualité process" value={`${global.avgQuality}%`} hint="Robustesse qualité et maîtrise opérationnelle." color={C.cyan} />
          <Metric label="Marge prévention" value={`${global.prevention}%`} hint="Potentiel de gain santé-performance." color={C.lime} />
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 14, alignItems: "stretch" }}>
          <Card>
            <h2 style={{ margin: 0, fontSize: 26 }}>Workflow QRQC ergonomique</h2>
            <p style={{ margin: "8px 0 16px", color: C.muted, lineHeight: 1.6 }}>
              Transformer le défaut qualité en signal de conception du travail : observer, qualifier, prioriser, agir.
            </p>
            <FlowSchema />
          </Card>

          <Card>
            <p style={{ margin: 0, color: C.lime, fontSize: 12, fontWeight: 950, letterSpacing: ".14em", textTransform: "uppercase" }}>
              Poste actif
            </p>
            <h2 style={{ margin: "8px 0 12px", fontSize: 32 }}>{active.title}</h2>

            <div style={{ display: "grid", gap: 14 }}>
              <Bar label="Risque TMS" value={active.tms} />
              <Bar label="Qualité process" value={active.quality} />
              <Bar label="Non-conformités relatives" value={Math.min(100, active.nc * 5)} />
            </div>

            <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
              <div>
                <strong style={{ color: C.cyan }}>Cause probable</strong>
                <p style={{ margin: "6px 0 0", color: C.muted, lineHeight: 1.65 }}>{active.cause}</p>
              </div>
              <div>
                <strong style={{ color: C.lime }}>Action recommandée</strong>
                <p style={{ margin: "6px 0 0", color: C.muted, lineHeight: 1.65 }}>{active.action}</p>
              </div>
            </div>
          </Card>
        </section>

        <Card>
          <h2 style={{ margin: 0, fontSize: 24 }}>Table de priorisation terrain</h2>
          <div style={{ overflowX: "auto", marginTop: 14 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
              <thead>
                <tr>
                  {["Poste", "NC", "Risque TMS", "Qualité", "Cause", "Action"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: 12, color: C.soft, borderBottom: `1px solid ${C.border}`, fontSize: 12, letterSpacing: ".1em", textTransform: "uppercase" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DATA.map((row) => (
                  <tr key={row.id}>
                    <td style={{ padding: 12, borderBottom: `1px solid ${C.border}` }}><strong>{row.title}</strong></td>
                    <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.amber }}>{row.nc}</td>
                    <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: riskColor(row.tms), fontWeight: 900 }}>{row.tms}/100</td>
                    <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.cyan }}>{row.quality}%</td>
                    <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.muted }}>{row.cause}</td>
                    <td style={{ padding: 12, borderBottom: `1px solid ${C.border}`, color: C.muted }}>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <style jsx>{`
        @media (max-width: 1100px) {
          section[style*="repeat(4"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          section[style*="1.1fr"] {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 720px) {
          header {
            grid-template-columns: 1fr !important;
          }
          section[style*="repeat(4"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}