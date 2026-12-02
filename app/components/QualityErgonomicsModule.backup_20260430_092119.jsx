"use client";

import React, { useMemo, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:8000";

const C = {
  bg: "#07111f",
  panel: "rgba(15, 23, 42, 0.78)",
  panel2: "rgba(8, 13, 25, 0.92)",
  line: "rgba(148, 163, 184, 0.22)",
  cyan: "#38bdf8",
  blue: "#6366f1",
  green: "#22c55e",
  amber: "#f59e0b",
  red: "#ef4444",
  violet: "#a855f7",
  text: "#f8fafc",
  muted: "#94a3b8",
};

const qualityFlow = [
  {
    id: "reception",
    step: "Réception",
    icon: "01",
    control: "Contrôle matières, tissus, accessoires et fournitures.",
    qualityRisk: "Erreur référence, quantité, couleur, défaut matière.",
    ergoRisk: "Manutention de rouleaux, flexion lombaire, port de charge.",
    kpi: "Conformité réception",
    value: 88,
    body: "Lombaires · épaules · poignets",
  },
  {
    id: "appro",
    step: "Approvisionnement",
    icon: "02",
    control: "Préparation et acheminement des composants vers production.",
    qualityRisk: "Mauvais lot, erreur de préparation, rupture flux.",
    ergoRisk: "Déplacements, torsions, charge cognitive, gestes répétitifs.",
    kpi: "Écarts préparation",
    value: 72,
    body: "Dos · genoux · épaules",
  },
  {
    id: "production",
    step: "Production",
    icon: "03",
    control: "Contrôle en ligne selon fiche opération et exigences client.",
    qualityRisk: "Erreur couture, coupe, repassage, finition ou dimension.",
    ergoRisk: "Cadence élevée, posture contrainte, répétitivité.",
    kpi: "Défauts par poste",
    value: 64,
    body: "Cou · poignets · épaules",
  },
  {
    id: "final",
    step: "Contrôle final",
    icon: "04",
    control: "Inspection produit fini avant emballage et expédition.",
    qualityRisk: "Défaut esthétique, dimensionnel ou fonctionnel.",
    ergoRisk: "Fatigue visuelle, station debout, flexion cervicale.",
    kpi: "Taux retouche/rebut",
    value: 58,
    body: "Cou · yeux · lombaires",
  },
  {
    id: "nc",
    step: "Non-conformité",
    icon: "05",
    control: "Isolement, fiche NC, analyse cause racine et correction.",
    qualityRisk: "Retouche, rebut, retard, réclamation client.",
    ergoRisk: "Reprise de travail, surcharge, stress, gestes supplémentaires.",
    kpi: "NC ouvertes",
    value: 79,
    body: "Charge globale · stress · fatigue",
  },
];

const defectLinks = [
  {
    defect: "Dimension incorrecte",
    station: "Coupe textile",
    cause: "Table basse, mesure sous contrainte, tissu lourd.",
    segment: "Dos · épaules",
    score: 86,
    action: "Réglage hauteur table + aide au positionnement tissu.",
  },
  {
    defect: "Couture irrégulière",
    station: "Piquage / assemblage",
    cause: "Poignet dévié, cadence élevée, fatigue fine.",
    segment: "Poignet · doigts · cou",
    score: 82,
    action: "Support avant-bras + micro-pauses + contrôle cadence.",
  },
  {
    defect: "Plis / finition non conforme",
    station: "Finition rideaux",
    cause: "Répétitivité, précision élevée, posture statique.",
    segment: "Main · épaule",
    score: 76,
    action: "Rotation poste + gabarit + standard visuel.",
  },
  {
    defect: "Défaut repassage",
    station: "Repassage",
    cause: "Station debout prolongée, gestes amples, température.",
    segment: "Épaules · lombaires",
    score: 81,
    action: "Tapis antifatigue + alternance + hauteur adaptée.",
  },
  {
    defect: "Retouche répétée",
    station: "Tous postes",
    cause: "Défaut amont, pression délai, contrôle tardif.",
    segment: "Fatigue globale",
    score: 89,
    action: "QRQC amont + contrôle intermédiaire + feedback opératrice.",
  },
];

function riskColor(score) {
  if (score >= 80) return C.red;
  if (score >= 65) return C.amber;
  return C.green;
}

function Gauge({ value = 0, label }) {
  const radius = 42;
  const stroke = 10;
  const normalized = radius - stroke * 0.5;
  const circumference = normalized * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <svg width="105" height="105" viewBox="0 0 105 105">
        <circle
          cx="52.5"
          cy="52.5"
          r={normalized}
          fill="transparent"
          stroke="rgba(148,163,184,.18)"
          strokeWidth={stroke}
        />
        <circle
          cx="52.5"
          cy="52.5"
          r={normalized}
          fill="transparent"
          stroke={riskColor(value)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          transform="rotate(-90 52.5 52.5)"
        />
        <text x="52.5" y="49" textAnchor="middle" fill={C.text} fontSize="20" fontWeight="900">
          {value}
        </text>
        <text x="52.5" y="67" textAnchor="middle" fill={C.muted} fontSize="10">
          /100
        </text>
      </svg>
      <div>
        <div style={{ color: C.text, fontWeight: 900 }}>{label}</div>
        <div style={{ color: C.muted, fontSize: 12 }}>Indice qualité-ergo calculé</div>
      </div>
    </div>
  );
}

function FlowDiagram({ selected, setSelected }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 26,
        padding: 18,
        background:
          "radial-gradient(circle at 20% 20%, rgba(56,189,248,.16), transparent 35%), rgba(15,23,42,.72)",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
        {qualityFlow.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            style={{
              minWidth: 220,
              textAlign: "left",
              border: `1px solid ${selected.id === item.id ? C.cyan : C.line}`,
              background:
                selected.id === item.id
                  ? "linear-gradient(135deg, rgba(56,189,248,.20), rgba(99,102,241,.16))"
                  : "rgba(2,6,23,.44)",
              color: C.text,
              borderRadius: 22,
              padding: 16,
              cursor: "pointer",
              boxShadow:
                selected.id === item.id
                  ? "0 18px 50px rgba(56,189,248,.14)"
                  : "none",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 14,
                display: "grid",
                placeItems: "center",
                background: "linear-gradient(135deg,#38bdf8,#6366f1)",
                fontWeight: 950,
                marginBottom: 12,
              }}
            >
              {item.icon}
            </div>
            <h3 style={{ margin: 0, fontSize: 18 }}>{item.step}</h3>
            <p style={{ color: C.muted, fontSize: 12, lineHeight: 1.55 }}>{item.control}</p>
            <div style={{ height: 8, background: "rgba(148,163,184,.16)", borderRadius: 99 }}>
              <div
                style={{
                  height: "100%",
                  width: `${item.value}%`,
                  background: riskColor(item.value),
                  borderRadius: 99,
                }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function IshikawaSvg() {
  const labels = [
    ["Main-d’œuvre", 120, 56],
    ["Méthode", 260, 42],
    ["Machine", 400, 56],
    ["Matière", 130, 188],
    ["Milieu", 280, 206],
    ["Mesure", 430, 188],
  ];

  return (
    <svg viewBox="0 0 620 270" style={{ width: "100%", height: 260 }}>
      <defs>
        <linearGradient id="bone" x1="0" x2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      <line x1="55" y1="135" x2="500" y2="135" stroke="url(#bone)" strokeWidth="5" strokeLinecap="round" />
      <polygon points="500,95 585,135 500,175" fill="rgba(239,68,68,.18)" stroke="#ef4444" strokeWidth="2" />
      <text x="515" y="128" fill="#f8fafc" fontWeight="900" fontSize="13">Défaut qualité</text>
      <text x="515" y="146" fill="#94a3b8" fontSize="11">+ risque TMS</text>

      {[95, 235, 375].map((x, i) => (
        <g key={`top-${x}`}>
          <line x1={x} y1="135" x2={x + 70} y2="64" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <circle cx={x + 70} cy="64" r="5" fill="#38bdf8" />
        </g>
      ))}

      {[100, 250, 400].map((x) => (
        <g key={`bottom-${x}`}>
          <line x1={x} y1="135" x2={x + 70} y2="205" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
          <circle cx={x + 70} cy="205" r="5" fill="#a855f7" />
        </g>
      ))}

      {labels.map(([label, x, y]) => (
        <g key={label}>
          <rect x={x - 58} y={y - 18} width="116" height="34" rx="12" fill="rgba(15,23,42,.86)" stroke="rgba(148,163,184,.32)" />
          <text x={x} y={y + 4} textAnchor="middle" fill="#f8fafc" fontWeight="800" fontSize="12">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function exportJson(payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `quality-ergo-sbm-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function QualityErgonomicsModule() {
  const [selected, setSelected] = useState(qualityFlow[0]);
  const [form, setForm] = useState({
    station: "Coupe textile",
    defect_type: "Dimension incorrecte",
    severity: "high",
    ergonomic_link: "Flexion tronc + manutention tissu",
    body_segment: "Lombaires / épaules",
    corrective_action: "Réglage hauteur table + contrôle intermédiaire",
  });
  const [status, setStatus] = useState("");

  const globalScore = useMemo(() => {
    return Math.round(
      defectLinks.reduce((sum, item) => sum + item.score, 0) / defectLinks.length
    );
  }, []);

  async function submitNC() {
    setStatus("Envoi vers backend...");
    const payload = {
      nc_code: `NC-ERG-${Date.now()}`,
      station: form.station,
      operator_name: "Opératrice SBM",
      product_reference: "Rideau / voilage sur-mesure",
      defect_type: form.defect_type,
      defect_description: `Défaut ${form.defect_type} relié à ${form.ergonomic_link}`,
      severity: form.severity,
      detected_at_step: selected.step,
      ergonomic_link: form.ergonomic_link,
      body_segment: form.body_segment,
      reba_score: 7.8,
      rula_score: 6.4,
      ocra_score: 3.5,
      prescribed_real_gap: "Écart prescrit/réel probable : posture, cadence, contrôle intermédiaire",
      root_cause: "Méthode + milieu + charge biomécanique",
      corrective_action: form.corrective_action,
    };

    try {
      const res = await fetch(`${API_BASE}/api/v1/quality-ergo/nonconformities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setStatus(`OK: NC créée #${data?.data?.id || ""}`);
    } catch (error) {
      setStatus(`Backend non disponible. Export local possible. Détail: ${error.message}`);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 26,
        background:
          "radial-gradient(circle at top left, rgba(56,189,248,.22), transparent 30%), radial-gradient(circle at top right, rgba(168,85,247,.18), transparent 32%), #07111f",
        color: C.text,
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      }}
    >
      <section
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 34,
          padding: 26,
          background: "linear-gradient(135deg, rgba(15,23,42,.88), rgba(2,6,23,.82))",
          boxShadow: "0 30px 90px rgba(0,0,0,.38)",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(280px,.6fr)", gap: 18 }}>
          <div>
            <div style={{ color: C.cyan, fontWeight: 900, letterSpacing: ".16em", fontSize: 12 }}>
              SBM TUNISIE · QUALITÉ PRODUIT · ERGONOMIE INTÉGRÉE
            </div>
            <h1 style={{ fontSize: "clamp(32px, 5vw, 58px)", lineHeight: 1.02, margin: "12px 0" }}>
              Quality Ergonomics Intelligence
            </h1>
            <p style={{ color: C.muted, fontSize: 16, lineHeight: 1.7, maxWidth: 880 }}>
              Digitalisation du manuel qualité produit SBM : réception, approvisionnement,
              production, contrôle final, non-conformités, QRQC, causes racines et lien direct
              avec les risques TMS, les écarts prescrit/réel et les actions de prévention.
            </p>
          </div>

          <div
            style={{
              border: `1px solid ${C.line}`,
              borderRadius: 26,
              padding: 18,
              background: "rgba(2,6,23,.44)",
            }}
          >
            <Gauge value={globalScore} label="Risque Qualité-Ergo" />
            <button
              type="button"
              onClick={() =>
                exportJson({
                  generated_at: new Date().toISOString(),
                  module: "Quality Ergonomics Intelligence",
                  qualityFlow,
                  defectLinks,
                  selected,
                  form,
                })
              }
              style={{
                width: "100%",
                marginTop: 12,
                border: 0,
                borderRadius: 16,
                padding: "12px 14px",
                color: "white",
                fontWeight: 900,
                cursor: "pointer",
                background: "linear-gradient(135deg,#38bdf8,#6366f1)",
              }}
            >
              Export JSON
            </button>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 18 }}>
        <FlowDiagram selected={selected} setSelected={setSelected} />
      </section>

      <section
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) minmax(340px,.8fr)",
          gap: 18,
        }}
      >
        <article
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 28,
            padding: 22,
            background: C.panel,
          }}
        >
          <h2 style={{ marginTop: 0 }}>Étape active : {selected.step}</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {[
              ["Contrôle", selected.control],
              ["Risque qualité", selected.qualityRisk],
              ["Risque ergonomique", selected.ergoRisk],
              ["Segment exposé", selected.body],
              ["KPI", selected.kpi],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 18,
                  padding: 14,
                  background: "rgba(2,6,23,.34)",
                }}
              >
                <div style={{ color: C.cyan, fontWeight: 900, fontSize: 12 }}>{k}</div>
                <div style={{ marginTop: 5 }}>{v}</div>
              </div>
            ))}
          </div>
        </article>

        <article
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 28,
            padding: 22,
            background: C.panel,
          }}
        >
          <h2 style={{ marginTop: 0 }}>Ishikawa 5M · Cause racine</h2>
          <IshikawaSvg />
        </article>
      </section>

      <section
        style={{
          marginTop: 18,
          border: `1px solid ${C.line}`,
          borderRadius: 28,
          padding: 22,
          background: C.panel,
        }}
      >
        <h2 style={{ marginTop: 0 }}>Cartographie défaut qualité ↔ risque TMS</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 14 }}>
          {defectLinks.map((item) => (
            <article
              key={item.defect}
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 22,
                padding: 16,
                background: "rgba(2,6,23,.38)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <h3 style={{ margin: 0 }}>{item.defect}</h3>
                <strong style={{ color: riskColor(item.score) }}>{item.score}</strong>
              </div>
              <p style={{ color: C.muted, lineHeight: 1.55 }}>
                <strong style={{ color: C.text }}>Poste :</strong> {item.station}<br />
                <strong style={{ color: C.text }}>Cause :</strong> {item.cause}<br />
                <strong style={{ color: C.text }}>Segment :</strong> {item.segment}
              </p>
              <div style={{ color: C.green, fontWeight: 800 }}>{item.action}</div>
            </article>
          ))}
        </div>
      </section>

      <section
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
          gap: 18,
        }}
      >
        <article
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 28,
            padding: 22,
            background: C.panel,
          }}
        >
          <h2 style={{ marginTop: 0 }}>Créer une NC Qualité-Ergo</h2>

          {[
            ["station", "Poste"],
            ["defect_type", "Défaut qualité"],
            ["ergonomic_link", "Lien ergonomique"],
            ["body_segment", "Segment corporel"],
            ["corrective_action", "Action corrective"],
          ].map(([key, label]) => (
            <label key={key} style={{ display: "block", marginBottom: 12 }}>
              <div style={{ color: C.muted, fontSize: 12, marginBottom: 6 }}>{label}</div>
              <input
                value={form[key]}
                onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  border: `1px solid ${C.line}`,
                  borderRadius: 14,
                  padding: "12px 14px",
                  color: C.text,
                  background: "rgba(2,6,23,.52)",
                  outline: "none",
                }}
              />
            </label>
          ))}

          <button
            type="button"
            onClick={submitNC}
            style={{
              border: 0,
              borderRadius: 16,
              padding: "13px 16px",
              color: "white",
              fontWeight: 900,
              cursor: "pointer",
              background: "linear-gradient(135deg,#22c55e,#38bdf8)",
            }}
          >
            Envoyer NC vers backend
          </button>

          <div style={{ marginTop: 12, color: status.includes("OK") ? C.green : C.amber }}>
            {status}
          </div>
        </article>

        <article
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 28,
            padding: 22,
            background: C.panel,
          }}
        >
          <h2 style={{ marginTop: 0 }}>QRQC Ergonomique</h2>
          {[
            "Détection : défaut qualité + pic TMS + écart prescrit/réel",
            "Qualification : poste, gravité, segment corporel, opératrice",
            "Analyse : 5 Pourquoi + Ishikawa 5M",
            "Action immédiate : correction poste, méthode, contrôle intermédiaire",
            "Standardisation : fiche poste, standard ergonomique, formation",
            "Vérification : baisse REBA/RULA, baisse NC, baisse retouches",
          ].map((txt, i) => (
            <div
              key={txt}
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                borderBottom: i < 5 ? `1px solid ${C.line}` : "none",
                padding: "12px 0",
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 12,
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg,#38bdf8,#a855f7)",
                  fontWeight: 900,
                }}
              >
                {i + 1}
              </div>
              <div style={{ lineHeight: 1.55 }}>{txt}</div>
            </div>
          ))}
        </article>
      </section>
    </main>
  );
}
