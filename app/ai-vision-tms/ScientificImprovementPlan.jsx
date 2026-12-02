"use client";

import React from "react";

const improvements = [
  {
    id: 1,
    title: "Calibration pixel-centimètre",
    short: "Ajouter un objet de référence pour convertir pixels en centimètres.",
    method:
      "Ajouter un objet de référence visible dans la scène : règle graduée, feuille A4, repère ArUco ou carré calibré. Le système calcule ensuite un ratio cm/pixel.",
    measures:
      "Hauteur réelle du plan de travail, distance main-zone de prise, profondeur d'atteinte, largeur de zone de travail, distance opérateur-table.",
    why: "Sans calibration, l'IA peut détecter les objets mais ne peut pas garantir une mesure fiable en centimètres.",
    implementation:
      "Créer un module calibration demandant à l'utilisateur de sélectionner deux points d'un objet connu.",
  },
  {
    id: 2,
    title: "YOLO personnalisé textile SBM",
    short:
      "Entraîner un modèle textile SBM : table_coupe, machine_couture, rouleau_tissu, ciseaux, bac, outil, chaise, zone_prise, zone_depose.",
    method: "Créer un dataset annoté avec les objets réels du contexte textile SBM.",
    measures:
      "Reconnaissance fiable des postes, outils, supports, zones de prise et zones de dépôt.",
    why: "YOLO standard reconnaît surtout des classes génériques et ne comprend pas automatiquement les objets spécifiques SBM.",
    implementation:
      "Entraîner un YOLO personnalisé et l'intégrer dans VisionFusionPipeline.",
  },
  {
    id: 3,
    title: "Analyse main, poignet et doigts",
    short:
      "Ajouter un modèle main dédié pour doigts, pincement pouce-index, poignet neutre et répétitivité.",
    method:
      "Utiliser MMPose WholeBody, RTMW, MediaPipe Hands ou un modèle spécialisé gestes textile.",
    measures:
      "Poignet neutre, pincement pouce-index, ouverture de main, répétitivité, asymétrie main gauche/droite.",
    why: "Les TMS main/poignet dépendent aussi de la force, du pincement, de la répétition et de la posture des doigts.",
    implementation:
      "Créer un service hand_tracker séparé puis fusionner ses résultats avec MMPose body.",
  },
  {
    id: 4,
    title: "Analyse temporelle de toute la vidéo",
    short:
      "Calculer durée d'exposition par posture, fréquence des gestes, pics de risque et moments critiques.",
    method:
      "Analyser la vidéo en continu par échantillonnage de frames toutes les 0.5 s, 1 s ou 2 s.",
    measures:
      "Durée d'exposition, fréquence gestuelle, pics de risque, moments critiques, évolution du score TMS.",
    why: "Une posture risquée pendant une seconde n'a pas la même signification qu'une posture répétée pendant toute la tâche.",
    implementation:
      "Stocker les résultats frame par frame dans une timeline puis générer une analyse moment par moment.",
  },
  {
    id: 5,
    title: "Validation ergonomique terrain",
    short:
      "Comparer IA avec observation terrain, entretien opérateur et grilles RULA/REBA/OCRA selon la tâche.",
    method:
      "Croiser résultats IA, observation réelle, entretien opérateur, fiche prescrit/réel et grilles ergonomiques.",
    measures: "Diagnostic validé par IA + terrain + méthode ergonomique.",
    why: "L'IA mesure le visible, mais l'ergonomie doit intégrer fatigue, cadence, organisation et contraintes psychosociales.",
    implementation:
      "Ajouter une section validation terrain dans le PDF avec questions, observations et comparaison aux grilles.",
  },
];

