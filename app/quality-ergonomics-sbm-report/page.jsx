"use client";

import React, { useMemo, useState } from "react";
import useSharedLiveAnalysis from "../../src/hooks/useSharedLiveAnalysis";

const C = {
  ink: "#101828",
  muted: "#667085",
  soft: "#F7F9FC",
  paper: "#FFFFFF",
  line: "#D8DEE8",
  accent: "#B7E300",
  accentDark: "#6F8F00",
  cyan: "#0891B2",
  blue: "#2563EB",
  green: "#16A34A",
  yellow: "#CA8A04",
  orange: "#EA580C",
  red: "#DC2626",
  violet: "#7C3AED",
  charcoal: "#0B1220",
};

const BASE_POSTS = [
  {
    name: "Coupe textile",
    people: "6 tables / 12 opérateurs",
    score: 88,
    severity: 5,
    frequency: 5,
    exposureMin: 390,
    reworkRate: 18,
    defectsRate: 12,
    confidence: 76,
    priority: "P1",
    issue: "Flexion tronc, grande portée, manutention tissu, variabilité des dimensions.",
    quality: "Erreurs dimensionnelles, défauts de coupe, tension matière, reprises.",
    recommendation: "Tables réglables, supports matière, aide à la manutention, réduction des portées.",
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
    confidence: 72,
    priority: "P2",
    issue: "Posture assise prolongée, cou fléchi, gestes fins main-poignet.",
    quality: "Défauts couture, irrégularités, fatigue visuelle, baisse de précision.",
    recommendation: "Réglage siège-table, appui avant-bras, éclairage local, cadence soutenable.",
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
    confidence: 74,
    priority: "P1",
    issue: "Station debout, chaleur, gestes répétitifs, surcharge épaules.",
    quality: "Défauts de présentation, plis persistants, baisse de vigilance.",
    recommendation: "Ventilation, tapis antifatigue, support textile, alternance des tâches.",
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
    confidence: 70,
    priority: "P2",
    issue: "Gestes répétitifs fins, attention visuelle soutenue, organisation outils.",
    quality: "Défauts accessoires, oublis, reprise finale.",
    recommendation: "Kitting, poka-yoke visuel, standard opératoire, support outillage.",
  },
  {
    name: "Contrôle qualité",
    people: "3 tables / 2 opérateurs",
    score: 62,
    severity: 3,
    frequency: 4,
    exposureMin: 330,
    reworkRate: 10,
    defectsRate: 7,
    confidence: 68,
    priority: "P2",
    issue: "Fatigue visuelle, attention soutenue, détection tardive des défauts.",
    quality: "Non-conformités détectées trop tard, surcharge aval.",
    recommendation: "Contrôle distribué, référentiel visuel, éclairage orienté.",
  },
  {
    name: "Emballage",
    people: "1 machine / 1 opérateur",
    score: 67,
    severity: 3,
    frequency: 4,
    exposureMin: 300,
    reworkRate: 9,
    defectsRate: 6,
    confidence: 69,
    priority: "P2",
    issue: "Rotation tronc, gestes répétitifs, hauteur de prise.",
    quality: "Erreur d’étiquetage, présentation finale non conforme.",
    recommendation: "Organisation 5S, hauteur de prise optimale, séquençage de sortie.",
  },
];

const PRESCRIT_REEL = [
  {
    dimension: "Cycle opératoire",
    prescrit: "Séquence standard, temps cible, ordre de tâches défini.",
    reel: "Variabilité selon tissu et dimensions, ajustements fréquents.",
    impact: "Instabilité qualité, allongement du cycle, surcharge cognitive.",
  },
  {
    dimension: "Cadence",
    prescrit: "Cadence soutenable et lissée.",
    reel: "Pics de charge, micro-rattrapage, accélérations ponctuelles.",
    impact: "Défauts, fatigue, crispation gestuelle, baisse de maîtrise.",
  },
  {
    dimension: "Portée / accessibilité",
    prescrit: "Zone de prise proche et dégagée.",
    reel: "Portées longues, obstacles, manutention non anticipée.",
    impact: "Flexion tronc, perte de précision, temps additionnel.",
  },
  {
    dimension: "Posture",
    prescrit: "Réglages adaptés, posture neutre.",
    reel: "Compensations posturales selon matière et configuration.",
    impact: "Charge biomécanique, fatigue, TMS, variabilité de geste.",
  },
  {
    dimension: "Contrôle qualité",
    prescrit: "Contrôle intégré dans le flux.",
    reel: "Détection souvent concentrée en aval.",
    impact: "Accumulation de non-conformités, rework, saturation finale.",
  },
];

