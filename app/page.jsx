"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";


const YoloMMPoseEntry = dynamic(
  () => import("../src/components/YoloMMPoseEntry"),
  { ssr: false }
);
const MODULES = [
  {
    id: "ai-vision-tms",
    group: "Computer Vision",
    title: "YOLO + MMPose TMS",
    subtitle: "Détection · Pose · Angles · Score TMS",
    desc: "Module IA visible pour détecter les opérateurs, objets, outils et zones de travail avec YOLO, puis extraire les articulations avec MMPose / RTMPose afin de calculer l'inclinaison du tronc, les angles, l'asymétrie et le score ergonomique TMS.",
    href: "/ai-vision-tms",
    status: "Vision IA",
    score: 94,
    accent: "#67e8f9",
    icon: "◎",
    tags: ["yolo", "mmpose", "rtmpose", "vision", "posture", "tms"],
  },{
    id: "cockpit",
    group: "Core",
    title: "Cockpit TMS complet",
    subtitle: "Dashboard · Vidéo · Diagnostic · Rapports",
    desc: "Accès principal au cockpit ergonomique SBM : analyse vidéo, historique, KPIs, cartes corporelles, rapports et prévention.",
    href: "/cockpit",
    status: "Principal",
    score: 92,
    accent: "#b7ff39",
    icon: "⌁",
    tags: ["cockpit", "dashboard", "video", "diagnostic", "rapport"],
  },
  {
    id: "smart-ergo",
    group: "Analyse",
    title: "Smart Ergonomie SBM",
    subtitle: "AST · Prescrit/Réel · RULA/REBA",
    desc: "Analyse mesurable des sous-tâches : secondes, écarts, performance, fatigue, dérive et priorités TMS.",
    details: [
      "Mesure AST par sous-tâche avec temps réel, temps prescrit, écart et dérive.",
      "Croise RULA/REBA, fatigue, performance et priorités de prévention TMS.",
    ],
    href: "/smart-ergonomie-sbm",
    status: "Analytique",
    score: 86,
    accent: "#38bdf8",
    icon: "◈",
    tags: ["ast", "prescrit", "réel", "rula", "reba", "tms"],
  },
  {
    id: "quality",
    group: "Qualité",
    title: "Qualité unifiée",
    subtitle: "Cockpit · Gouvernance · Rapports",
    desc: "Point d’entrée unique pour le cockpit qualité, la gouvernance, les rapports et les actions correctives.",
    details: [
      "Centralise QRQC, gouvernance, rapports qualité et actions correctives.",
      "Suit défauts, décisions, responsables, échéances et maturité qualité.",
    ],
    href: "/quality",
    status: "QRQC",
    score: 78,
    accent: "#a78bfa",
    icon: "◆",
    tags: ["qualité", "qrqc", "non conformité", "retouche", "défauts"],
  },
  {
    id: "questionnaire",
    group: "Terrain",
    title: "Questionnaires opérateurs",
    subtitle: "TMS · RPS · Environnement",
    desc: "Collecte terrain : douleurs, exposition, perception de charge, Karasek/Nordic et facteurs environnementaux.",
    details: [
      "Capture douleurs, exposition, charge perçue, RPS, Karasek/Nordic et environnement.",
      "L’export PDF questionnaire garde uniquement les items renseignés.",
    ],
    href: "/questionnaire",
    status: "Collecte",
    score: 70,
    accent: "#fb7185",
    icon: "◎",
    tags: ["questionnaire", "nordic", "karasek", "rps", "douleur"],
  },
  {
    id: "reports",
    group: "Reporting",
    title: "Rapports scientifiques",
    subtitle: "PDF · JSON · Synthèse · ROI",
    desc: "Exports structurés pour mémoire, diagnostic, recommandations, ROI prévention et suivi qualité-santé.",
    href: "/global-reporting-sbm",
    status: "Export",
    score: 74,
    accent: "#facc15",
    icon: "▣",
    tags: ["rapport", "pdf", "json", "roi", "mémoire"],
  },
];

const GROUPS = ["Tous", "Core", "Analyse", "Qualité", "Terrain", "Reporting"];