export default function ScientificImprovementPlan() {
  return (
    <section style={styles.wrap}>
      <div style={styles.header}>
        <span style={styles.kicker}>6–7 · Amélioration scientifique du système</span>

        <h2 style={styles.title}>
          Prochaines améliorations recommandées et plan de fiabilisation
        </h2>

        <p style={styles.text}>
          Cette section transforme les améliorations en logique opérationnelle :
          mesure observable, interprétation, recommandation spécifique et justification
          scientifique. L'objectif est d'éviter les recommandations générales et de
          relier chaque décision à la situation réellement analysée.
        </p>
      </div>

      {/* ── Section 6 ── */}
      <div style={styles.summary}>
        <h3 style={styles.subTitle}>6. Prochaines améliorations recommandées du système</h3>

        <div style={styles.summaryGrid}>
          {improvements.map((item) => (
            // ✅ stable numeric id as key
            <article key={item.id} style={styles.summaryCard}>
              <strong style={styles.summaryCardTitle}>{item.title}</strong>
              <span>{item.short}</span>
            </article>
          ))}
        </div>
      </div>

      {/* ── Section 7 ── */}
      <div style={styles.detail}>
        <h3 style={styles.subTitle}>7. Plan scientifique d'amélioration et de fiabilisation</h3>

        <p style={styles.text}>
          Chaque axe relie une mesure observable à une interprétation, puis à une
          recommandation justifiée. Cela permet d'obtenir un diagnostic ergonomique
          fiable, mesurable et spécifique à chaque situation.
        </p>

        <div style={styles.cards}>
          {improvements.map((item) => (
            <article key={item.id} style={styles.card}>
              <h4 style={styles.cardTitle}>{item.title}</h4>
              <Row label="Méthode"                      value={item.method} />
              <Row label="Mesures produites"             value={item.measures} />
              <Row label="Pourquoi c'est nécessaire"    value={item.why} />
              <Row label="Implémentation ErgoAI_TMS"    value={item.implementation} />
            </article>
          ))}
        </div>
      </div>

      {/* ── Section 7.1 ── */}
      <div style={styles.logic}>
        <h3 style={styles.logicTitle}>7.1 Logique scientifique obligatoire</h3>

        {/* ✅ margin:0 — prevents browser default 1em top/bottom margins
            causing double-spacing inside the styled block              */}
        <p style={styles.logicText}>
          Chaque recommandation finale doit suivre la chaîne suivante :
        </p>
        <p style={{ ...styles.logicText, ...styles.logicChain }}>
          mesure observée → risque interprété → cause probable → recommandation spécifique → justification du choix.
        </p>
        <p style={styles.logicText}>
          Cette logique évite les recommandations générales et permet de produire
          des actions adaptées à la situation réellement observée.
        </p>
      </div>
    </section>
  );
}

function Row({ label, value }) {
  return (
    <div style={styles.row}>
      <strong style={styles.rowLabel}>{label}</strong>
      <span>{value}</span>
    </div>
  );
}

const styles = {
  wrap: {
    marginTop: "26px",
    padding: "28px",
    borderRadius: "32px",
    background:
      "radial-gradient(circle at 10% 10%, rgba(34,211,238,0.15), transparent 34%), radial-gradient(circle at 90% 20%, rgba(132,204,22,0.12), transparent 34%), rgba(15,23,42,0.92)",
    border: "1px solid rgba(255,255,255,0.14)",
    boxShadow: "0 24px 80px rgba(0,0,0,0.30)",
    color: "#eaf6ff",
  },
  header:   { maxWidth: "1050px", marginBottom: "22px" },
  kicker: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(34,211,238,0.12)",
    border: "1px solid rgba(34,211,238,0.26)",
    color: "#a5f3fc",
    fontSize: "12px",
    fontWeight: 950,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  title: {
    margin: "14px 0 10px",
    fontSize: "clamp(28px, 3.5vw, 52px)",
    lineHeight: 1,
    letterSpacing: "-0.05em",
  },
  subTitle: { margin: "0 0 14px", color: "#e0f2fe", fontSize: "24px" },
  text:     { color: "#cbd5e1", lineHeight: 1.75, fontSize: "16px" },
  summary:  { marginBottom: "22px" },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "14px",
  },
  summaryCard: {
    padding: "16px",
    borderRadius: "20px",
    background: "rgba(2,6,23,0.58)",
    border: "1px solid rgba(255,255,255,0.12)",
    display: "grid",
    gap: "8px",
    lineHeight: 1.55,
  },
  // ✅ distinct colour for summary card title
  summaryCardTitle: { color: "#a5f3fc" },
  detail: { marginTop: "20px" },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "16px",
    marginTop: "14px",
  },
  card: {
    padding: "18px",
    borderRadius: "24px",
    background: "rgba(2,6,23,0.62)",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  cardTitle: { margin: "0 0 14px", color: "#bbf7d0", fontSize: "20px" },
  row: {
    display: "grid",
    gap: "6px",
    padding: "12px",
    marginBottom: "10px",
    borderRadius: "16px",
    background: "rgba(255,255,255,0.055)",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "#cbd5e1",
    lineHeight: 1.55,
    boxSizing: "border-box", // ✅ safe padding
  },
  // ✅ label stands out from value
  rowLabel: { color: "#e0f2fe", fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.06em" },
  logic: {
    marginTop: "20px",
    padding: "18px",
    borderRadius: "22px",
    background: "rgba(251,191,36,0.10)",
    border: "1px solid rgba(251,191,36,0.22)",
    color: "#fde68a",
    lineHeight: 1.65,
    display: "grid",      // ✅ grid replaces stacked <p> default margins
    gap: "10px",
  },
  logicTitle: { margin: 0, color: "#fde68a" },
  // ✅ margin:0 kills browser UA 1em top/bottom on <p>
  logicText:  { margin: 0, color: "#fde68a" },
  // ✅ chain stands out visually
  logicChain: {
    padding: "10px 14px",
    borderRadius: "12px",
    background: "rgba(251,191,36,0.14)",
    border: "1px solid rgba(251,191,36,0.28)",
    fontWeight: 700,
  },
};