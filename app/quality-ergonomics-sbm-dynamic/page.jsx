"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";

const C = {
  bg: "#07111F",
  paper: "#FFFFFF",
  soft: "#F7F9FC",
  ink: "#101828",
  muted: "#667085",
  line: "#D8DEE8",
  accent: "#B7E300",
  accentDark: "#6F8F00",
  green: "#16A34A",
  yellow: "#CA8A04",
  orange: "#EA580C",
  red: "#DC2626",
  blue: "#2563EB",
  cyan: "#0891B2"
};

const WORKSTATIONS = [
  {
    name: "Coupe textile",
    people: "6 tables / 12 opérateurs",
    score: 88,
    severity: 5,
    frequency: 5,
    exposureMin: 390,
    reworkRate: 18,
    defectsRate: 12,
    confidence: 72,
    priority: "P1",
    issue: "Flexion tronc, grande portée, manutention tissu, variabilité des dimensions.",
    quality: "Risque d’erreurs dimensionnelles, défauts de coupe, retouches.",
    recommendation: "Tables réglables, support matière, aide à la manutention, réduction des portées."
  },
  {
    name: "Piquage / couture",
    people: "6 machines / 6 opérateurs",
    score: 74,
    severity: 4,
    frequency: 4,
    exposureMin: 420,
    reworkRate: 14,
    defectsRate: 9,
    confidence: 70,
    priority: "P2",
    issue: "Posture assise prolongée, cou fléchi, gestes fins main-poignet.",
    quality: "Défauts couture, irrégularités, fatigue visuelle.",
    recommendation: "Réglage siège-table, appui avant-bras, éclairage local, cadence soutenable."
  },
  {
    name: "Repassage",
    people: "4 tables / 4 opérateurs",
    score: 86,
    severity: 5,
    frequency: 4,
    exposureMin: 360,
    reworkRate: 16,
    defectsRate: 11,
    confidence: 71,
    priority: "P1",
    issue: "Station debout, chaleur, gestes répétitifs, sollicitation épaules.",
    quality: "Défauts de présentation, plis persistants, baisse vigilance.",
    recommendation: "Ventilation, tapis antifatigue, alternance de tâches, support textile."
  },
  {
    name: "Finition",
    people: "Postes multiples / 8+ opérateurs",
    score: 71,
    severity: 4,
    frequency: 4,
    exposureMin: 410,
    reworkRate: 13,
    defectsRate: 8,
    confidence: 69,
    priority: "P2",
    issue: "Gestes répétitifs fins, attention visuelle, organisation outils.",
    quality: "Défauts accessoires, oublis, rework final.",
    recommendation: "Kitting, poka-yoke visuel, support outillage, standard opératoire."
  }
];

function avg(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

function riskColor(score) {
  if (score >= 81) return C.red;
  if (score >= 61) return C.orange;
  if (score >= 41) return C.yellow;
  return C.green;
}

function statusLabel(score) {
  if (score >= 81) return "Critique";
  if (score >= 61) return "Élevé";
  if (score >= 41) return "Modéré";
  return "Maîtrisé";
}

function priorityFromScore(score) {
  if (score >= 81) return "P1";
  if (score >= 61) return "P2";
  if (score >= 41) return "P3";
  return "P4";
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(Number(n)) ? Number(n) : min));
}

