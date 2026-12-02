"use client";

export default function QualityVisibleProofAddon() {
  return (
    <section
      style={{
        maxWidth: 1740,
        margin: "28px auto 52px",
        padding: "0 18px",
        fontFamily: "Inter, system-ui, sans-serif",
        color: "#07111F"
      }}
    >
      <div
        style={{
          borderRadius: 38,
          padding: 30,
          background:
            "linear-gradient(135deg, rgba(255,255,255,.98), rgba(248,250,252,.95)), radial-gradient(circle at 100% 0%, rgba(6,182,212,.18), transparent 34%), radial-gradient(circle at 0% 0%, rgba(183,227,0,.20), transparent 32%)",
          border: "1px solid rgba(255,255,255,.26)",
          boxShadow: "0 36px 120px rgba(0,0,0,.30)"
        }}
      >
        <div
          style={{
            display: "inline-flex",
            borderRadius: 999,
            padding: "8px 12px",
            background: "rgba(183,227,0,.18)",
            color: "#607A00",
            border: "1px solid rgba(183,227,0,.38)",
            fontSize: 11,
            fontWeight: 950,
            letterSpacing: 1.1,
            textTransform: "uppercase"
          }}
        >
          V8 real module · visible · additive · no deletion
        </div>

        <h2
          style={{
            margin: "14px 0 8px",
            fontSize: "clamp(34px, 4.4vw, 72px)",
            lineHeight: .92,
            letterSpacing: -3.4
          }}
        >
          Analyse qualité industrielle avancée
        </h2>

        <p
          style={{
            maxWidth: 1120,
            color: "#64748B",
            lineHeight: 1.65,
            fontSize: 15
          }}
        >
          Le bloc test rouge est remplacé par ce module réel. On ajoutera maintenant les onglets
          analytiques complets : Rapport correctif, Pareto, Ishikawa 5M, Matrice détection/criticité
          et Données éditables, sans supprimer ton cockpit existant.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 14,
            marginTop: 20
          }}
        >
          <Metric label="Défaut prioritaire" value="Erreur dimensionnelle" color="#DC2626" note="Coupe textile · RPN 280" />
          <Metric label="Late risk" value="38.6%" color="#EA580C" note="Poids des défauts détectés trop tard." />
          <Metric label="Actionability" value="82/100" color="#16A34A" note="Preuve + action + contrôle." />
          <Metric label="Vital few" value="2" color="#7C3AED" note="Défauts dans la zone 80/20." />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, note, color }) {
  return (
    <article
      style={{
        border: "1px solid #D9E2EC",
        borderRadius: 24,
        background: "white",
        padding: 14,
        boxShadow: "0 12px 36px rgba(15,23,42,.08)"
      }}
    >
      <span
        style={{
          display: "block",
          color: "#64748B",
          fontSize: 10,
          fontWeight: 950,
          textTransform: "uppercase",
          letterSpacing: ".08em",
          marginBottom: 8
        }}
      >
        {label}
      </span>
      <strong style={{ display: "block", fontSize: 26, lineHeight: 1, color }}>
        {value}
      </strong>
      <p style={{ margin: "8px 0 0", color: "#64748B", fontSize: 12, lineHeight: 1.45 }}>
        {note}
      </p>
    </article>
  );
}