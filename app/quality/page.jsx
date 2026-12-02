import Link from "next/link";

export const metadata = {
  title: "Controle Qualité | ErgoAI TMS",
 
};

const C = {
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
  red: "#FB7185",
};

const PRIMARY_AREAS = [
  {
    title: "Cockpit qualité canonique",
    href: "/quality-ergonomics-sbm",
    tag: "Principal",
    color: C.lime,
    description:
      "Module central pour QRQC, non-conformités, preuve terrain, actions correctives et lecture qualité × TMS.",
  },
  {
    title: "Gouvernance qualité",
    href: "/quality-governance-intelligence",
    tag: "Pilotage",
    color: C.cyan,
    description:
      "Vision gouvernance, parties prenantes, communication, change control et structuration décisionnelle.",
  },
  {
    title: "Rapport gouvernance",
    href: "/quality-governance-report",
    tag: "Rapport",
    color: C.violet,
    description:
      "Support formalisé pour le reporting gouvernance et la communication managériale.",
  },
];

const REPORTS = [
  {
    title: "Rapport détaillé SBM",
    href: "/quality-ergonomics-sbm-report",
    note: "Version détaillée orientée diagnostic poste, qualité et prévention.",
  },
  
  {
    title: "Rapport dynamique mesurable SBM",
    href: "/quality-ergonomics-sbm-dynamic",
    note: "Version active avec scores calculés, filtres, mesures terrain, matrice gravité × fréquence, export CSV/JSON/PDF.",
  },

  ];

const LEGACY = [
  "Les routes `/quality-ergonomics` et `/quality-ergo-premium` redirigent désormais ici car elles pointaient vers le même module.",
  "La route `/quality-v9` reste accessible comme variante historique, mais elle n’est plus le point d’entrée recommandé.",
  "Le hub `/quality` devient la porte d’entrée claire pour éviter les doublons de navigation.",
];



function cardStyle(accent) {
  return {
    border: `1px solid ${C.line}`,
    borderRadius: 24,
    padding: 20,
    background: "linear-gradient(145deg, rgba(255,255,255,.10), rgba(255,255,255,.05))",
    boxShadow: "0 24px 70px rgba(0,0,0,.24)",
    position: "relative",
    overflow: "hidden",
    minWidth: 0,
    textDecoration: "none",
    color: C.text,
    display: "block",
  };
}

export default function UnifiedQualityPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 10% 0%, rgba(183,255,57,.16), transparent 28%), radial-gradient(circle at 92% 8%, rgba(56,189,248,.14), transparent 32%), linear-gradient(135deg,#07111F,#10151F 68%)",
        color: C.text,
        padding: 20,
        fontFamily: "Inter, Segoe UI, Arial, sans-serif",
      }}
    >
      <section
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 30,
          padding: 24,
          background: "rgba(255,255,255,.06)",
          boxShadow: "0 24px 90px rgba(0,0,0,.28)",
        }}
      >
        <div style={{ color: C.lime, fontSize: 12, fontWeight: 900, letterSpacing: ".16em", textTransform: "uppercase" }}>
          ErgoAI TMS · Qualité unifiée
        </div>
               <p style={{ maxWidth: 980, color: C.muted, fontSize: 16, lineHeight: 1.7 }}>
          Cette page clarifie le parcours qualité du projet. Le cockpit opérationnel, la gouvernanceF.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
          <span style={pill(C.lime)}>Route canonique</span>
          <span style={pill(C.cyan)}>Navigation unifiée</span>
          <span style={pill(C.amber)}>Legacy maîtrisé</span>
        </div>
      </section>

      <section style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
        {PRIMARY_AREAS.map((area) => (
          <Link key={area.href} href={area.href} style={cardStyle(area.color)}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: `radial-gradient(circle at top right, ${hexToRgba(area.color, 0.22)}, transparent 34%)`,
              }}
            />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={pill(area.color)}>{area.tag}</div>
              <h2 style={{ margin: "14px 0 10px", fontSize: 24 }}>{area.title}</h2>
              <p style={{ margin: 0, color: C.muted, lineHeight: 1.65 }}>{area.description}</p>
            </div>
          </Link>
        ))}
      </section>

      <section
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.2fr) minmax(280px, .8fr)",
          gap: 16,
        }}
      >
        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 24,
            padding: 20,
            background: C.panel,
          }}
        >
          <div style={{ color: C.cyan, fontSize: 12, fontWeight: 900, letterSpacing: ".14em", textTransform: "uppercase" }}>
            Rapports rattachés
          </div>
          <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
            {REPORTS.map((report) => (
              <Link
                key={report.href}
                href={report.href}
                style={{
                  textDecoration: "none",
                  color: C.text,
                  border: `1px solid ${C.line}`,
                  borderRadius: 18,
                  padding: 16,
                  background: "rgba(255,255,255,.04)",
                }}
              >
                <strong style={{ display: "block", fontSize: 18 }}>{report.title}</strong>
                <span style={{ display: "block", marginTop: 8, color: C.muted, lineHeight: 1.6 }}>
                  {report.note}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 24,
            padding: 20,
            background: C.panelStrong,
          }}
        >
          <div style={{ color: C.amber, fontSize: 12, fontWeight: 900, letterSpacing: ".14em", textTransform: "uppercase" }}>
            Audit de doublons
          </div>
          <ul style={{ margin: "14px 0 0", paddingLeft: 18, color: C.muted, lineHeight: 1.8 }}>
            {LEGACY.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div
            style={{
              marginTop: 18,
              border: `1px solid ${C.line}`,
              borderRadius: 18,
              padding: 16,
              background: "rgba(255,255,255,.035)",
            }}
          >
            <strong style={{ display: "block" }}>Parcours recommandé</strong>
            <span style={{ display: "block", marginTop: 8, color: C.soft, lineHeight: 1.65 }}>
              Commencer par le cockpit qualité, puis ouvrir les rapports ou la gouvernance selon le besoin,
              au lieu de repartir depuis plusieurs sections parallèles.
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

function pill(color) {
  return {
    display: "inline-flex",
    alignItems: "center",
    border: `1px solid ${hexToRgba(color, 0.4)}`,
    color,
    background: hexToRgba(color, 0.12),
    borderRadius: 999,
    padding: "8px 12px",
    fontSize: 12,
    fontWeight: 900,
    letterSpacing: ".08em",
    textTransform: "uppercase",
  };
}

function hexToRgba(hex, alpha) {
  const safe = hex.replace("#", "");
  const normalized = safe.length === 3 ? safe.split("").map((part) => part + part).join("") : safe;
  const value = Number.parseInt(normalized, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