export default function QualityErgonomicsSBMDynamicPage() {
  const [posts, setPosts] = useState(WORKSTATIONS);
  const [priority, setPriority] = useState("ALL");
  const [station, setStation] = useState("ALL");
  const [manual, setManual] = useState({
    name: "Nouveau poste",
    score: 65,
    severity: 3,
    frequency: 3,
    exposureMin: 240,
    reworkRate: 8,
    defectsRate: 6,
    confidence: 80
  });

  const stations = useMemo(() => Array.from(new Set(posts.map((p) => p.name))), [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const okPriority = priority === "ALL" || p.priority === priority;
      const okStation = station === "ALL" || p.name === station;
      return okPriority && okStation;
    });
  }, [posts, priority, station]);

  const metrics = useMemo(() => {
    const averageScore = avg(filteredPosts.map((p) => p.score));
    const critical = filteredPosts.filter((p) => p.score >= 81).length;
    const high = filteredPosts.filter((p) => p.score >= 61).length;
    const rework = avg(filteredPosts.map((p) => p.reworkRate));
    const defects = avg(filteredPosts.map((p) => p.defectsRate));
    const confidence = avg(filteredPosts.map((p) => p.confidence));
    const exposure = filteredPosts.reduce((sum, p) => sum + Number(p.exposureMin || 0), 0);

    return { averageScore, critical, high, rework, defects, confidence, exposure };
  }, [filteredPosts]);

  function addManualMeasure() {
    const score = clamp(manual.score, 0, 100);

    setPosts((prev) => [
      {
        ...manual,
        score,
        severity: clamp(manual.severity, 1, 5),
        frequency: clamp(manual.frequency, 1, 5),
        exposureMin: clamp(manual.exposureMin, 0, 600),
        reworkRate: clamp(manual.reworkRate, 0, 100),
        defectsRate: clamp(manual.defectsRate, 0, 100),
        confidence: clamp(manual.confidence, 0, 100),
        priority: priorityFromScore(score),
        issue: "Mesure terrain ajoutée manuellement.",
        quality: "Impact qualité mesuré ou estimé terrain.",
        recommendation: "Valider par observation vidéo, comparaison avant/après et feedback opérateur."
      },
      ...prev
    ]);
  }

  function exportJson() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            generatedAt: new Date().toISOString(),
            metrics,
            posts: filteredPosts
          },
          null,
          2
        )
      ],
      { type: "application/json" }
    );

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SBM_dynamic_quality_ergonomics_report.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportCsv() {
    const headers = [
      "poste",
      "score",
      "priorite",
      "statut",
      "gravite",
      "frequence",
      "exposition_min",
      "rework_rate",
      "defects_rate",
      "confidence"
    ];

    const rows = filteredPosts.map((p) =>
      [
        p.name,
        p.score,
        p.priority,
        statusLabel(p.score),
        p.severity,
        p.frequency,
        p.exposureMin,
        p.reworkRate,
        p.defectsRate,
        p.confidence
      ].join(";")
    );

    const blob = new Blob([[headers.join(";"), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8"
    });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SBM_dynamic_quality_ergonomics_dataset.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <main style={styles.root}>
      <section style={styles.shell}>
        <div style={styles.hero}>
          <div style={styles.badge}>SBM Tunisie · Dynamic Quality based on Ergonomics</div>

         
          <div style={styles.toolbar}>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} style={styles.input}>
              <option value="ALL">Toutes priorités</option>
              <option value="P1">P1 critique</option>
              <option value="P2">P2 élevé</option>
              <option value="P3">P3 modéré</option>
              <option value="P4">P4 maîtrisé</option>
            </select>

            <select value={station} onChange={(e) => setStation(e.target.value)} style={styles.input}>
              <option value="ALL">Tous les postes</option>
              {stations.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <button type="button" onClick={exportJson} style={styles.button}>Export JSON</button>
            <button type="button" onClick={exportCsv} style={styles.button}>Export CSV</button>
            <button type="button" onClick={() => window.print()} style={styles.primaryButton}>Export PDF</button>
          </div>

          <div style={styles.kpiGrid}>
            <Kpi label="Score composite" value={`${metrics.averageScore}/100`} color={riskColor(metrics.averageScore)} />
            <Kpi label="Postes critiques" value={metrics.critical} color={C.red} />
            <Kpi label="Postes élevés" value={metrics.high} color={C.orange} />
            <Kpi label="Rework moyen" value={`${metrics.rework}%`} color={C.cyan} />
            <Kpi label="Fiabilité moyenne" value={`${metrics.confidence}%`} color={metrics.confidence >= 75 ? C.green : C.orange} />
          </div>
        </div>

        <QualityUnifiedHub />

        <div style={styles.grid}>
          <section style={styles.panel}>
            <h2 style={styles.h2}>Postes mesurables</h2>
            <p style={styles.lead}>
              Chaque poste contient score, priorité, exposition, défauts qualité,
              rework et niveau de confiance.
            </p>

            <div style={styles.postGrid}>
              {filteredPosts.map((p) => (
                <article key={`${p.name}-${p.score}`} style={styles.postCard}>
                  <div style={styles.postHead}>
                    <div>
                      <h3 style={styles.h3}>{p.name}</h3>
                      <span style={styles.muted}>{p.people}</span>
                    </div>
                    <strong style={{ ...styles.score, color: riskColor(p.score) }}>{p.score}</strong>
                  </div>

                  <div style={styles.bar}>
                    <div
                      style={{
                        ...styles.barFill,
                        width: `${p.score}%`,
                        background: riskColor(p.score)
                      }}
                    />
                  </div>

                  <div style={styles.pillRow}>
                    <span style={{ ...styles.pill, color: riskColor(p.score) }}>{p.priority}</span>
                    <span style={styles.pill}>{statusLabel(p.score)}</span>
                    <span style={styles.pill}>Confiance {p.confidence}%</span>
                  </div>

                  <p style={styles.text}>{p.issue}</p>

                  <div style={styles.miniGrid}>
                    <Mini label="Exposition" value={`${p.exposureMin} min`} />
                    <Mini label="Rework" value={`${p.reworkRate}%`} />
                    <Mini label="Défauts" value={`${p.defectsRate}%`} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section style={styles.panel}>
            <h2 style={styles.h2}>Ajouter une mesure terrain</h2>
            <p style={styles.lead}>
              Utilise cette zone pour rendre le rapport réel quand tu mesures un poste
              sans caméra ou sans API.
            </p>

            <div style={styles.formGrid}>
              <Input label="Poste" value={manual.name} onChange={(v) => setManual({ ...manual, name: v })} />
              <Input label="Score" type="number" value={manual.score} onChange={(v) => setManual({ ...manual, score: v })} />
              <Input label="Gravité" type="number" value={manual.severity} onChange={(v) => setManual({ ...manual, severity: v })} />
              <Input label="Fréquence" type="number" value={manual.frequency} onChange={(v) => setManual({ ...manual, frequency: v })} />
              <Input label="Exposition min" type="number" value={manual.exposureMin} onChange={(v) => setManual({ ...manual, exposureMin: v })} />
              <Input label="Rework %" type="number" value={manual.reworkRate} onChange={(v) => setManual({ ...manual, reworkRate: v })} />
              <Input label="Défauts %" type="number" value={manual.defectsRate} onChange={(v) => setManual({ ...manual, defectsRate: v })} />
              <Input label="Confiance %" type="number" value={manual.confidence} onChange={(v) => setManual({ ...manual, confidence: v })} />
            </div>

            <button type="button" onClick={addManualMeasure} style={{ ...styles.primaryButton, marginTop: 14 }}>
              Ajouter mesure terrain
            </button>

            <h2 style={{ ...styles.h2, marginTop: 24 }}>Matrice gravité × fréquence</h2>
            <CriticalityMatrix items={filteredPosts} />
          </section>
        </div>

        <section style={{ ...styles.panel, marginTop: 18 }}>
          <h2 style={styles.h2}>Tableau décisionnel exportable</h2>
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Poste</th>
                  <th>Score</th>
                  <th>Priorité</th>
                  <th>Gravité</th>
                  <th>Fréquence</th>
                  <th>Qualité</th>
                  <th>Recommandation</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.map((p) => (
                  <tr key={`${p.name}-table`}>
                    <td>{p.name}</td>
                    <td style={{ color: riskColor(p.score), fontWeight: 950 }}>{p.score}/100</td>
                    <td>{p.priority}</td>
                    <td>{p.severity}/5</td>
                    <td>{p.frequency}/5</td>
                    <td>{p.quality}</td>
                    <td>{p.recommendation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}


const HUB_C = {
  bg: "#07111F",
  panel: "rgba(255,255,255,.07)",
  panelStrong: "rgba(255,255,255,.11)",
  line: "rgba(255,255,255,.14)",
  text: "#F8FAFC",
  muted: "rgba(226,232,240,.74)",
  soft: "rgba(226,232,240,.56)",
  lime: "#B7FF39",
  cyan: "#38BDF8",
  violet: "#A78BFA",
  amber: "#FACC15",
  red: "#FB7185"
};

const QUALITY_HUB_PRIMARY = [
  {
    title: "Cockpit qualité canonique",
    href: "/quality-ergonomics-sbm",
    tag: "Principal",
    color: HUB_C.lime,
    description:
      "Module central pour QRQC, non-conformités, preuve terrain, actions correctives et lecture qualité × TMS."
  },
  {
    title: "Gouvernance qualité",
    href: "/quality-governance-intelligence",
    tag: "Pilotage",
    color: HUB_C.cyan,
    description:
      "Vision gouvernance, parties prenantes, communication, change control et structuration décisionnelle."
  },
  {
    title: "Rapport gouvernance",
    href: "/quality-governance-report",
    tag: "Rapport",
    color: HUB_C.violet,
    description:
      "Support formalisé pour le reporting gouvernance et la communication managériale."
  },
  {
    title: "Rapport dynamique actuel",
    href: "/quality-ergonomics-sbm-dynamic",
    tag: "Dynamique",
    color: HUB_C.amber,
    description:
      "Page actuelle avec indicateurs mesurables, filtres, matrice gravité × fréquence, export CSV/JSON/PDF."
  }
];

const QUALITY_HUB_REPORTS = [
  {
    title: "Rapport détaillé SBM",
    href: "/quality-ergonomics-sbm-report",
    note: "Version détaillée orientée diagnostic poste, qualité et prévention."
  },
 
  {
    title: "Rapport dynamique mesurable",
    href: "/quality-ergonomics-sbm-dynamic",
    note: "Version vivante avec score composite, exposition, rework, défauts, confiance et export BI."
  }
];

const QUALITY_HUB_LEGACY = [
  "Les routes /quality-ergonomics et /quality-ergo-premium peuvent rester comme variantes historiques, mais le hub donne une entrée plus claire.",
  "La route /quality-v9 peut rester accessible comme ancienne version expérimentale.",
  "Le hub qualité réduit les doublons de navigation et rend le parcours plus cohérent pour les encadrants."
];

function QualityUnifiedHub() {
  return (
    <section
      style={{
        marginTop: 18,
        border: `1px solid ${HUB_C.line}`,
        borderRadius: 30,
        padding: 22,
        background:
          "radial-gradient(circle at 10% 0%, rgba(183,255,57,.13), transparent 28%), radial-gradient(circle at 92% 8%, rgba(56,189,248,.11), transparent 32%), linear-gradient(135deg,#07111F,#10151F 68%)",
        color: HUB_C.text,
        boxShadow: "0 24px 90px rgba(0,0,0,.28)"
      }}
    >
      <div style={{ color: HUB_C.lime, fontSize: 12, fontWeight: 900, letterSpacing: ".16em", textTransform: "uppercase" }}>
        ErgoAI TMS · Qualité unifiée
      </div>

      <h2
        style={{
          margin: "12px 0 10px",
          fontSize: "clamp(28px, 4vw, 52px)",
          lineHeight: 0.96,
          letterSpacing: -2,
          color: HUB_C.text
        }}
      >
        Une entrée unique pour la qualité, les rapports et la gouvernance
      </h2>

      <p style={{ maxWidth: 980, color: HUB_C.muted, fontSize: 15, lineHeight: 1.7 }}>
        Cette section organise le parcours qualité du projet : cockpit opérationnel,
        rapport dynamique mesurable, rapports formels et gouvernance. Elle évite les routes
        concurrentes et rend la navigation plus claire pour les encadrants, HSE, qualité et production.
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
        <span style={qualityHubPill(HUB_C.lime)}>Route canonique</span>
        <span style={qualityHubPill(HUB_C.cyan)}>Navigation unifiée</span>
        <span style={qualityHubPill(HUB_C.amber)}>Rapports mesurables</span>
        <span style={qualityHubPill(HUB_C.violet)}>Gouvernance</span>
      </div>

      <div
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14
        }}
      >
        {QUALITY_HUB_PRIMARY.map((area) => (
          <QualityHubCard key={area.href} area={area} />
        ))}
      </div>

      <div
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.2fr) minmax(280px, .8fr)",
          gap: 14
        }}
      >
        <div
          style={{
            border: `1px solid ${HUB_C.line}`,
            borderRadius: 24,
            padding: 18,
            background: HUB_C.panel
          }}
        >
          <div style={{ color: HUB_C.cyan, fontSize: 12, fontWeight: 900, letterSpacing: ".14em", textTransform: "uppercase" }}>
            Rapports rattachés
          </div>

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {QUALITY_HUB_REPORTS.map((report) => (
              <Link
                key={report.href}
                href={report.href}
                style={{
                  textDecoration: "none",
                  color: HUB_C.text,
                  border: `1px solid ${HUB_C.line}`,
                  borderRadius: 18,
                  padding: 14,
                  background: "rgba(255,255,255,.04)",
                  display: "block"
                }}
              >
                <strong style={{ display: "block", fontSize: 17 }}>{report.title}</strong>
                <span style={{ display: "block", marginTop: 7, color: HUB_C.muted, lineHeight: 1.6 }}>
                  {report.note}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div
          style={{
            border: `1px solid ${HUB_C.line}`,
            borderRadius: 24,
            padding: 18,
            background: HUB_C.panelStrong
          }}
        >
          <div style={{ color: HUB_C.amber, fontSize: 12, fontWeight: 900, letterSpacing: ".14em", textTransform: "uppercase" }}>
            Audit de doublons
          </div>

          <ul style={{ margin: "12px 0 0", paddingLeft: 18, color: HUB_C.muted, lineHeight: 1.75 }}>
            {QUALITY_HUB_LEGACY.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div
            style={{
              marginTop: 16,
              border: `1px solid ${HUB_C.line}`,
              borderRadius: 18,
              padding: 14,
              background: "rgba(255,255,255,.035)"
            }}
          >
            <strong style={{ display: "block", color: HUB_C.text }}>Parcours recommandé</strong>
            <span style={{ display: "block", marginTop: 8, color: HUB_C.soft, lineHeight: 1.65 }}>
              Commencer par la page dynamique pour mesurer, puis ouvrir le cockpit qualité,
              les rapports ou la gouvernance selon le besoin.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function QualityHubCard({ area }) {
  return (
    <Link
      href={area.href}
      style={{
        border: `1px solid ${HUB_C.line}`,
        borderRadius: 24,
        padding: 18,
        background: "linear-gradient(145deg, rgba(255,255,255,.10), rgba(255,255,255,.05))",
        boxShadow: "0 24px 70px rgba(0,0,0,.24)",
        position: "relative",
        overflow: "hidden",
        minWidth: 0,
        textDecoration: "none",
        color: HUB_C.text,
        display: "block"
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at top right, ${qualityHexToRgba(area.color, 0.22)}, transparent 34%)`
        }}
      />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={qualityHubPill(area.color)}>{area.tag}</div>
        <h3 style={{ margin: "14px 0 10px", fontSize: 22, color: HUB_C.text }}>{area.title}</h3>
        <p style={{ margin: 0, color: HUB_C.muted, lineHeight: 1.65 }}>{area.description}</p>
      </div>
    </Link>
  );
}

function qualityHubPill(color) {
  return {
    display: "inline-flex",
    alignItems: "center",
    border: `1px solid ${qualityHexToRgba(color, 0.4)}`,
    color,
    background: qualityHexToRgba(color, 0.12),
    borderRadius: 999,
    padding: "8px 12px",
    fontSize: 12,
    fontWeight: 900,
    letterSpacing: ".08em",
    textTransform: "uppercase"
  };
}

function qualityHexToRgba(hex, alpha) {
  const safe = hex.replace("#", "");
  const normalized = safe.length === 3 ? safe.split("").map((part) => part + part).join("") : safe;
  const value = Number.parseInt(normalized, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function Kpi({ label, value, color }) {
  return (
    <article style={styles.kpi}>
      <span style={styles.kpiLabel}>{label}</span>
      <strong style={{ ...styles.kpiValue, color }}>{value}</strong>
    </article>
  );
}

function Mini({ label, value }) {
  return (
    <div style={styles.mini}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={styles.input}
      />
    </label>
  );
}

function CriticalityMatrix({ items }) {
  return (
    <div style={styles.matrix}>
      <svg viewBox="0 0 455 430" width="100%" height="100%">
        {[1, 2, 3, 4, 5].map((f) =>
          [1, 2, 3, 4, 5].map((s) => {
            const level = f * s;
            let fill = "#DCFCE7";
            if (level >= 16) fill = "#FEE2E2";
            else if (level >= 10) fill = "#FFEDD5";
            else if (level >= 6) fill = "#FEF3C7";

            return (
              <rect
                key={`${f}-${s}`}
                x={86 + (f - 1) * 64}
                y={42 + (5 - s) * 64}
                width="64"
                height="64"
                fill={fill}
                stroke="#D8DEE8"
              />
            );
          })
        )}

        <text x="174" y="24" fill="#101828" fontSize="13" fontWeight="900">Fréquence →</text>
        <text x="22" y="242" transform="rotate(-90 22 242)" fill="#101828" fontSize="13" fontWeight="900">
          Gravité →
        </text>

        {items.map((item, index) => {
          const cx = 86 + (clamp(item.frequency, 1, 5) - 1) * 64 + 32;
          const cy = 42 + (5 - clamp(item.severity, 1, 5)) * 64 + 32;
          return (
            <g key={`${item.name}-${index}`}>
              <circle cx={cx} cy={cy} r="18" fill={riskColor(item.score)} />
              <text x={cx} y={cy + 4} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="950">
                {item.name.slice(0, 3).toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    padding: 24,
    background:
      "radial-gradient(circle at top left, rgba(183,227,0,.18), transparent 30%), linear-gradient(135deg, #07111F, #0F172A)",
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    color: C.ink
  },
  shell: {
    maxWidth: 1320,
    margin: "0 auto"
  },
  hero: {
    borderRadius: 32,
    padding: 28,
    background: "linear-gradient(135deg, rgba(255,255,255,.96), rgba(247,249,252,.92))",
    boxShadow: "0 28px 90px rgba(0,0,0,.34)"
  },
  badge: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(183,227,0,.16)",
    color: C.accentDark,
    border: "1px solid rgba(183,227,0,.40)",
    fontSize: 12,
    fontWeight: 950,
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  title: {
    margin: "18px 0 10px",
    maxWidth: 980,
    fontSize: 68,
    lineHeight: 0.92,
    letterSpacing: -4,
    color: "#0B1220"
  },
  subtitle: {
    maxWidth: 900,
    margin: 0,
    color: C.muted,
    fontSize: 18,
    lineHeight: 1.55
  },
  toolbar: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 22
  },
  input: {
    border: `1px solid ${C.line}`,
    borderRadius: 14,
    padding: "10px 12px",
    background: "#FFFFFF",
    color: C.ink,
    fontWeight: 800
  },
  button: {
    border: `1px solid ${C.line}`,
    borderRadius: 14,
    padding: "10px 13px",
    background: "#FFFFFF",
    color: C.ink,
    fontWeight: 950,
    cursor: "pointer"
  },
  primaryButton: {
    border: `1px solid ${C.accentDark}`,
    borderRadius: 14,
    padding: "10px 13px",
    background: C.accent,
    color: "#0B1220",
    fontWeight: 950,
    cursor: "pointer"
  },
  kpiGrid: {
    marginTop: 18,
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    gap: 12
  },
  kpi: {
    border: `1px solid ${C.line}`,
    borderRadius: 22,
    background: "#FFFFFF",
    padding: 16
  },
  kpiLabel: {
    display: "block",
    color: C.muted,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.9,
    fontWeight: 950,
    marginBottom: 8
  },
  kpiValue: {
    display: "block",
    fontSize: 30,
    lineHeight: 1
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1.15fr .85fr",
    gap: 16,
    marginTop: 18
  },
  panel: {
    border: `1px solid ${C.line}`,
    borderRadius: 26,
    background: "rgba(255,255,255,.96)",
    padding: 18,
    boxShadow: "0 20px 70px rgba(0,0,0,.18)"
  },
  h2: {
    margin: "0 0 6px",
    color: "#0B1220",
    letterSpacing: -1
  },
  h3: {
    margin: 0,
    color: "#0B1220",
    fontSize: 17
  },
  lead: {
    margin: "0 0 14px",
    color: C.muted,
    lineHeight: 1.5
  },
  postGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12
  },
  postCard: {
    border: `1px solid ${C.line}`,
    borderRadius: 22,
    padding: 15,
    background: "#FFFFFF"
  },
  postHead: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start"
  },
  muted: {
    display: "block",
    color: C.muted,
    marginTop: 4
  },
  score: {
    fontSize: 28,
    fontWeight: 1000,
    lineHeight: 1
  },
  bar: {
    margin: "12px 0",
    height: 10,
    borderRadius: 999,
    background: "#E8EDF3",
    overflow: "hidden"
  },
  barFill: {
    height: "100%",
    borderRadius: 999
  },
  pillRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap"
  },
  pill: {
    display: "inline-flex",
    padding: "5px 9px",
    borderRadius: 999,
    border: `1px solid ${C.line}`,
    fontSize: 11,
    fontWeight: 950,
    background: "#FFFFFF"
  },
  text: {
    color: C.muted,
    lineHeight: 1.5
  },
  miniGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 8,
    marginTop: 12
  },
  mini: {
    border: `1px solid ${C.line}`,
    borderRadius: 14,
    padding: 8,
    background: C.soft
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 10,
    marginTop: 12
  },
  label: {
    display: "grid",
    gap: 6,
    color: C.muted,
    fontSize: 11,
    fontWeight: 900,
    textTransform: "uppercase"
  },
  matrix: {
    border: `1px solid ${C.line}`,
    borderRadius: 20,
    background: "#FFFFFF",
    marginTop: 12,
    overflow: "hidden"
  },
  tableWrap: {
    overflow: "auto",
    border: `1px solid ${C.line}`,
    borderRadius: 20,
    marginTop: 14
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13
  }
};