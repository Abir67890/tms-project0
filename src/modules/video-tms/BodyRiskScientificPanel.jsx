"use client";

import React, { useMemo, useState } from "react";

/**
 * BodyRiskScientificPanel.jsx
 * ------------------------------------------------------------
 * Rôle :
 * - Afficher une cartographie scientifique des risques corporels.
 * - Interpréter les segments issus de MediaPipe / analyse vidéo.
 * - Visualiser angles, inclinaisons, score segmentaire, score global.
 * - Expliquer le choix de l’échelle 0–100.
 * - Proposer une lecture ergonomique : REBA, RULA, OCRA, NIOSH.
 *
 * Important :
 * Ce composant NE lance PAS la caméra et NE fait PAS MediaPipe.
 * Il reçoit les résultats déjà calculés par ton moteur vidéo :
 *
 * <BodyRiskScientificPanel
 *   liveSegments={liveSegments}
 *   globalScore={globalScore}
 *   report={report}
 * />
 */

const C = {
  bg: "#05070B",
  card: "rgba(9,16,30,.86)",
  cardStrong: "rgba(13,22,38,.96)",
  card2: "rgba(255,255,255,.045)",
  card3: "rgba(5,7,11,.46)",
  line: "rgba(176,205,255,.18)",
  lineStrong: "rgba(176,205,255,.32)",
  text: "#EEF5FF",
  muted: "#92A4C5",
  cyan: "#45E7FF",
  green: "#7CFFB2",
  yellow: "#F5D061",
  orange: "#FF9A62",
  red: "#FF5C7A",
  violet: "#A88BFF",
  blue: "#6FA8FF",
};

const SCIENTIFIC_SCALE = [
  {
    min: 0,
    max: 39,
    label: "Faible",
    color: C.green,
    action: "Surveillance",
    meaning:
      "Posture proche d’une zone neutre. Le risque reste faible si la durée d’exposition, la répétitivité et la force restent maîtrisées.",
    decision:
      "Maintenir l’observation, conserver les bonnes pratiques et vérifier la durée d’exposition.",
  },
  {
    min: 40,
    max: 59,
    label: "Modéré",
    color: C.yellow,
    action: "Correction souhaitable",
    meaning:
      "Déviation posturale visible. Le risque peut devenir significatif si la posture est répétée, maintenue ou combinée à cadence élevée.",
    decision:
      "Corriger hauteur, distance, outil, cadence ou organisation du poste.",
  },
  {
    min: 60,
    max: 79,
    label: "Élevé",
    color: C.orange,
    action: "Action prioritaire",
    meaning:
      "Contrainte posturale importante : flexion, bras élevés, poignet dévié, tronc penché ou posture asymétrique.",
    decision:
      "Planifier une action ergonomique prioritaire et valider sur terrain avec observation complémentaire.",
  },
  {
    min: 80,
    max: 100,
    label: "Critique",
    color: C.red,
    action: "Action immédiate",
    meaning:
      "Exposition très défavorable si la posture est maintenue ou répétée. Le segment devient prioritaire dans le plan de prévention.",
    decision:
      "Réduire l’exposition immédiatement : redesign, aide technique, rotation, pause ou modification du geste.",
  },
];

const BODY_GROUPS = [
  {
    id: "neck",
    label: "Nuque",
    keys: ["nuque", "cervical", "neck"],
    explanation:
      "Région sensible aux flexions prolongées, tête avancée et plan visuel trop bas.",
  },
  {
    id: "shoulders",
    label: "Épaules",
    keys: ["épaule", "epaule", "shoulder"],
    explanation:
      "Région prioritaire lorsque les bras sont levés, éloignés du tronc ou maintenus.",
  },
  {
    id: "elbows",
    label: "Coudes",
    keys: ["coude", "elbow"],
    explanation:
      "Zone fonctionnelle autour de 90°–110°. Les amplitudes extrêmes augmentent la contrainte.",
  },
  {
    id: "wrists",
    label: "Poignets",
    keys: ["poignet", "wrist"],
    explanation:
      "Région critique pour gestes répétitifs, flexion/extension, déviation et force de préhension.",
  },
  {
    id: "trunk",
    label: "Tronc / lombaires",
    keys: ["tronc", "dos", "lombaire", "back", "trunk"],
    explanation:
      "Région très pondérée car la flexion du tronc augmente la charge lombaire.",
  },
  {
    id: "knees",
    label: "Genoux",
    keys: ["genou", "knee"],
    explanation:
      "Risque lié aux postures basses, accroupissement, instabilité et flexion prolongée.",
  },
];