const STANDARDS = [
  ["ISO 6385", "Principes ergonomiques dans la conception des systèmes de travail."],
  ["ISO 11226", "Évaluation des postures statiques."],
  ["ISO 11228", "Manutention manuelle et contraintes physiques."],
  ["RULA", "Membres supérieurs, cou et tronc."],
  ["REBA", "Évaluation posturale globale du corps."],
  ["OCRA", "Répétitivité des membres supérieurs."],
  ["NIOSH", "Levage et manutention."],
  ["OWAS", "Classification des postures de travail."],
  ["Nordic", "Suivi des symptômes TMS."],
  ["Karasek", "Dimension psychosociale du travail."],
];

const ROADMAP = [
  ["1", "Diagnostic terrain", "Observation vidéo, scores de risque, mesures d’ambiance, validation des postes critiques."],
  ["2", "Pilotes d’aménagement", "Tables réglables, supports, éclairage, tapis antifatigue, contrôle distribué."],
  ["3", "Standardisation", "Fiches visuelles, formation, feedback opérateur, validation terrain."],
  ["4", "Pilotage durable", "KPI qualité × ergonomie, rework, défauts, revues mensuelles, capitalisation."],
];

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function avg(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length);
}

function scoreColor(score) {
  if (score >= 81) return C.red;
  if (score >= 61) return C.orange;
  if (score >= 41) return C.yellow;
  return C.green;
}