function scoreColor(score) {
  if (score >= 85) return "#b7ff39";
  if (score >= 75) return "#38bdf8";
  if (score >= 65) return "#facc15";
  return "#fb7185";
}


function WebARDevicesSectionCard() {
  return (
    <a
      href="/webar-devices"
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        padding: 18,
        borderRadius: 24,
        background:
          "linear-gradient(135deg, rgba(14,165,233,.18), rgba(99,102,241,.16)), rgba(15,23,42,.72)",
        border: "1px solid rgba(125,211,252,.35)",
        boxShadow: "0 18px 60px rgba(14,165,233,.16)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -80,
          background:
            "radial-gradient(circle at 25% 20%, rgba(34,211,238,.22), transparent 35%), radial-gradient(circle at 85% 75%, rgba(129,140,248,.20), transparent 36%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 10px",
            borderRadius: 999,
            background: "rgba(2,6,23,.42)",
            border: "1px solid rgba(125,211,252,.28)",
            color: "#a5f3fc",
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: ".12em",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          AR Ergonomics Inputs
        </div>

        <h3
          style={{
            margin: "0 0 8px",
            fontSize: 22,
            lineHeight: 1.1,
            fontWeight: 950,
          }}
        >
          Connexions périphériques externes
        </h3>

        <p
          style={{
            margin: 0,
            color: "rgba(226,232,240,.72)",
            lineHeight: 1.55,
            fontSize: 14,
          }}
        >
          Caméra, micro, Wi-Fi/IP, Bluetooth BLE, WebUSB, Arduino Serial,
          flash USB, carte mémoire et fichiers terrain.
        </p>

        <div
          style={{
            marginTop: 14,
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {["Camera", "Serial", "Bluetooth", "Wi-Fi", "Files"].map((item) => (
            <span
              key={item}
              style={{
                padding: "6px 9px",
                borderRadius: 999,
                background: "rgba(15,23,42,.72)",
                border: "1px solid rgba(148,163,184,.22)",
                color: "#e2e8f0",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </a>
  );
}

export default function ErgoPulseHome() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("Tous");
  const [activeId, setActiveId] = useState("cockpit");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODULES.filter((m) => {
      const groupOk = group === "Tous" || m.group === group;
      const queryOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q));
      return groupOk && queryOk;
    });
  }, [query, group]);

  const active = MODULES.find((m) => m.id === activeId) || MODULES[0];
  const avgScore = Math.round(MODULES.reduce((s, m) => s + m.score, 0) / MODULES.length);

  return (
    <main style={styles.page}>
      <YoloMMPoseEntry />

<WebARDevicesSectionCard />
      <div style={styles.gridGlow} />
      <div style={styles.orbLeft} />
      <div style={styles.orbRight} />

      <section style={styles.shell}>
        <header style={styles.topbar}>
          <Link href="/" style={styles.brand}>
            <div style={styles.logo}>EP</div>
            <div>
              <p style={styles.eyebrow}>ERGOPULSE COMMAND CENTER · SBM TUNISIE</p>
              <h1 style={styles.title}>Menu principal</h1>
            </div>
          </Link>

          <div style={styles.topActions}>
            <Link href="/login" style={styles.loginBtn}>
              Connexion compte
            </Link>
            <Link href="/cockpit" style={styles.cockpitBtn}>
              Ouvrir cockpit →
            </Link>
          </div>
        </header>

        <section style={styles.hero}>
          <div>
            <p style={styles.heroKicker}>Pilotage ergonomique industriel</p>
            <h2 style={styles.heroTitle}>
              Accès intelligent aux modules TMS, qualité, prescrit/réel et reporting.
            </h2>
            <p style={styles.heroText}>
              Un hub propre et réactif pour accéder aux sections sans mélanger les modules analytiques
              avec le menu. La biomécanique main/poignet reste dans l’analyse, pas ici.
            </p>
          </div>

          <div style={styles.heroPanel}>
            <div style={styles.heroMetric}>
              <span>Score plateforme</span>
              <strong>{avgScore}/100</strong>
            </div>
            <div style={styles.heroMetric}>
              <span>Modules</span>
              <strong>{MODULES.length}</strong>
            </div>
            <div style={styles.heroMetric}>
              <span>Sélection</span>
              <strong style={{ color: active.accent }}>{active.group}</strong>
            </div>
          </div>
        </section>

        <section style={styles.filters}>
          <div style={styles.searchBox}>
            <span style={styles.searchIcon}>⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : cockpit, RULA, QRQC, questionnaire, rapport..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.pills}>
            {GROUPS.map((g) => (
              <button
                key={g}
                onClick={() => setGroup(g)}
                style={{
                  ...styles.pill,
                  ...(group === g ? styles.pillActive : {}),
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        <section style={styles.workspace}>
          <aside style={styles.preview}>
            <div style={{ ...styles.previewIcon, background: active.accent }}>
              {active.icon}
            </div>
            <p style={styles.eyebrow}>Aperçu module</p>
            <h2 style={styles.previewTitle}>{active.title}</h2>
            <p style={styles.previewSubtitle}>{active.subtitle}</p>
            <p style={styles.previewText}>{active.desc}</p>
            {active.details?.length ? (
              <div style={styles.detailList}>
                {active.details.map((detail) => (
                  <span key={detail} style={styles.detailItem}>
                    {detail}
                  </span>
                ))}
              </div>
            ) : null}

            <div style={styles.scoreRow}>
              <span>Priorité / maturité</span>
              <strong style={{ color: scoreColor(active.score) }}>{active.score}/100</strong>
            </div>

            <div style={styles.track}>
              <div
                style={{
                  ...styles.fill,
                  width: `${active.score}%`,
                  background: `linear-gradient(90deg, ${active.accent}, ${scoreColor(active.score)})`,
                }}
              />
            </div>

            <div style={styles.tags}>
              {active.tags.map((tag) => (
                <span key={tag} style={{ ...styles.tag, color: active.accent, borderColor: `${active.accent}55` }}>
                  {tag}
                </span>
              ))}
            </div>

            <Link href={active.href} style={{ ...styles.launch, background: active.accent }}>
              Entrer dans ce module →
            </Link>
          </aside>

          <section style={styles.cards}>
            {filtered.map((m) => (
              <article
                key={m.id}
                tabIndex={0}
                onMouseEnter={() => setActiveId(m.id)}
                onFocus={() => setActiveId(m.id)}
                style={{
                  ...styles.card,
                  borderColor: activeId === m.id ? `${m.accent}aa` : "rgba(148,163,184,.18)",
                  boxShadow: activeId === m.id ? `0 26px 80px ${m.accent}24` : "0 16px 46px rgba(0,0,0,.28)",
                }}
              >
                <div style={styles.cardTop}>
                  <span style={{ ...styles.badge, background: `${m.accent}22`, color: m.accent }}>
                    {m.group}
                  </span>
                  <span style={styles.status}>{m.status}</span>
                </div>

                <div style={{ ...styles.cardIcon, color: m.accent }}>{m.icon}</div>
                <h3 style={styles.cardTitle}>{m.title}</h3>
                <p style={styles.cardSub}>{m.subtitle}</p>
                <p style={styles.cardDesc}>{m.desc}</p>
                {m.details?.length ? (
                  <div style={styles.cardDetails}>
                    {m.details.map((detail) => (
                      <span key={detail} style={{ ...styles.cardDetail, borderColor: `${m.accent}44` }}>
                        {detail}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div style={styles.cardFooter}>
                  <div>
                    <small style={styles.small}>Score</small>
                    <strong style={{ color: scoreColor(m.score) }}>{m.score}/100</strong>
                  </div>

                  <Link href={m.href} style={{ ...styles.enter, color: m.accent, borderColor: `${m.accent}66` }}>
                    Entrer →
                  </Link>
                </div>
              </article>
            ))}

            {!filtered.length && (
              <div style={styles.empty}>
                Aucun module trouvé. Essaie : cockpit, TMS, qualité, QRQC, questionnaire.
              </div>
            )}
          </section>
        </section>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",
    padding: 28,
    color: "#f8fafc",
    background: "#05070d",
    fontFamily: "Inter, Segoe UI, Arial, sans-serif",
  },
  gridGlow: {
    position: "fixed",
    inset: 0,
    backgroundImage:
      "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)",
    backgroundSize: "42px 42px",
    maskImage: "radial-gradient(circle at top, black, transparent 72%)",
    pointerEvents: "none",
  },
  orbLeft: {
    position: "fixed",
    width: 620,
    height: 620,
    left: -220,
    top: -180,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(183,255,57,.18), transparent 66%)",
    pointerEvents: "none",
  },
  orbRight: {
    position: "fixed",
    width: 540,
    height: 540,
    right: -180,
    top: 80,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(56,189,248,.18), transparent 66%)",
    pointerEvents: "none",
  },
  shell: {
    position: "relative",
    zIndex: 1,
    maxWidth: 1380,
    margin: "0 auto",
  },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    gap: 18,
    alignItems: "center",
    marginBottom: 20,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    textDecoration: "none",
    color: "inherit",
  },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 20,
    display: "grid",
    placeItems: "center",
    color: "#020617",
    background: "linear-gradient(135deg,#b7ff39,#38bdf8)",
    fontWeight: 950,
    boxShadow: "0 18px 50px rgba(183,255,57,.24)",
  },
  eyebrow: {
    margin: 0,
    color: "#b7ff39",
    textTransform: "uppercase",
    letterSpacing: ".15em",
    fontSize: 12,
    fontWeight: 900,
  },
  title: {
    margin: "6px 0 0",
    fontSize: 28,
    lineHeight: 1,
  },
  topActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  loginBtn: {
    textDecoration: "none",
    color: "#eaf7ef",
    background: "rgba(255,255,255,.07)",
    border: "1px solid rgba(255,255,255,.13)",
    padding: "12px 14px",
    borderRadius: 15,
    fontWeight: 900,
  },
  cockpitBtn: {
    textDecoration: "none",
    color: "#020617",
    background: "#b7ff39",
    padding: "12px 14px",
    borderRadius: 15,
    fontWeight: 950,
  },
  hero: {
    display: "grid",
    gridTemplateColumns: "1fr 360px",
    gap: 18,
    padding: 24,
    borderRadius: 34,
    background: "linear-gradient(135deg, rgba(15,23,42,.84), rgba(2,6,23,.72))",
    border: "1px solid rgba(148,163,184,.16)",
    boxShadow: "0 30px 90px rgba(0,0,0,.34)",
    marginBottom: 18,
  },
  heroKicker: {
    margin: 0,
    color: "#7dd3fc",
    fontWeight: 900,
    letterSpacing: ".13em",
    textTransform: "uppercase",
    fontSize: 12,
  },
  heroTitle: {
    margin: "10px 0",
    fontSize: "clamp(34px, 4vw, 58px)",
    lineHeight: 0.98,
    maxWidth: 900,
  },
  heroText: {
    margin: 0,
    color: "rgba(248,250,252,.72)",
    lineHeight: 1.65,
    maxWidth: 880,
  },
  heroPanel: {
    display: "grid",
    gap: 12,
  },
  heroMetric: {
    padding: 16,
    borderRadius: 22,
    background: "rgba(255,255,255,.055)",
    border: "1px solid rgba(255,255,255,.09)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "rgba(248,250,252,.68)",
  },
  filters: {
    padding: 14,
    borderRadius: 28,
    background: "rgba(15,23,42,.60)",
    border: "1px solid rgba(148,163,184,.14)",
    display: "grid",
    gap: 12,
    marginBottom: 18,
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 14px",
    borderRadius: 18,
    background: "rgba(2,6,23,.60)",
    border: "1px solid rgba(255,255,255,.10)",
  },
  searchIcon: {
    color: "#7dd3fc",
    fontSize: 22,
  },
  searchInput: {
    width: "100%",
    border: 0,
    outline: 0,
    background: "transparent",
    color: "#f8fafc",
    padding: "15px 0",
    fontSize: 15,
  },
  pills: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  pill: {
    border: "1px solid rgba(255,255,255,.10)",
    background: "rgba(255,255,255,.05)",
    color: "rgba(248,250,252,.74)",
    padding: "10px 13px",
    borderRadius: 999,
    cursor: "pointer",
    fontWeight: 900,
  },
  pillActive: {
    color: "#b7ff39",
    borderColor: "rgba(183,255,57,.45)",
    background: "rgba(183,255,57,.12)",
  },
  workspace: {
    display: "grid",
    gridTemplateColumns: "370px 1fr",
    gap: 18,
  },
  preview: {
    position: "sticky",
    top: 18,
    alignSelf: "start",
    padding: 22,
    borderRadius: 32,
    background: "linear-gradient(135deg, rgba(15,23,42,.88), rgba(2,6,23,.72))",
    border: "1px solid rgba(148,163,184,.16)",
    boxShadow: "0 28px 90px rgba(0,0,0,.34)",
  },
  previewIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    display: "grid",
    placeItems: "center",
    color: "#020617",
    fontSize: 28,
    fontWeight: 950,
    marginBottom: 16,
  },
  previewTitle: {
    margin: "10px 0 6px",
    fontSize: 30,
    lineHeight: 1.05,
  },
  previewSubtitle: {
    margin: 0,
    color: "#7dd3fc",
    fontWeight: 800,
  },
  previewText: {
    color: "rgba(248,250,252,.70)",
    lineHeight: 1.6,
  },
  detailList: {
    display: "grid",
    gap: 8,
    marginTop: 12,
  },
  detailItem: {
    display: "block",
    padding: "9px 10px",
    borderRadius: 14,
    background: "rgba(255,255,255,.045)",
    border: "1px solid rgba(255,255,255,.09)",
    color: "rgba(248,250,252,.76)",
    fontSize: 12,
    lineHeight: 1.45,
    fontWeight: 750,
  },
  scoreRow: {
    display: "flex",
    justifyContent: "space-between",
    color: "rgba(248,250,252,.62)",
    marginTop: 18,
  },
  track: {
    height: 10,
    borderRadius: 999,
    background: "rgba(255,255,255,.08)",
    overflow: "hidden",
    marginTop: 10,
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  tags: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    margin: "18px 0 22px",
  },
  tag: {
    border: "1px solid",
    padding: "7px 9px",
    borderRadius: 999,
    background: "rgba(255,255,255,.04)",
    fontSize: 12,
    fontWeight: 900,
  },
  launch: {
    display: "flex",
    justifyContent: "center",
    textDecoration: "none",
    color: "#020617",
    padding: "13px 16px",
    borderRadius: 16,
    fontWeight: 950,
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
    gap: 16,
  },
  card: {
    padding: 18,
    borderRadius: 30,
    background: "linear-gradient(135deg, rgba(15,23,42,.78), rgba(2,6,23,.64))",
    border: "1px solid rgba(148,163,184,.18)",
    transition: "transform .18s ease, box-shadow .18s ease, border-color .18s ease",
    outline: "none",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center",
  },
  badge: {
    padding: "6px 9px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 950,
  },
  status: {
    color: "rgba(248,250,252,.62)",
    fontSize: 12,
    fontWeight: 800,
  },
  cardIcon: {
    marginTop: 18,
    fontSize: 34,
    fontWeight: 950,
  },
  cardTitle: {
    margin: "10px 0 6px",
    fontSize: 24,
  },
  cardSub: {
    margin: 0,
    color: "#7dd3fc",
    fontWeight: 800,
  },
  cardDesc: {
    minHeight: 86,
    color: "rgba(248,250,252,.68)",
    lineHeight: 1.55,
  },
  cardDetails: {
    display: "grid",
    gap: 7,
    margin: "0 0 16px",
  },
  cardDetail: {
    display: "block",
    padding: "8px 9px",
    borderRadius: 13,
    background: "rgba(255,255,255,.04)",
    border: "1px solid",
    color: "rgba(248,250,252,.72)",
    fontSize: 12,
    lineHeight: 1.35,
    fontWeight: 750,
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "end",
    gap: 10,
  },
  small: {
    display: "block",
    color: "rgba(248,250,252,.50)",
    marginBottom: 4,
  },
  enter: {
    textDecoration: "none",
    border: "1px solid",
    padding: "10px 12px",
    borderRadius: 14,
    fontWeight: 950,
    background: "rgba(255,255,255,.04)",
  },
  empty: {
    padding: 24,
    borderRadius: 24,
    background: "rgba(255,255,255,.05)",
    border: "1px solid rgba(255,255,255,.10)",
    color: "rgba(248,250,252,.72)",
  },
};