const DEFAULT_DEMO_SEGMENTS = [
  {
    name: "Tronc / lombaires",
    angle: 142,
    inclination: 32,
    score: 72,
    confidence: 88,
    exposureHigh: 41,
  },
  {
    name: "Poignet droit",
    angle: 151,
    inclination: 24,
    score: 66,
    confidence: 84,
    exposureHigh: 37,
  },
  {
    name: "Épaule droite",
    angle: 79,
    inclination: 34,
    score: 62,
    confidence: 82,
    exposureHigh: 29,
  },
  {
    name: "Nuque / cervicales",
    angle: 151,
    inclination: 22,
    score: 54,
    confidence: 79,
    exposureHigh: 23,
  },
  {
    name: "Coude droit",
    angle: 121,
    inclination: 18,
    score: 38,
    confidence: 86,
    exposureHigh: 12,
  },
  {
    name: "Genou gauche",
    angle: 162,
    inclination: 11,
    score: 28,
    confidence: 78,
    exposureHigh: 8,
  },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : 0));
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getSegmentName(segment) {
  return segment?.name || segment?.segment || segment?.label || segment?.id || "Segment inconnu";
}

function getSegmentScore(segment) {
  return clamp(Number(segment?.score ?? segment?.riskScore ?? segment?.value ?? 0), 0, 100);
}

function getSegmentAngle(segment) {
  const value = segment?.angle ?? segment?.angleMean ?? segment?.meanAngle;
  return Number.isFinite(Number(value)) ? Math.round(Number(value)) : null;
}

function getSegmentInclination(segment) {
  const value = segment?.inclination ?? segment?.inclinationMean ?? segment?.tilt;
  return Number.isFinite(Number(value)) ? Math.round(Number(value)) : null;
}

function getSegmentConfidence(segment) {
  const value = segment?.confidence ?? segment?.visibility ?? segment?.quality;
  return Number.isFinite(Number(value)) ? clamp(Math.round(Number(value)), 0, 100) : null;
}

function getSegmentExposure(segment) {
  const value = segment?.exposureHigh ?? segment?.highExposure ?? segment?.exposure;
  return Number.isFinite(Number(value)) ? clamp(Math.round(Number(value)), 0, 100) : null;
}

function riskMeta(score) {
  const safeScore = clamp(score, 0, 100);
  return (
    SCIENTIFIC_SCALE.find((row) => safeScore >= row.min && safeScore <= row.max) ||
    SCIENTIFIC_SCALE[0]
  );
}

function riskColor(score) {
  return riskMeta(score).color;
}

function riskLabel(score) {
  return riskMeta(score).label;
}

function riskAction(score) {
  return riskMeta(score).action;
}

function average(values) {
  const valid = values.filter((v) => Number.isFinite(Number(v))).map(Number);
  if (!valid.length) return 0;
  return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
}

function matchKeys(segment, keys) {
  const name = normalizeText(getSegmentName(segment));
  return keys.some((key) => name.includes(normalizeText(key)));
}

function averageScore(liveSegments, keys) {
  const arr = Array.isArray(liveSegments) ? liveSegments : [];
  const selected = arr.filter((segment) => matchKeys(segment, keys));
  if (!selected.length) return 0;
  return average(selected.map(getSegmentScore));
}

function findSegment(liveSegments, keys) {
  const arr = Array.isArray(liveSegments) ? liveSegments : [];
  return arr.find((segment) => matchKeys(segment, keys));
}