function riskLabel(score) {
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

function normalizePost(item, index = 0) {
  const score = clamp(item.score ?? item.composite ?? item.risk_score ?? 0, 0, 100);

  return {
    name: item.name ?? item.station ?? item.poste ?? `Poste ${index + 1}`,
    people: item.people ?? item.org ?? item.operators ?? "Organisation à confirmer",
    score,
    severity: clamp(item.severity ?? Math.ceil(score / 20), 1, 5),
    frequency: clamp(item.frequency ?? Math.ceil(score / 22), 1, 5),
    exposureMin: clamp(item.exposureMin ?? item.exposure_minutes ?? 0, 0, 600),
    reworkRate: clamp(item.reworkRate ?? item.rework_rate ?? 0, 0, 100),
    defectsRate: clamp(item.defectsRate ?? item.defects_rate ?? 0, 0, 100),
    confidence: clamp(item.confidence ?? item.ai_confidence ?? 70, 0, 100),
    priority: item.priority ?? priorityFromScore(score),
    issue: item.issue ?? item.risk ?? "Risque ergonomique détecté.",
    quality: item.quality ?? "Impact qualité à confirmer par observation terrain.",
    recommendation: item.recommendation ?? item.action ?? "Analyser, mesurer avant/après, valider avec les opérateurs.",
  };
}

export default function QualityErgonomicsSBMUnifiedReportPage() {
  const live = useSharedLiveAnalysis();

  const [logoUrl, setLogoUrl] = useState("");
  const [priority, setPriority] = useState("ALL");
  const [station, setStation] = useState("ALL");
  const [viewMode, setViewMode] = useState("executive");

  const livePosts = useMemo(() => {
    const raw = live?.posts?.length
      ? live.posts
      : live?.workstations?.length
        ? live.workstations
        : [];

    return raw.map(normalizePost);
  }, [live]);

  const posts = livePosts.length ? livePosts : BASE_POSTS;

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const okPriority = priority === "ALL" || post.priority === priority;
      const okStation = station === "ALL" || post.name === station;
      return okPriority && okStation;
    });
  }, [posts, priority, station]);

  const stations = useMemo(() => Array.from(new Set(posts.map((p) => p.name))), [posts]);

  const metrics = useMemo(() => {
    const averageScore = avg(filteredPosts.map((p) => p.score));
    const critical = filteredPosts.filter((p) => p.score >= 81).length;
    const high = filteredPosts.filter((p) => p.score >= 61).length;
    const exposure = filteredPosts.reduce((sum, p) => sum + Number(p.exposureMin || 0), 0);
    const rework = avg(filteredPosts.map((p) => p.reworkRate));
    const defects = avg(filteredPosts.map((p) => p.defectsRate));
    const confidence = avg(filteredPosts.map((p) => p.confidence));

    const reliability =
      (livePosts.length ? 25 : 10) +
      Math.round(confidence * 0.45) +
      (filteredPosts.some((p) => p.exposureMin > 0) ? 15 : 0) +
      (filteredPosts.some((p) => p.reworkRate > 0 || p.defectsRate > 0) ? 15 : 0);

    return {
      averageScore,
      critical,
      high,
      exposure,
      rework,
      defects,
      confidence,
      reliability: clamp(reliability, 0, 100),
    };
  }, [filteredPosts, livePosts.length]);

  function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUrl(URL.createObjectURL(file));
  }

  function exportJson() {
    const payload = {
      title: "Rapport Qualité SBM",
      company: "SBM Tunisie",
      generatedAt: new Date().toISOString(),
      source: live?.meta ?? null,
      filters: { priority, station, viewMode },
      metrics,
      posts: filteredPosts,
      prescritReel: PRESCRIT_REEL,
      standards: STANDARDS,
      roadmap: ROADMAP,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SBM_Quality_Ergonomics_Unified_Report.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportCsv() {
    const headers = [
      "poste",
      "score",
      "priorite",
      "niveau",
      "gravite",
      "frequence",
      "exposition_min",
      "rework_rate",
      "defects_rate",
      "confidence",
    ];

    const rows = filteredPosts.map((p) =>
      [
        p.name,
        p.score,
        p.priority,
        riskLabel(p.score),
        p.severity,
        p.frequency,
        p.exposureMin,
        p.reworkRate,
        p.defectsRate,
        p.confidence,
      ].join(";")
    );

    const blob = new Blob([[headers.join(";"), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SBM_Quality_Ergonomics_Dataset.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <main className="reportRoot">
      <style>{css}</style>

      <div className="noPrint toolbar">
        <div>
          <strong>Rapport Qualité SBM</strong>
                  </div>

        <div className="toolbarActions">
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="ALL">Toutes priorités</option>
            <option value="P1">P1 critique</option>
            <option value="P2">P2 élevé</option>
            <option value="P3">P3 modéré</option>
            <option value="P4">P4 maîtrisé</option>
          </select>

          <select value={station} onChange={(e) => setStation(e.target.value)}>
            <option value="ALL">Tous les postes</option>
            {stations.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
            <option value="executive">Vue exécutive</option>
            <option value="scientific">Vue scientifique</option>
            <option value="actions">Vue actions</option>
          </select>

          <label className="btn">
            Logo
            <input type="file" accept="image/*" onChange={handleLogoUpload} hidden />
          </label>

          <button type="button" onClick={exportJson}>JSON</button>
          <button type="button" onClick={exportCsv}>CSV</button>
          <button type="button" className="primary" onClick={() => window.print()}>PDF</button>
        </div>
      </div>

      <section className="sheet cover">
        <Header logoUrl={logoUrl} />

        <div className="coverBody">
          <div className="badge">SBM Tunisie · Quality × Ergonomics Intelligence</div>

          <h1>Rapport qualité × ergonomie des postes textile</h1>

          <p className="coverSub">
            Rapport intégré pour piloter les risques TMS, les défauts qualité,
            les écarts prescrit/réel, la criticité des postes et les actions prioritaires.
          </p>

          <div className="kpiGrid">
            <Kpi label="Score composite" value={`${metrics.averageScore}/100`} note={riskLabel(metrics.averageScore)} color={scoreColor(metrics.averageScore)} />
            <Kpi label="Postes critiques" value={metrics.critical} note="Score ≥ 81" color={C.red} />
            <Kpi label="Rework moyen" value={`${metrics.rework}%`} note="Indicateur qualité" color={C.cyan} />
            <Kpi label="Fiabilité" value={`${metrics.reliability}%`} note={livePosts.length ? "Données live" : "Baseline + démonstration"} color={metrics.reliability >= 75 ? C.green : C.orange} />
          </div>

          <div className="sourceBox">
            <strong>{live?.meta?.hasData ? `Source active : ${live.meta.sourceLabel}` : "Source live absente"}</strong>
            <span>
              {live?.meta?.hasData
                ? `${live.meta.statusNote || "Données partagées disponibles."}${live.meta.station ? ` Poste : ${live.meta.station}.` : ""}`
                : "Le rapport affiche une baseline démonstrative. Lance une analyse vidéo ou connecte l’API pour alimenter les indicateurs réels."}
            </span>
          </div>
        </div>

        <footer className="coverFooter">
          <span>Prévention TMS · Qualité textile · Décision terrain</span>
          <span>{new Date().toLocaleDateString("fr-FR")}</span>
        </footer>
      </section>

      <section className="sheet">
        <Header logoUrl={logoUrl} small />
        <SectionTitle
          index="01"
          title="Résumé exécutif mesurable"
          subtitle="Synthèse pour direction, production, qualité et HSE."
        />

        <div className="executiveGrid">
          <div className="textBox">
            <p>
              La qualité du produit et la qualité du travail réel sont interdépendantes.
              Les facteurs ergonomiques — flexion du tronc, portées excessives, station debout,
              fatigue visuelle, répétitivité — influencent directement la précision, la cadence,
              le taux de reprise et la stabilité du flux.
            </p>
            <p>
              Les postes à traiter en priorité sont ceux qui combinent score élevé,
              fréquence d’exposition, défauts qualité et faible marge de récupération.
              Le rapport propose donc une lecture par criticité et par preuve terrain.
            </p>
          </div>

          <div className="measureBox">
            <Mini label="Exposition totale" value={`${metrics.exposure} min`} />
            <Mini label="Défauts moyens" value={`${metrics.defects}%`} />
            <Mini label="Confiance moyenne" value={`${metrics.confidence}%`} />
            <Mini label="Postes élevés" value={metrics.high} />
          </div>
        </div>

        <div className="twoCols">
          <RiskBars items={filteredPosts} />
          <CriticalityMatrix items={filteredPosts} />
        </div>
      </section>

      <section className="sheet">
        <Header logoUrl={logoUrl} small />
        <SectionTitle
          index="02"
          title="Cartographie fonctionnelle SBM"
          subtitle="Localisation visuelle des risques qualité × ergonomie par poste."
        />

        <FactoryMap posts={filteredPosts} />

        <div className="noteBox">
          <strong>Interprétation terrain</strong>
          <p>
            Un score élevé ne signifie pas seulement risque santé. Il signale aussi une probabilité
            plus forte de défauts, rework, baisse de vigilance, variabilité gestuelle et instabilité
            du flux de production.
          </p>
        </div>
      </section>

      <section className="sheet">
        <Header logoUrl={logoUrl} small />
        <SectionTitle
          index="03"
          title="Prescrit vs réel"
          subtitle="Identifier les écarts qui produisent fatigue, défauts et reprises."
        />

        <PrescritReelSchema />

        <Table
          headers={["Dimension", "Travail prescrit", "Travail réel", "Impact"]}
          rows={PRESCRIT_REEL.map((x) => [x.dimension, x.prescrit, x.reel, x.impact])}
        />
      </section>

      <section className="sheet">
        <Header logoUrl={logoUrl} small />
        <SectionTitle
          index="04"
          title="Tableau décisionnel intégré"
          subtitle="Lien entre risque ergonomique, impact qualité, priorité et action."
        />

        <Table
          headers={[
            "Poste",
            "Organisation",
            "Score",
            "Priorité",
            "Risque ergonomique",
            "Impact qualité",
            "Action recommandée",
          ]}
          rows={filteredPosts.map((p) => [
            p.name,
            p.people,
            `${p.score}/100 · ${riskLabel(p.score)}`,
            p.priority,
            p.issue,
            p.quality,
            p.recommendation,
          ])}
        />
      </section>

      <section className="sheet">
        <Header logoUrl={logoUrl} small />
        <SectionTitle
          index="05"
          title="Référentiel scientifique et normatif"
          subtitle="Méthodes utilisées pour crédibiliser l’analyse."
        />

        <div className="standardsGrid">
          {STANDARDS.map(([code, text]) => (
            <article className="standardCard" key={code}>
              <strong>{code}</strong>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <SectionTitle
          index="06"
          title="Roadmap d’amélioration"
          subtitle="Du diagnostic au pilotage durable."
          compact
        />

        <div className="roadmapGrid">
          {ROADMAP.map(([phase, title, text]) => (
            <article className="roadCard" key={phase}>
              <span>Phase {phase}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function Header({ logoUrl, small = false }) {
  return (
    <header className={small ? "header smallHeader" : "header"}>
      <div className="logoBlock">
        {logoUrl ? (
          <img src={logoUrl} alt="SBM logo" className={small ? "logo smallLogo" : "logo"} />
        ) : (
          <>
            <svg width={small ? "56" : "86"} height={small ? "42" : "64"} viewBox="0 0 118 86">
              <rect x="4" y="6" width="110" height="74" rx="22" fill="#0B1220" />
              <path d="M22 60 L44 22 L58 47 L70 31 L94 60 Z" fill="#B7E300" />
              <circle cx="80" cy="26" r="8" fill="#22D3EE" />
              <path d="M24 64 H94" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity=".95" />
            </svg>
            <div>
              <strong className="brand">SBM</strong>
              <span className="brandSub">Tunisie · Textile</span>
            </div>
          </>
        )}
      </div>

      <div className="headerRight">
        <strong>Quality × Ergonomics Report</strong>
        <span>Prévention TMS · Qualité · Performance durable</span>
      </div>
    </header>
  );
}

function SectionTitle({ index, title, subtitle, compact = false }) {
  return (
    <div className={compact ? "sectionTitle compact" : "sectionTitle"}>
      <div className="sectionIndex">{index}</div>
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function Kpi({ label, value, note, color }) {
  return (
    <article className="kpiCard">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function Mini({ label, value }) {
  return (
    <article className="mini">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function RiskBars({ items }) {
  return (
    <div className="chartBox">
      <div className="chartTitle">Exposition par poste · score composite</div>
      <svg viewBox="0 0 860 320" width="100%" height="100%">
        {items.map((item, i) => {
          const y = 28 + i * 45;
          const width = clamp(item.score, 0, 100) * 5.4;

          return (
            <g key={item.name}>
              <text x="18" y={y + 18} fill="#0B1220" fontSize="13" fontWeight="800">
                {item.name}
              </text>
              <rect x="220" y={y} width="540" height="20" rx="10" fill="#E8EDF3" />
              <rect x="220" y={y} width={width} height="20" rx="10" fill={scoreColor(item.score)} />
              <text x="780" y={y + 16} fill={scoreColor(item.score)} fontSize="13" fontWeight="950">
                {item.score}/100
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CriticalityMatrix({ items }) {
  const cell = 70;
  const startX = 110;
  const startY = 55;

  return (
    <div className="chartBox">
      <div className="chartTitle">Matrice de criticité · gravité × fréquence</div>
      <svg viewBox="0 0 520 470" width="100%" height="100%">
        {[1, 2, 3, 4, 5].map((x) =>
          [1, 2, 3, 4, 5].map((y) => {
            const level = x * y;
            let fill = "#DCFCE7";
            if (level >= 16) fill = "#FEE2E2";
            else if (level >= 10) fill = "#FFEDD5";
            else if (level >= 6) fill = "#FEF3C7";

            return (
              <rect
                key={`${x}-${y}`}
                x={startX + (x - 1) * cell}
                y={startY + (5 - y) * cell}
                width={cell}
                height={cell}
                fill={fill}
                stroke="#D9E1EA"
              />
            );
          })
        )}

        <text x="210" y="26" fill="#0B1220" fontSize="14" fontWeight="900">Fréquence →</text>
        <text x="24" y="250" transform="rotate(-90 24 250)" fill="#0B1220" fontSize="14" fontWeight="900">
          Gravité →
        </text>

        {items.map((item) => {
          const cx = startX + (clamp(item.frequency, 1, 5) - 1) * cell + cell / 2;
          const cy = startY + (5 - clamp(item.severity, 1, 5)) * cell + cell / 2;
          const label = item.name.slice(0, 3).toUpperCase();

          return (
            <g key={item.name}>
              <circle cx={cx} cy={cy} r="18" fill={scoreColor(item.score)} />
              <text x={cx} y={cy + 4} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="950">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function FactoryMap({ posts }) {
  const positions = [
    [60, 70, 250, 120],
    [350, 70, 250, 120],
    [640, 70, 250, 120],
    [60, 240, 250, 120],
    [350, 240, 250, 120],
    [640, 240, 250, 120],
  ];

  return (
    <div className="mapBox">
      <svg viewBox="0 0 950 430" width="100%" height="100%">
        <rect x="22" y="22" width="906" height="385" rx="30" fill="#F8FAFC" stroke="#D8DEE8" />
        <text x="48" y="56" fill="#6F8F00" fontSize="15" fontWeight="950">
          SBM Tunisie · Cartographie qualité × ergonomie
        </text>

        {posts.slice(0, 6).map((post, i) => {
          const [x, y, w, h] = positions[i];
          return (
            <g key={post.name}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="22"
                fill={scoreColor(post.score)}
                opacity=".12"
                stroke={scoreColor(post.score)}
                strokeWidth="3"
              />
              <text x={x + 18} y={y + 34} fill="#101828" fontSize="17" fontWeight="950">
                {post.name}
              </text>
              <text x={x + 18} y={y + 82} fill={scoreColor(post.score)} fontSize="38" fontWeight="950">
                {post.score}
              </text>
              <text x={x + 90} y={y + 82} fill="#667085" fontSize="13">
                /100 · {post.priority}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function PrescritReelSchema() {
  return (
    <div className="schemaBox">
      <svg viewBox="0 0 980 360" width="100%" height="100%">
        <rect x="30" y="40" width="260" height="230" rx="28" fill="#EFF6FF" stroke="#93C5FD" />
        <text x="60" y="85" fill="#2563EB" fontSize="22" fontWeight="900">Travail prescrit</text>
        <text x="60" y="125" fill="#101828" fontSize="14">Cycle stable</text>
        <text x="60" y="152" fill="#101828" fontSize="14">Cadence cible</text>
        <text x="60" y="179" fill="#101828" fontSize="14">Posture neutre</text>
        <text x="60" y="206" fill="#101828" fontSize="14">Contrôle prévu</text>

        <rect x="360" y="40" width="260" height="230" rx="28" fill="#FFF7ED" stroke="#FDBA74" />
        <text x="390" y="85" fill="#EA580C" fontSize="22" fontWeight="900">Travail réel</text>
        <text x="390" y="125" fill="#101828" fontSize="14">Ajustements fréquents</text>
        <text x="390" y="152" fill="#101828" fontSize="14">Portées longues</text>
        <text x="390" y="179" fill="#101828" fontSize="14">Compensations</text>
        <text x="390" y="206" fill="#101828" fontSize="14">Micro-rattrapage</text>

        <rect x="690" y="40" width="250" height="230" rx="28" fill="#FEF2F2" stroke="#FCA5A5" />
        <text x="720" y="85" fill="#DC2626" fontSize="22" fontWeight="900">Effets</text>
        <text x="720" y="125" fill="#101828" fontSize="14">Fatigue</text>
        <text x="720" y="152" fill="#101828" fontSize="14">TMS</text>
        <text x="720" y="179" fill="#101828" fontSize="14">Défauts qualité</text>
        <text x="720" y="206" fill="#101828" fontSize="14">Rework</text>

        <line x1="290" y1="155" x2="360" y2="155" stroke="#101828" strokeWidth="3" />
        <polygon points="360,155 346,147 346,163" fill="#101828" />

        <line x1="620" y1="155" x2="690" y2="155" stroke="#101828" strokeWidth="3" />
        <polygon points="690,155 676,147 676,163" fill="#101828" />
      </svg>
    </div>
  );
}

function Table({ headers, rows }) {
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const css = `
  @page {
    size: A4;
    margin: 11mm;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
  }

  .reportRoot {
    min-height: 100vh;
    padding: 22px;
    background:
      radial-gradient(circle at top left, rgba(183,227,0,.16), transparent 28%),
      linear-gradient(135deg,#07111F,#0F172A);
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif;
    color: #101828;
  }

  .toolbar {
    max-width: 1180px;
    margin: 0 auto 18px;
    padding: 14px;
    border-radius: 20px;
    background: rgba(255,255,255,.94);
    border: 1px solid rgba(255,255,255,.45);
    display: flex;
    justify-content: space-between;
    gap: 14px;
    align-items: center;
    box-shadow: 0 20px 70px rgba(0,0,0,.25);
  }

  .toolbar p {
    margin: 4px 0 0;
    color: #667085;
  }

  .toolbarActions {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }

  button,
  select,
  .btn {
    border: 1px solid #CBD5E1;
    border-radius: 14px;
    padding: 10px 13px;
    background: #FFFFFF;
    color: #101828;
    font-weight: 900;
    cursor: pointer;
    text-decoration: none;
  }

  button.primary {
    border-color: #6F8F00;
    background: #B7E300;
    color: #0B1220;
    font-weight: 950;
  }

  .sheet {
    max-width: 1180px;
    min-height: 1180px;
    margin: 0 auto 20px;
    padding: 42px;
    border-radius: 28px;
    background: #FFFFFF;
    box-shadow: 0 26px 90px rgba(0,0,0,.34);
    page-break-after: always;
  }

  .cover {
    min-height: 1320px;
    display: flex;
    flex-direction: column;
    background: linear-gradient(145deg,#FFFFFF 0%,#F8FAFC 52%,#EEF6F2 100%);
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 22px;
    margin-bottom: 24px;
    border-bottom: 1px solid #D8DEE8;
  }

  .smallHeader {
    padding-bottom: 16px;
  }

  .logoBlock {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .logo {
    width: 132px;
    height: 78px;
    object-fit: contain;
  }

  .smallLogo {
    width: 84px;
    height: 50px;
  }

  .brand {
    display: block;
    color: #0B1220;
    font-size: 34px;
    line-height: 1;
    letter-spacing: -1.4px;
  }

  .brandSub {
    display: block;
    color: #667085;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 1.2px;
    text-transform: uppercase;
  }

  .headerRight {
    text-align: right;
  }

  .headerRight strong {
    display: block;
    color: #0B1220;
    font-size: 14px;
  }

  .headerRight span {
    display: block;
    color: #667085;
    font-size: 11px;
  }

  .coverBody {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .badge {
    width: fit-content;
    padding: 8px 12px;
    border-radius: 999px;
    background: rgba(183,227,0,.16);
    color: #6F8F00;
    border: 1px solid rgba(183,227,0,.36);
    font-size: 12px;
    font-weight: 950;
    letter-spacing: 1.2px;
  }

  h1 {
    margin: 22px 0 14px;
    font-size: clamp(44px, 6vw, 76px);
    line-height: .92;
    letter-spacing: -4px;
    color: #0B1220;
    max-width: 960px;
  }

  .coverSub {
    font-size: 22px;
    line-height: 1.5;
    color: #667085;
    max-width: 900px;
  }

  .kpiGrid {
    margin-top: 34px;
    display: grid;
    grid-template-columns: repeat(4,1fr);
    gap: 14px;
  }

  .kpiCard {
    border: 1px solid #D8DEE8;
    border-radius: 24px;
    padding: 18px;
    background: #FFFFFF;
  }

  .kpiCard span {
    display: block;
    color: #667085;
    font-size: 11px;
    text-transform: uppercase;
    font-weight: 950;
    letter-spacing: .9px;
  }

  .kpiCard strong {
    display: block;
    margin-top: 8px;
    font-size: 34px;
    line-height: 1;
  }

  .kpiCard p {
    margin: 8px 0 0;
    color: #667085;
  }

  .sourceBox,
  .noteBox,
  .textBox {
    margin-top: 22px;
    border: 1px solid #D8DEE8;
    border-radius: 20px;
    background: #F8FAFC;
    padding: 18px;
    color: #101828;
    line-height: 1.65;
  }

  .sourceBox strong,
  .sourceBox span {
    display: block;
  }

  .sourceBox span {
    margin-top: 8px;
    color: #667085;
  }

  .coverFooter {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #D8DEE8;
    padding-top: 20px;
    color: #667085;
  }

  .sectionTitle {
    display: flex;
    gap: 14px;
    margin-bottom: 22px;
    align-items: flex-start;
  }

  .sectionTitle.compact {
    margin-top: 28px;
  }

  .sectionIndex {
    width: 42px;
    height: 42px;
    border-radius: 16px;
    display: grid;
    place-items: center;
    background: #0B1220;
    color: #FFFFFF;
    font-weight: 950;
  }

  .sectionTitle h2 {
    margin: 0;
    color: #0B1220;
    font-size: 30px;
    letter-spacing: -1px;
  }

  .sectionTitle p {
    margin: 5px 0 0;
    color: #667085;
    line-height: 1.5;
  }

  .executiveGrid {
    display: grid;
    grid-template-columns: 1.2fr .8fr;
    gap: 14px;
  }

  .measureBox {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .mini {
    border: 1px solid #D8DEE8;
    border-radius: 20px;
    padding: 16px;
    background: #FFFFFF;
  }

  .mini span {
    display: block;
    color: #667085;
    font-size: 11px;
    text-transform: uppercase;
    font-weight: 950;
    letter-spacing: .7px;
  }

  .mini strong {
    display: block;
    margin-top: 8px;
    color: #0B1220;
    font-size: 24px;
  }

  .twoCols {
    margin-top: 18px;
    display: grid;
    grid-template-columns: 1.15fr .85fr;
    gap: 14px;
  }

  .chartBox,
  .mapBox,
  .schemaBox {
    border: 1px solid #D8DEE8;
    border-radius: 24px;
    background: #FFFFFF;
    overflow: hidden;
    padding: 14px;
  }

  .mapBox,
  .schemaBox {
    padding: 0;
  }

  .chartTitle {
    margin-bottom: 8px;
    color: #0B1220;
    font-size: 14px;
    font-weight: 900;
  }

  .tableWrap {
    margin-top: 16px;
    border: 1px solid #D8DEE8;
    border-radius: 20px;
    overflow: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }

  th {
    text-align: left;
    background: #0B1220;
    color: #FFFFFF;
    padding: 10px 9px;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: .7px;
  }

  td {
    padding: 10px 9px;
    border-bottom: 1px solid #D8DEE8;
    vertical-align: top;
    color: #475467;
    line-height: 1.45;
  }

  td:first-child {
    color: #101828;
    font-weight: 900;
  }

  .standardsGrid {
    display: grid;
    grid-template-columns: repeat(5,1fr);
    gap: 10px;
  }

  .standardCard {
    border: 1px solid #D8DEE8;
    border-radius: 18px;
    padding: 14px;
    background: #FFFFFF;
  }

  .standardCard strong {
    color: #6F8F00;
  }

  .standardCard p {
    margin: 7px 0 0;
    color: #667085;
    font-size: 12px;
    line-height: 1.45;
  }

  .roadmapGrid {
    display: grid;
    grid-template-columns: repeat(4,1fr);
    gap: 14px;
  }

  .roadCard {
    border: 1px solid #D8DEE8;
    border-radius: 22px;
    padding: 18px;
    background: #FFFFFF;
  }

  .roadCard span {
    color: #6F8F00;
    font-size: 11px;
    font-weight: 950;
    text-transform: uppercase;
  }

  .roadCard h3 {
    margin: 8px 0 6px;
    color: #0B1220;
  }

  .roadCard p {
    margin: 0;
    color: #667085;
    line-height: 1.5;
  }

  @media (max-width: 980px) {
    .toolbar,
    .toolbarActions {
      align-items: stretch;
      flex-direction: column;
    }

    .kpiGrid,
    .twoCols,
    .executiveGrid,
    .standardsGrid,
    .roadmapGrid {
      grid-template-columns: 1fr;
    }

    .measureBox {
      grid-template-columns: 1fr 1fr;
    }

    h1 {
      letter-spacing: -2px;
    }
  }

  @media print {
    body {
      background: #FFFFFF !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .reportRoot {
      padding: 0 !important;
      background: #FFFFFF !important;
    }

    .noPrint {
      display: none !important;
    }

    .sheet {
      max-width: none !important;
      width: 100% !important;
      min-height: auto !important;
      margin: 0 0 10mm 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      page-break-after: always;
    }
  }
`;