function buildSegmentInterpretation(segment) {
  if (!segment) {
    return {
      biomeca:
        "Aucun segment sélectionné. Lance l’analyse vidéo ou active le mode démo pour afficher l’interprétation.",
      why:
        "Le panel attend des segments calculés par MediaPipe : nom, angle, inclinaison, score et confiance.",
      prevention:
        "Démarrer la caméra, lancer l’analyse, puis vérifier que les landmarks corporels sont détectés.",
    };
  }

  const name = normalizeText(getSegmentName(segment));
  const score = getSegmentScore(segment);
  const meta = riskMeta(score);

  let biomeca =
    "Le score est construit à partir de l’écart angulaire, de l’inclinaison et de l’intensité de déviation posturale.";
  let why =
    "Plus la posture s’éloigne d’une zone neutre, plus la contrainte musculo-squelettique augmente.";
  let prevention =
    "Réduire l’écart postural, limiter la durée d’exposition et vérifier le poste en observation terrain.";

  if (name.includes("poignet") || name.includes("wrist")) {
    biomeca =
      "Le poignet est sensible aux flexions/extensions et déviations répétées. Une posture non neutre augmente les contraintes sur les tendons, les gaines et la zone du canal carpien.";
    why =
      "Le niveau augmente lorsque le poignet reste dévié, surtout avec force de préhension, outil mal orienté ou répétitivité élevée.";
    prevention =
      "Garder le poignet neutre, aligner main-outil-avant-bras, réduire la force de serrage et intégrer des micro-pauses.";
  } else if (name.includes("epaule") || name.includes("shoulder")) {
    biomeca =
      "L’élévation du bras augmente le moment mécanique sur l’épaule et sollicite deltoïde, trapèze et coiffe des rotateurs.";
    why =
      "Le risque augmente lorsque le bras s’éloigne du corps, reste levé ou travaille hors de la zone de confort.";
    prevention =
      "Rapprocher les objets, réduire la hauteur de travail, éviter les bras levés et placer l’outil dans la zone d’atteinte proche.";
  } else if (name.includes("coude") || name.includes("elbow")) {
    biomeca =
      "Le coude proche de 90°–110° est souvent plus favorable. Les amplitudes extrêmes ou répétées augmentent la charge tendineuse.";
    why =
      "Le score augmente si l’angle du coude s’éloigne de la zone fonctionnelle confortable ou si le geste est rapide et répétitif.";
    prevention =
      "Stabiliser l’avant-bras, garder le coude proche du tronc, ajuster la hauteur du support et réduire les extensions extrêmes.";
  } else if (
    name.includes("tronc") ||
    name.includes("dos") ||
    name.includes("lombaire") ||
    name.includes("back") ||
    name.includes("trunk")
  ) {
    biomeca =
      "La flexion du tronc augmente les contraintes lombaires, surtout si elle est combinée avec charge, torsion ou maintien prolongé.";
    why =
      "L’échelle priorise le tronc car les flexions lombaires répétées sont fortement contributives aux TMS et douleurs du rachis.";
    prevention =
      "Rapprocher la charge, ajuster la hauteur, éviter flexion + torsion, organiser la zone de travail en face de l’opérateur.";
  } else if (name.includes("nuque") || name.includes("cervical") || name.includes("neck")) {
    biomeca =
      "La flexion cervicale maintenue augmente la contrainte sur les muscles cervicaux et peut indiquer un plan visuel trop bas.";
    why =
      "Le score monte lorsque la tête s’avance, s’incline ou reste durablement en flexion par rapport au tronc.";
    prevention =
      "Remonter la zone visuelle, rapprocher l’information utile, améliorer l’éclairage et réduire la nécessité de baisser la tête.";
  } else if (name.includes("genou") || name.includes("knee")) {
    biomeca =
      "Les flexions importantes du genou peuvent traduire accroupissement, posture basse, instabilité ou hauteur de travail inadaptée.";
    why =
      "Le score augmente si la posture demande une flexion importante ou une station instable, surtout si elle est maintenue.";
    prevention =
      "Réduire les postures basses, stabiliser les appuis, adapter la hauteur et alterner les positions.";
  }

  return {
    biomeca,
    why: `${why} Niveau actuel : ${meta.label}.`,
    prevention,
  };
}

function computeMethodValues(globalScore, report) {
  const score = clamp(globalScore, 0, 100);

  return {
    reba: report?.methods?.REBA ?? report?.methods?.REBA_estime ?? clamp(Math.round(score / 8.5 + 1), 1, 15),
    rula: report?.methods?.RULA ?? report?.methods?.RULA_estime ?? clamp(Math.round(score / 14 + 1), 1, 7),
    ocra:
      report?.methods?.OCRA ??
      report?.methods?.OCRA_proxy ??
      Number(clamp(score / 18 + 1.1, 1, 9.9).toFixed(2)),
    niosh:
      report?.methods?.NIOSH_LI ??
      report?.methods?.NIOSH_LI_proxy ??
      Number(clamp(score / 36 + 0.55, 0.4, 4.5).toFixed(2)),
  };
}

function PanelCard({ title, subtitle, children, style }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 24,
        padding: 16,
        background: C.card2,
        ...style,
      }}
    >
      {title ? <strong>{title}</strong> : null}
      {subtitle ? (
        <p style={{ margin: "8px 0 14px", color: C.muted, lineHeight: 1.55, fontSize: 13 }}>
          {subtitle}
        </p>
      ) : null}
      {children}
    </section>
  );
}

function Bar({ label, value, detail, compact = false }) {
  const safe = clamp(value, 0, 100);
  const color = riskColor(safe);

  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: compact ? 14 : 16,
        padding: compact ? 10 : 12,
        background: C.card3,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <strong>{label}</strong>
        <strong style={{ color }}>{safe}/100</strong>
      </div>

      <div
        style={{
          height: compact ? 7 : 9,
          borderRadius: 99,
          marginTop: 9,
          background: "rgba(255,255,255,.08)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${safe}%`,
            height: "100%",
            borderRadius: 99,
            background: `linear-gradient(90deg, ${C.green}, ${C.yellow}, ${C.orange}, ${C.red})`,
          }}
        />
      </div>

      {detail ? (
        <div style={{ marginTop: 7, color: C.muted, fontSize: 12, lineHeight: 1.45 }}>
          {detail}
        </div>
      ) : null}
    </div>
  );
}

function BodyMap({ liveSegments = [] }) {
  const head = averageScore(liveSegments, ["nuque", "cervical", "neck"]);
  const shoulders = averageScore(liveSegments, ["épaule", "epaule", "shoulder"]);
  const elbows = averageScore(liveSegments, ["coude", "elbow"]);
  const wrists = averageScore(liveSegments, ["poignet", "wrist"]);
  const trunk = averageScore(liveSegments, ["tronc", "dos", "lombaire", "back", "trunk"]);
  const knees = averageScore(liveSegments, ["genou", "knee"]);

  const zones = [
    { id: "head", label: "Nuque", score: head, x: 50, y: 9, w: 12, h: 12, rx: 6 },
    { id: "shoulders", label: "Épaules", score: shoulders, x: 34, y: 24, w: 44, h: 10, rx: 5 },
    { id: "trunk", label: "Tronc", score: trunk, x: 42, y: 35, w: 26, h: 35, rx: 9 },
    { id: "elbowL", label: "Coude G", score: elbows, x: 23, y: 44, w: 10, h: 10, rx: 5 },
    { id: "elbowR", label: "Coude D", score: elbows, x: 78, y: 44, w: 10, h: 10, rx: 5 },
    { id: "wristL", label: "Poignet G", score: wrists, x: 15, y: 65, w: 10, h: 10, rx: 5 },
    { id: "wristR", label: "Poignet D", score: wrists, x: 87, y: 65, w: 10, h: 10, rx: 5 },
    { id: "kneeL", label: "Genou G", score: knees, x: 39, y: 82, w: 10, h: 10, rx: 5 },
    { id: "kneeR", label: "Genou D", score: knees, x: 62, y: 82, w: 10, h: 10, rx: 5 },
  ];

  const rows = [
    ["Nuque", head],
    ["Épaules", shoulders],
    ["Coudes", elbows],
    ["Poignets", wrists],
    ["Tronc / lombaires", trunk],
    ["Genoux", knees],
  ];

  return (
    <PanelCard
      title="Carte corporelle dynamique des risques"
      subtitle="Couleur = niveau biomécanique moyen par région corporelle. La carte se met à jour avec les segments détectés."
      style={{
        background:
          "radial-gradient(circle at 50% 15%, rgba(69,231,255,.14), transparent 42%), rgba(255,255,255,.035)",
      }}
    >
      <svg viewBox="0 0 110 110" style={{ width: "100%", maxHeight: 430, marginTop: 6 }}>
        <defs>
          <filter id="bodyGlow">
            <feGaussianBlur stdDeviation="1.8" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <line x1="56" y1="21" x2="56" y2="96" stroke="rgba(238,245,255,.16)" strokeWidth="3" strokeLinecap="round" />
        <line x1="36" y1="30" x2="21" y2="69" stroke="rgba(238,245,255,.13)" strokeWidth="7" strokeLinecap="round" />
        <line x1="76" y1="30" x2="93" y2="69" stroke="rgba(238,245,255,.13)" strokeWidth="7" strokeLinecap="round" />
        <line x1="48" y1="69" x2="43" y2="101" stroke="rgba(238,245,255,.13)" strokeWidth="8" strokeLinecap="round" />
        <line x1="64" y1="69" x2="70" y2="101" stroke="rgba(238,245,255,.13)" strokeWidth="8" strokeLinecap="round" />

        {zones.map((zone) => (
          <g key={zone.id} filter="url(#bodyGlow)">
            <rect
              x={zone.x}
              y={zone.y}
              width={zone.w}
              height={zone.h}
              rx={zone.rx}
              fill={riskColor(zone.score)}
              opacity={zone.score ? 0.94 : 0.2}
              stroke="rgba(255,255,255,.55)"
              strokeWidth=".4"
            />
            {zone.score > 0 ? (
              <text
                x={zone.x + zone.w / 2}
                y={zone.y + zone.h / 2 + 1.4}
                textAnchor="middle"
                fontSize="3.1"
                fontWeight="900"
                fill="#05070B"
              >
                {zone.score}
              </text>
            ) : null}
          </g>
        ))}
      </svg>

      <div style={{ display: "grid", gap: 8 }}>
        {rows.map(([name, score]) => (
          <div
            key={name}
            style={{
              display: "grid",
              gridTemplateColumns: "125px 1fr 72px",
              gap: 8,
              alignItems: "center",
              fontSize: 12,
            }}
          >
            <span style={{ color: C.muted }}>{name}</span>
            <div
              style={{
                height: 7,
                borderRadius: 99,
                background: "rgba(255,255,255,.08)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${clamp(score, 0, 100)}%`,
                  background: riskColor(score),
                  borderRadius: 99,
                }}
              />
            </div>
            <strong style={{ color: riskColor(score), textAlign: "right" }}>{score}/100</strong>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}

function ScientificScale() {
  return (
    <PanelCard
      title="Échelle scientifique utilisée"
      subtitle="Le score IA 0–100 est une normalisation visuelle des déviations posturales détectées. Il ne remplace pas une cotation REBA/RULA/OCRA complète, mais il sert à prioriser les segments corporels à analyser."
    >
      <div style={{ display: "grid", gap: 10 }}>
        {SCIENTIFIC_SCALE.map((row) => (
          <div
            key={row.label}
            style={{
              display: "grid",
              gridTemplateColumns: "82px 90px 1fr",
              gap: 10,
              alignItems: "start",
              border: `1px solid ${C.line}`,
              borderRadius: 16,
              padding: 10,
              background: C.card3,
            }}
          >
            <strong style={{ color: row.color }}>
              {row.min}–{row.max}
            </strong>
            <strong>{row.label}</strong>
            <div style={{ color: C.muted, fontSize: 12, lineHeight: 1.5 }}>
              {row.meaning}
              <br />
              <span style={{ color: C.text }}>{row.decision}</span>
            </div>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}

function MethodChoice({ globalScore = 0, report = null }) {
  const values = computeMethodValues(globalScore, report);

  const methods = [
    {
      name: "REBA",
      value: values.reba,
      color: C.cyan,
      text: "Corps entier : tronc, nuque, jambes, bras, postures variables. Pertinent pour diagnostic global de posture.",
      why: "Choisi ici car la vidéo donne une lecture multi-segments du corps entier.",
    },
    {
      name: "RULA",
      value: values.rula,
      color: C.violet,
      text: "Membres supérieurs : épaules, coudes, poignets, nuque. Pertinent pour gestes fins et répétitifs.",
      why: "Choisi si les segments dominants sont épaules, coudes, poignets ou nuque.",
    },
    {
      name: "OCRA",
      value: values.ocra,
      color: C.yellow,
      text: "Répétitivité des membres supérieurs : fréquence, récupération, force, posture.",
      why: "Choisi comme proxy lorsque les gestes répétitifs des bras/poignets dominent.",
    },
    {
      name: "NIOSH LI",
      value: values.niosh,
      color: C.orange,
      text: "Manutention/levage : poids, distance, hauteur, asymétrie, fréquence.",
      why: "Choisi si l’activité implique charge, levage ou déplacement de matière.",
    },
  ];

  return (
    <PanelCard
      title="Pourquoi ces méthodes ergonomiques ?"
      subtitle="La vidéo IA donne un prédiagnostic visuel. Les méthodes ergonomiques donnent ensuite une lecture professionnelle selon le type d’activité : corps entier, membres supérieurs, répétitivité ou manutention."
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
        {methods.map((method) => (
          <div
            key={method.name}
            style={{
              border: `1px solid ${C.line}`,
              borderRadius: 16,
              padding: 12,
              background: C.card3,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <strong style={{ color: method.color }}>{method.name}</strong>
              <strong>{method.value}</strong>
            </div>
            <div style={{ marginTop: 7, color: C.muted, fontSize: 12, lineHeight: 1.5 }}>
              {method.text}
            </div>
            <div style={{ marginTop: 8, color: C.text, fontSize: 12, lineHeight: 1.45 }}>
              {method.why}
            </div>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}

function SegmentExplanation({ segment }) {
  if (!segment) {
    return <div style={{ color: C.muted }}>Lance l’analyse ou active le mode démo pour afficher l’explication.</div>;
  }

  const name = getSegmentName(segment);
  const score = getSegmentScore(segment);
  const angle = getSegmentAngle(segment);
  const inc = getSegmentInclination(segment);
  const confidence = getSegmentConfidence(segment);
  const exposure = getSegmentExposure(segment);
  const meta = riskMeta(score);
  const interpretation = buildSegmentInterpretation(segment);

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <strong>{name}</strong>
          <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
            Angle : {angle ?? "--"}° · Inclinaison : {inc ?? "--"}°
            {confidence !== null ? ` · Confiance : ${confidence}%` : ""}
            {exposure !== null ? ` · Exposition élevée : ${exposure}%` : ""}
          </div>
        </div>
        <strong style={{ color: meta.color, fontSize: 24 }}>{score}/100</strong>
      </div>

      <div
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 16,
          padding: 12,
          background: C.card3,
          lineHeight: 1.55,
          color: C.muted,
          fontSize: 13,
        }}
      >
        <strong style={{ color: C.text }}>Interprétation biomécanique : </strong>
        {interpretation.biomeca}
      </div>

      <div
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 16,
          padding: 12,
          background: C.card3,
          lineHeight: 1.55,
          color: C.muted,
          fontSize: 13,
        }}
      >
        <strong style={{ color: C.text }}>Pourquoi ce niveau ? </strong>
        {interpretation.why}
      </div>

      <div
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 16,
          padding: 12,
          background: C.card3,
          lineHeight: 1.55,
          fontSize: 13,
        }}
      >
        <strong style={{ color: meta.color }}>
          {meta.label} · {meta.action} :{" "}
        </strong>
        {interpretation.prevention}
      </div>
    </div>
  );
}

function PriorityMatrix({ segments = [] }) {
  const items = segments.slice(0, 9);

  return (
    <PanelCard
      title="Matrice priorité terrain"
      subtitle="Positionnement visuel : plus le point est à droite et haut, plus la correction doit être prioritaire."
    >
      <div
        style={{
          position: "relative",
          height: 280,
          border: `1px solid ${C.line}`,
          borderRadius: 20,
          background:
            "linear-gradient(90deg, rgba(124,255,178,.08), rgba(245,208,97,.08), rgba(255,92,122,.10)), rgba(5,7,11,.40)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 14,
            top: 12,
            color: C.muted,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          Intensité / risque
        </div>
        <div
          style={{
            position: "absolute",
            right: 14,
            bottom: 12,
            color: C.muted,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          Exposition / confiance
        </div>

        {[25, 50, 75].map((p) => (
          <React.Fragment key={p}>
            <div
              style={{
                position: "absolute",
                left: `${p}%`,
                top: 0,
                bottom: 0,
                width: 1,
                background: "rgba(255,255,255,.08)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${p}%`,
                left: 0,
                right: 0,
                height: 1,
                background: "rgba(255,255,255,.08)",
              }}
            />
          </React.Fragment>
        ))}

        {items.map((segment, index) => {
          const score = getSegmentScore(segment);
          const confidence = getSegmentConfidence(segment) ?? 50;
          const exposure = getSegmentExposure(segment) ?? confidence;
          const x = clamp((exposure + confidence) / 2, 8, 92);
          const y = 100 - clamp(score, 8, 92);
          const color = riskColor(score);

          return (
            <div
              key={`${getSegmentName(segment)}-${index}`}
              title={getSegmentName(segment)}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: `${y}%`,
                transform: "translate(-50%, -50%)",
                width: 42,
                height: 42,
                borderRadius: 999,
                display: "grid",
                placeItems: "center",
                background: color,
                color: "#05070B",
                fontWeight: 950,
                boxShadow: `0 0 22px ${color}`,
                border: "1px solid rgba(255,255,255,.65)",
              }}
            >
              {score}
            </div>
          );
        })}
      </div>
    </PanelCard>
  );
}

function DataQualityPanel({ segments = [], globalScore = 0 }) {
  const confidence = average(segments.map(getSegmentConfidence).filter((v) => v !== null));
  const exposure = average(segments.map(getSegmentExposure).filter((v) => v !== null));
  const detected = segments.length;
  const critical = segments.filter((s) => getSegmentScore(s) >= 80).length;
  const high = segments.filter((s) => getSegmentScore(s) >= 60).length;

  const rows = [
    ["Segments détectés", detected, C.cyan],
    ["Confiance moyenne", confidence || 0, C.green],
    ["Exposition élevée moyenne", exposure || 0, C.yellow],
    ["Segments ≥ 60", high, C.orange],
    ["Segments ≥ 80", critical, C.red],
  ];

  return (
    <PanelCard
      title="Qualité de mesure et fiabilité"
      subtitle="Cette zone aide à distinguer un vrai signal ergonomique d’une détection insuffisante."
    >
      <div style={{ display: "grid", gap: 10 }}>
        {rows.map(([label, value, color]) => (
          <div
            key={label}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 12,
              alignItems: "center",
              border: `1px solid ${C.line}`,
              borderRadius: 14,
              padding: 10,
              background: C.card3,
            }}
          >
            <span style={{ color: C.muted }}>{label}</span>
            <strong style={{ color }}>
              {typeof value === "number" && label.includes("moyenne") ? `${value}%` : value}
            </strong>
          </div>
        ))}

        <div
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 14,
            padding: 10,
            background: C.card3,
            color: C.muted,
            lineHeight: 1.55,
            fontSize: 12,
          }}
        >
          <strong style={{ color: C.text }}>Lecture : </strong>
          Score global actuel {globalScore}/100. Si la confiance est basse, vérifier lumière, cadrage,
          corps entier visible et stabilité caméra.
        </div>
      </div>
    </PanelCard>
  );
}

export default function BodyRiskScientificPanel({
  liveSegments = [],
  globalScore = 0,
  report = null,
  title = "Visualisation scientifique des segments corporels",
  allowDemo = true,
}) {
  const [selectedName, setSelectedName] = useState("");
  const [demoEnabled, setDemoEnabled] = useState(false);

  const sourceSegments = useMemo(() => {
    const live = Array.isArray(liveSegments) ? liveSegments : [];
    if (live.length) return live;
    if (allowDemo && demoEnabled) return DEFAULT_DEMO_SEGMENTS;
    return [];
  }, [liveSegments, allowDemo, demoEnabled]);

  const sorted = useMemo(() => {
    return [...sourceSegments].sort((a, b) => getSegmentScore(b) - getSegmentScore(a));
  }, [sourceSegments]);

  const computedGlobal = useMemo(() => {
    if (Number.isFinite(Number(globalScore)) && Number(globalScore) > 0) {
      return clamp(Math.round(Number(globalScore)), 0, 100);
    }

    if (sorted.length) {
      return average(sorted.map(getSegmentScore));
    }

    return 0;
  }, [globalScore, sorted]);

  const selected = useMemo(() => {
    return (
      sorted.find((segment) => getSegmentName(segment) === selectedName) ||
      sorted[0] ||
      null
    );
  }, [sorted, selectedName]);

  const trunk = findSegment(sorted, ["tronc", "dos", "lombaire", "back", "trunk"]);
  const shoulder = findSegment(sorted, ["épaule", "epaule", "shoulder"]);
  const wrist = findSegment(sorted, ["poignet", "wrist"]);
  const neck = findSegment(sorted, ["nuque", "cervical", "neck"]);

  const globalMeta = riskMeta(computedGlobal);

  return (
    <section
      style={{
        display: "grid",
        gap: 16,
        border: `1px solid ${C.lineStrong}`,
        borderRadius: 30,
        padding: 18,
        color: C.text,
        background:
          "radial-gradient(circle at 0% 0%, rgba(69,231,255,.13), transparent 35%), linear-gradient(145deg, rgba(13,22,38,.94), rgba(7,11,20,.90))",
        boxShadow: "0 24px 80px rgba(0,0,0,.35)",
      }}
    >
      <header
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 16,
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              color: C.cyan,
              fontWeight: 950,
              letterSpacing: 1.2,
              fontSize: 12,
              textTransform: "uppercase",
            }}
          >
            Scientific body risk mapping · segments · inclinaisons · interprétation
          </div>

          <h2 style={{ margin: "6px 0 6px", fontSize: 26, letterSpacing: -0.8 }}>
            {title}
          </h2>

          <p style={{ margin: 0, color: C.muted, lineHeight: 1.6 }}>
            Analyse des régions corporelles, angles articulaires, inclinaisons, niveau de risque,
            justification biomécanique et priorisation ergonomique.
          </p>

          {!sorted.length ? (
            <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 10 }}>
              <div
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 999,
                  padding: "8px 12px",
                  color: C.yellow,
                  background: "rgba(245,208,97,.08)",
                  fontSize: 12,
                  fontWeight: 850,
                }}
              >
                Aucun segment live reçu
              </div>

              {allowDemo ? (
                <button
                  type="button"
                  onClick={() => setDemoEnabled((v) => !v)}
                  style={{
                    border: `1px solid ${C.line}`,
                    borderRadius: 999,
                    padding: "8px 12px",
                    color: C.text,
                    background: demoEnabled
                      ? "rgba(124,255,178,.16)"
                      : "rgba(69,231,255,.10)",
                    cursor: "pointer",
                    fontWeight: 850,
                  }}
                >
                  {demoEnabled ? "Désactiver démo" : "Activer démo visuelle"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div
          style={{
            minWidth: 160,
            textAlign: "center",
            border: `1px solid ${C.line}`,
            borderRadius: 22,
            padding: 14,
            background: C.card2,
          }}
        >
          <div style={{ color: C.muted, fontSize: 12 }}>Score global</div>
          <strong style={{ color: globalMeta.color, fontSize: 42, lineHeight: 1 }}>
            {computedGlobal}
          </strong>
          <div style={{ color: globalMeta.color, fontWeight: 900 }}>{globalMeta.label}</div>
          <div style={{ color: C.muted, fontSize: 11, marginTop: 5 }}>{globalMeta.action}</div>
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(340px, .85fr) minmax(480px, 1.15fr)",
          gap: 16,
        }}
      >
        <BodyMap liveSegments={sorted} />

        <div style={{ display: "grid", gap: 12 }}>
          <PanelCard title="Segments prioritaires">
            <div style={{ display: "grid", gap: 10 }}>
              {sorted.length ? (
                sorted.slice(0, 10).map((segment, index) => {
                  const name = getSegmentName(segment);
                  const score = getSegmentScore(segment);
                  const angle = getSegmentAngle(segment);
                  const inc = getSegmentInclination(segment);
                  const confidence = getSegmentConfidence(segment);
                  const selectedActive = selected && getSegmentName(selected) === name;

                  return (
                    <button
                      key={`${name}-${index}`}
                      type="button"
                      onClick={() => setSelectedName(name)}
                      style={{
                        border: `1px solid ${selectedActive ? riskColor(score) : C.line}`,
                        borderRadius: 16,
                        padding: 12,
                        background: selectedActive ? "rgba(69,231,255,.08)" : C.card3,
                        color: C.text,
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                        <strong>{name}</strong>
                        <strong style={{ color: riskColor(score) }}>{score}/100</strong>
                      </div>
                      <div style={{ marginTop: 6, color: C.muted, fontSize: 12 }}>
                        Angle {angle ?? "--"}° · Inclinaison {inc ?? "--"}° · {riskLabel(score)}
                        {confidence !== null ? ` · Confiance ${confidence}%` : ""}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div style={{ color: C.muted, lineHeight: 1.6 }}>
                  Aucun segment live. Lance l’analyse caméra ou active le mode démo visuelle.
                </div>
              )}
            </div>
          </PanelCard>

          <PanelCard title="Explication du segment sélectionné">
            <SegmentExplanation segment={selected} />
          </PanelCard>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12 }}>
        <Bar
          label="Tronc"
          value={getSegmentScore(trunk)}
          detail="Flexion du dos, posture penchée, contrainte lombaire."
        />
        <Bar
          label="Épaules"
          value={getSegmentScore(shoulder)}
          detail="Bras levés, éloignés du corps ou maintenus en contrainte."
        />
        <Bar
          label="Poignets"
          value={getSegmentScore(wrist)}
          detail="Flexions/extensions, déviations et gestes répétitifs."
        />
        <Bar
          label="Nuque"
          value={getSegmentScore(neck)}
          detail="Flexion cervicale, tête avancée ou mauvais plan visuel."
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ScientificScale />
        <MethodChoice globalScore={computedGlobal} report={report} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 16 }}>
        <PriorityMatrix segments={sorted} />
        <DataQualityPanel segments={sorted} globalScore={computedGlobal} />
      </div>

      <PanelCard
        title="Lecture ergonomique globale"
        subtitle="Synthèse interprétative automatique construite à partir des segments corporels les plus risqués."
      >
        <div style={{ color: C.muted, lineHeight: 1.65, fontSize: 13 }}>
          <strong style={{ color: C.text }}>Conclusion : </strong>
          le score global actuel est{" "}
          <strong style={{ color: globalMeta.color }}>{computedGlobal}/100</strong>, classé{" "}
          <strong style={{ color: globalMeta.color }}>{globalMeta.label}</strong>.{" "}
          {sorted.length ? (
            <>
              Les segments prioritaires sont{" "}
              <strong style={{ color: C.text }}>
                {sorted
                  .slice(0, 3)
                  .map((segment) => getSegmentName(segment))
                  .join(", ")}
              </strong>
              . L’action recommandée est :{" "}
              <strong style={{ color: globalMeta.color }}>{globalMeta.action}</strong>.
            </>
          ) : (
            <>
              Aucun segment live n’est encore disponible. Le panel attend les données `liveSegments`
              générées par ton moteur MediaPipe.
            </>
          )}
        </div>
      </PanelCard>
    </section>
  );
}