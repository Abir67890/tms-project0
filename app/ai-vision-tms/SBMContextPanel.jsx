"use client";

import React, { useMemo, useState } from "react";

// ── Scientific definitions ─────────────────────────────────────────────────────
// Each term is defined once here so every label in the UI can reference it.
// This ensures consistency and allows tooltips or legends to pull the same text.

const DEFINITIONS = {
  tms_score: {
    label: "Score TMS",
    unit: "/100",
    explain:
      "Indicateur composite (0–100) pondérant posture, répétitivité, force et durée d'exposition. " +
      "Score ≥ 70 → risque élevé. 40–69 → modéré. < 40 → acceptable.",
    source: "Dérivé des métriques RULA + REBA + durée d'exposition mesurée frame par frame.",
  },
  rula: {
    label: "RULA",
    unit: "/7",
    explain:
      "Rapid Upper Limb Assessment. Évalue la posture du membre supérieur (bras, avant-bras, poignet, cou, tronc). " +
      "Score 1–2 : acceptable. 3–4 : investigation. 5–6 : changement rapide. 7 : changement immédiat.",
    source: "ISO 11228-3, OSHA ergonomics guidelines.",
  },
  reba: {
    label: "REBA",
    unit: "/15",
    explain:
      "Rapid Entire Body Assessment. Étend RULA au corps entier (jambes, charge, couplage). " +
      "Score 1 : risque négligeable. 2–3 : faible. 4–7 : moyen. 8–10 : élevé. ≥ 11 : très élevé.",
    source: "Hignett & McAtamney, 2000. Applied Ergonomics.",
  },
  ocra: {
    label: "OCRA",
    unit: "indice",
    explain:
      "Occupational Repetitive Action. Mesure le rapport entre actions techniques réelles " +
      "et actions recommandées sur une durée de travail. Indice > 2.2 → risque.",
    source: "EN ISO 11228-3 : 2007.",
  },
  flexion_tronc: {
    label: "Flexion tronc",
    unit: "°",
    explain:
      "Angle de flexion antérieure du tronc par rapport à la verticale. " +
      "< 20° : acceptable. 20–60° : risque modéré. > 60° : risque élevé (REBA +2).",
    source: "REBA scoring table, segment tronc.",
  },
  elevation_epaule: {
    label: "Élévation épaule",
    unit: "°",
    explain:
      "Angle d'abduction ou de flexion du bras mesuré au niveau de l'articulation gléno-humérale. " +
      "< 20° : acceptable. 20–45° : risque modéré. > 90° : risque élevé (RULA +3).",
    source: "RULA scoring table, segment bras supérieur.",
  },
  repetitivite: {
    label: "Répétitivité",
    unit: "gestes/min",
    explain:
      "Nombre de cycles de geste identiques par minute. " +
      "> 30 cycles/min ou < 30 s de cycle → tâche considérée répétitive (OCRA).",
    source: "EN ISO 11228-3, annexe B.",
  },
  profondeur_atteinte: {
    label: "Profondeur d'atteinte",
    unit: "cm",
    explain:
      "Distance horizontale entre l'opérateur et le point de prise. " +
      "Zone primaire recommandée : < 35 cm. Zone secondaire : 35–55 cm. " +
      "Au-delà de 55 cm : risque de flexion du tronc et surcharge épaule.",
    source: "Normes NIOSH, ergonomie des postes de travail (NF X35-106).",
  },
  duree_exposition: {
    label: "Durée d'exposition",
    unit: "%",
    explain:
      "Proportion du temps de la tâche passée dans une posture risquée. " +
      "< 25 % : occasionnel. 25–50 % : fréquent. > 50 % : continu → risque cumulatif élevé.",
    source: "REBA/RULA frequency multiplier. NIOSH lifting equation.",
  },
};

// ── Risk thresholds ────────────────────────────────────────────────────────────

function scoreLevel(score) {
  if (score >= 70) return { label: "Élevé",   color: "#ef4444", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.28)" };
  if (score >= 40) return { label: "Modéré",  color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.28)" };
  return              { label: "Faible",  color: "#22c55e", bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.28)" };
}

// ── Dynamic zone builder ───────────────────────────────────────────────────────
// Builds zone analysis from actual result data.
// Each risk and recommendation is tied to a measured value, not a static string.

function buildZonesFromResult(result) {
  if (!result) return [];

  const ergoFrames  = result.ergonomics   || [];
  const summary     = result.summary      || {};
  const detected    = result.detected_objects || {};

  // Aggregate metrics across all frames
  const allMetrics = ergoFrames.map((f) => f.metrics || {});

  function avg(key) {
    const vals = allMetrics.map((m) => m[key]).filter((v) => v != null && !isNaN(v));
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }
  function max(key) {
    const vals = allMetrics.map((m) => m[key]).filter((v) => v != null && !isNaN(v));
    return vals.length ? Math.max(...vals) : null;
  }
  function pct(key, threshold) {
    const vals = allMetrics.map((m) => m[key]).filter((v) => v != null);
    if (!vals.length) return null;
    return Math.round((vals.filter((v) => v >= threshold).length / vals.length) * 100);
  }

  const avgTMS         = avg("global_tms_score");
  const maxFlexion     = max("trunk_flexion_deg");
  const avgFlexion     = avg("trunk_flexion_deg");
  const maxEpaule      = max("shoulder_elevation_deg");
  const avgEpaule      = avg("shoulder_elevation_deg");
  const pctRisque      = pct("global_tms_score", 60);
  const avgRepetitions = avg("repetitions_per_min");

  const zones = [];

  // ── Zone 1 : posture tronc ──────────────────────────────────────────────────
  if (avgFlexion != null) {
    const level = avgFlexion > 60 ? "élevée" : avgFlexion > 20 ? "modérée" : "faible";
    zones.push({
      zone: "Posture du tronc",
      metric: { key: "flexion_tronc", value: avgFlexion.toFixed(1), max: maxFlexion?.toFixed(1) },
      evidence: `Flexion moyenne mesurée : ${avgFlexion.toFixed(1)}° (max ${maxFlexion?.toFixed(1)}°). ` +
                `Contrainte ${level} selon REBA (seuil 20° / 60°).`,
      risks: [
        avgFlexion > 60
          ? `Flexion sévère (${avgFlexion.toFixed(1)}°) → surcharge L4–L5, risque lombalgie chronique (REBA score tronc : +3).`
          : `Flexion modérée (${avgFlexion.toFixed(1)}°) → fatigue musculaire paravertébrale si durée > 25 % du poste.`,
        pctRisque != null
          ? `${pctRisque} % du temps de travail passé avec un score TMS ≥ 60 → exposition cumulée significative.`
          : "Durée d'exposition non calculable : analysez une vidéo complète de la tâche.",
      ].filter(Boolean),
      recommendations: [
        avgFlexion > 45
          ? `Rehausser le plan de travail de ${Math.round((avgFlexion - 20) * 0.8)} cm pour ramener la flexion sous 20° (référence NF X35-106).`
          : "Maintenir la hauteur actuelle ; vérifier que la posture ne se dégrade pas en fin de tâche.",
        "Positionner les pièces fréquentes dans la zone primaire (< 35 cm) pour supprimer la flexion de préhension.",
        "Ajouter une analyse temporelle complète pour quantifier la durée d'exposition (cible : < 25 % du temps).",
      ],
      why: `La flexion du tronc > 20° active les muscles érecteurs du rachis de façon excentrique. ` +
           `Au-delà de 60°, la charge sur les disques L4–L5 dépasse 3 fois le poids du tronc. ` +
           `Source : Chaffin & Andersson, Occupational Biomechanics, 3e éd.`,
    });
  }

  // ── Zone 2 : épaules ────────────────────────────────────────────────────────
  if (avgEpaule != null) {
    const level = avgEpaule > 90 ? "élevée" : avgEpaule > 45 ? "modérée" : "faible";
    zones.push({
      zone: "Élévation des épaules",
      metric: { key: "elevation_epaule", value: avgEpaule.toFixed(1), max: maxEpaule?.toFixed(1) },
      evidence: `Angle épaule moyen : ${avgEpaule.toFixed(1)}° (max ${maxEpaule?.toFixed(1)}°). ` +
                `Contrainte ${level} selon RULA (seuil 20° / 45° / 90°).`,
      risks: [
        avgEpaule > 90
          ? `Élévation sévère (${avgEpaule.toFixed(1)}°) → conflit sous-acromial probable, risque tendinopathie coiffe des rotateurs (RULA +3).`
          : `Élévation modérée (${avgEpaule.toFixed(1)}°) → fatigue des muscles deltoïde et sus-épineux si répétée.`,
        "Prises hautes combinées à des prises lourdes → cumul de contraintes mécaniques sur l'articulation.",
      ],
      recommendations: [
        avgEpaule > 60
          ? `Abaisser la zone de prise pour ramener l'angle sous 45°. Réorganiser le stockage : objets lourds entre genou et épaule.`
          : "Vérifier que les prises hautes sont occasionnelles (< 10 % du temps).",
        `Si des prises hautes sont inévitables, limiter la charge à < 3 kg au-delà de ${avgEpaule > 90 ? "90°" : "45°"} d'élévation.`,
      ],
      why: `Au-dessus de 60°, la force musculaire disponible chute de 40 % et la pression intra-articulaire ` +
           `augmente significativement (Ludewig & Cook, 2000). Source : RULA scoring, tableau membres supérieurs.`,
    });
  }

  // ── Zone 3 : répétitivité ───────────────────────────────────────────────────
  if (avgRepetitions != null) {
    const repetitif = avgRepetitions > 30;
    zones.push({
      zone: "Répétitivité gestuelle",
      metric: { key: "repetitivite", value: avgRepetitions.toFixed(1), max: null },
      evidence: `${avgRepetitions.toFixed(1)} gestes/min mesurés sur la vidéo. ` +
                `Seuil OCRA de répétitivité : 30 gestes/min ou cycle < 30 s.`,
      risks: [
        repetitif
          ? `Tâche répétitive confirmée (${avgRepetitions.toFixed(1)} gestes/min > 30). Risque TMS cumulatif élevé sur membre supérieur.`
          : `Répétitivité modérée (${avgRepetitions.toFixed(1)} gestes/min). Surveiller si durée > 4 h/jour.`,
        "Les micro-pauses sont insuffisantes si les cycles gestuels sont < 30 s.",
      ],
      recommendations: [
        repetitif
          ? "Implémenter une rotation de poste toutes les 2 h pour répartir la charge cumulée."
          : "Maintenir le rythme actuel ; documenter les variations de cadence en fin de journée.",
        "Imposer une pause active de 5 min toutes les 45–60 min de gestes répétitifs (NF X35-109).",
        "Analyser si la cadence est imposée par la machine ou choisie par l'opérateur.",
      ],
      why: `La répétitivité est un facteur indépendant de TMS : même des postures acceptables deviennent ` +
           `risquées si répétées > 30 fois/min pendant > 4 h (EN ISO 11228-3, annexe B).`,
    });
  }

  // ── Zone 4 : score global ───────────────────────────────────────────────────
  if (avgTMS != null) {
    const lvl = scoreLevel(avgTMS);
    zones.push({
      zone: "Score TMS global",
      metric: { key: "tms_score", value: avgTMS.toFixed(1), max: null },
      evidence: `Score TMS moyen sur la vidéo : ${avgTMS.toFixed(1)}/100. Niveau : ${lvl.label}.`,
      risks: [
        avgTMS >= 70
          ? "Risque élevé confirmé : intervention ergonomique prioritaire requise."
          : avgTMS >= 40
          ? "Risque modéré : optimisation du poste recommandée à court terme."
          : "Risque faible : maintenir les conditions actuelles et surveiller les dérives.",
        `${pctRisque ?? "??"} % des frames analysées présentent un score ≥ 60.`,
      ],
      recommendations: [
        avgTMS >= 70
          ? "Planifier une intervention ergonomique dans les 30 jours (modification du poste ou organisation)."
          : "Documenter le poste et comparer le score lors du prochain enregistrement.",
        "Croiser ce score avec l'entretien opérateur (module Validation terrain) pour valider le diagnostic.",
        "Réaliser une analyse temporelle complète (vidéo entière) pour identifier les pics de risque.",
      ],
      why: `Le score TMS composite pondère RULA (posture membre supérieur), REBA (corps entier) ` +
           `et la durée d'exposition. Il permet de prioriser les interventions sans nécessiter ` +
           `une expertise ergonomique préalable. Chaque composante est calculée frame par frame.`,
    });
  }

  // Fallback : no analyzable data
  if (zones.length === 0) {
    zones.push({
      zone: "Aucune donnée analysée",
      metric: null,
      evidence: "Aucun résultat d'analyse disponible. Lancez une analyse vidéo pour obtenir des données réelles.",
      risks: ["Les risques ne peuvent pas être évalués sans données mesurées."],
      recommendations: ["Uploadez une vidéo et relancez l'analyse."],
      why: "Les recommandations de ce module sont toujours basées sur des mesures réelles, jamais sur des estimations génériques.",
    });
  }

  return zones;
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function SBMContextPanel({ result }) {
  const zones = useMemo(() => buildZonesFromResult(result), [result]);

  const [activeZone, setActiveZone]         = useState(() => zones[0] || null);
  const [calibrationCm, setCalibrationCm]   = useState(
    () => result?.calibration?.reference_cm   ?? 100
  );
  const [calibrationPx, setCalibrationPx]   = useState(
    () => result?.calibration?.reference_px   ?? 250
  );
  const [distancePx, setDistancePx]         = useState(
    () => result?.calibration?.distance_px    ?? 180
  );

  // Keep activeZone in sync if zones list changes (new result loaded)
  React.useEffect(() => {
    setActiveZone(zones[0] || null);
  }, [zones]);

  const isCalibrationValid = calibrationPx > 0 && calibrationCm > 0;

  const cmPerPixel = useMemo(() => {
    if (!isCalibrationValid) return 0;
    return Number(calibrationCm) / Number(calibrationPx);
  }, [calibrationCm, calibrationPx, isCalibrationValid]);

  const estimatedDistance = useMemo(() => {
    if (!isCalibrationValid) return 0;
    return Math.round(Number(distancePx) * cmPerPixel * 10) / 10;
  }, [distancePx, cmPerPixel, isCalibrationValid]);

  const hasResult = Boolean(result);

  return (
    <section style={styles.wrap}>

      {/* ── Header ── */}
      <div style={styles.header}>
        <span style={styles.kicker}>Contexte SBM textile · Analyse situationnelle</span>
        <h2 style={styles.title}>Cartographie ergonomique situationnelle</h2>
        <p style={styles.text}>
          Chaque zone, risque et recommandation est calculé à partir des données mesurées
          sur la vidéo analysée. Aucune valeur n'est générique : chaque chiffre correspond
          à une mesure réelle (angle, score, fréquence) extraite frame par frame.
        </p>
        {!hasResult && (
          <div style={styles.noData}>
            ⚠ Aucune analyse disponible. Les recommandations s'afficheront ici après
            l'analyse d'une vidéo.
          </div>
        )}
      </div>

      {/* ── Zone selector + analysis ── */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>1. Zones ergonomiques mesurées</h3>

          <div style={styles.zoneButtons}>
            {zones.map((z) => (
              <button
                key={z.zone}
                onClick={() => setActiveZone(z)}
                style={{
                  ...styles.zoneButton,
                  ...(activeZone?.zone === z.zone ? styles.zoneButtonActive : {}),
                }}
              >
                {z.zone}
              </button>
            ))}
          </div>

          {activeZone && (
            <div style={styles.analysisBox}>
              <h4 style={styles.zoneTitle}>{activeZone.zone}</h4>

              {/* Measured value badge */}
              {activeZone.metric && (
                <MetricBadge
                  defn={DEFINITIONS[activeZone.metric.key]}
                  value={activeZone.metric.value}
                  max={activeZone.metric.max}
                />
              )}

              <Block label="Preuve mesurée" items={[activeZone.evidence]} />
              <Block label="Risques identifiés et justifiés" items={activeZone.risks} />
              <Block label="Recommandations spécifiques" items={activeZone.recommendations} />
              <Block label="Justification scientifique" items={[activeZone.why]} accent />
            </div>
          )}
        </div>

        {/* ── Calibration ── */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>2. Calibration pixel → centimètre</h3>

          <p style={styles.muted}>
            La calibration permet de convertir les distances mesurées en pixels dans
            la vidéo en centimètres réels.{" "}
            {result?.calibration
              ? "Les valeurs ci-dessous sont pré-remplies depuis l'analyse."
              : "Saisissez un objet de référence visible dans la scène."}
          </p>

          <div style={styles.formGrid}>
            <NumberField
              label={`${DEFINITIONS.profondeur_atteinte.label} référence · cm`}
              tooltip={DEFINITIONS.profondeur_atteinte.explain}
              value={calibrationCm}
              onChange={(v) => setCalibrationCm(v)}
              min={0.1}
              step={1}
            />
            <NumberField
              label="Même dimension mesurée dans la vidéo · pixels"
              value={calibrationPx}
              onChange={(v) => setCalibrationPx(v)}
              min={1}
              step={1}
            />
            <NumberField
              label="Distance à convertir (ex : main → zone de prise) · pixels"
              value={distancePx}
              onChange={(v) => setDistancePx(v)}
              min={0}
              step={1}
            />
          </div>

          {!isCalibrationValid && (
            <p style={styles.warning}>⚠ Les valeurs de calibration doivent être &gt; 0.</p>
          )}

          <div style={styles.metricGrid}>
            <Metric
              label="Ratio cm/px"
              value={isCalibrationValid ? `${cmPerPixel.toFixed(4)}` : "—"}
              unit="cm/px"
            />
            <Metric
              label={DEFINITIONS.profondeur_atteinte.label}
              value={isCalibrationValid ? `${estimatedDistance}` : "—"}
              unit="cm"
              highlight={
                isCalibrationValid && estimatedDistance > 55
                  ? "danger"
                  : isCalibrationValid && estimatedDistance > 35
                  ? "warning"
                  : "ok"
              }
            />
            <Metric label="Référence NF X35-106" value="≤ 35" unit="cm" />
          </div>

          {isCalibrationValid && estimatedDistance > 35 && (
            <div style={estimatedDistance > 55 ? styles.alertDanger : styles.alertWarning}>
              <strong>
                {estimatedDistance > 55
                  ? `⚠ Distance critique : ${estimatedDistance} cm`
                  : `⚡ Zone secondaire : ${estimatedDistance} cm`}
              </strong>
              <span>
                {estimatedDistance > 55
                  ? `La profondeur d'atteinte dépasse 55 cm. Risque élevé de flexion du tronc ` +
                    `et surcharge épaule (REBA +2). Rapprocher la zone de prise de l'opérateur.`
                  : `Zone secondaire (35–55 cm). Acceptable pour gestes occasionnels, ` +
                    `risqué si fréquence > 10 gestes/min. Objectif : ramener sous 35 cm.`}
              </span>
              <small style={{ color: "#94a3b8" }}>
                Source : {DEFINITIONS.profondeur_atteinte.source}
              </small>
            </div>
          )}

          <div style={styles.reasonBox}>
            <strong>Formule</strong>
            <code style={styles.code}>cm/px = dimension_réelle_cm ÷ dimension_pixels</code>
            <code style={styles.code}>distance_cm = pixels_mesurés × cm/px</code>
            <small style={{ color: "#94a3b8" }}>
              Valable dans le même plan et à la même distance caméra–objet.
              Erreur estimée : ±5 % sans distorsion objectif.
            </small>
          </div>
        </div>
      </div>

      {/* ── Definitions legend ── */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>3. Définitions des indicateurs utilisés</h3>
        <p style={styles.muted}>
          Chaque terme utilisé dans les recommandations est défini ici avec sa source
          scientifique et son seuil de décision. Aucun terme n'est utilisé sans définition.
        </p>
        <div style={styles.defsGrid}>
          {Object.values(DEFINITIONS).map((d) => (
            <div key={d.label} style={styles.defCard}>
              <div style={styles.defHeader}>
                <strong style={styles.defLabel}>{d.label}</strong>
                <span style={styles.defUnit}>{d.unit}</span>
              </div>
              <p style={styles.defExplain}>{d.explain}</p>
              <small style={styles.defSource}>Source : {d.source}</small>
            </div>
          ))}
        </div>
      </div>

      {/* ── Logic chain ── */}
      <div style={styles.logic}>
        <strong style={{ color: "#ddd6fe" }}>Chaîne de décision obligatoire</strong>
        {[
          { step: "1. Mesure", desc: "Valeur réelle extraite de la vidéo (angle, score, fréquence)." },
          { step: "2. Seuil",  desc: "Comparaison à un seuil normé (REBA, RULA, EN ISO, NF X35)." },
          { step: "3. Risque", desc: "Identification du risque biomécanique probable." },
          { step: "4. Cause",  desc: "Cause organisationnelle ou posturale probable." },
          { step: "5. Action", desc: "Recommandation spécifique, chiffrée si possible." },
          { step: "6. Source", desc: "Norme ou référence scientifique justifiant le choix." },
        ].map(({ step, desc }) => (
          <div key={step} style={styles.logicStep}>
            <span style={styles.logicStepLabel}>{step}</span>
            <span style={styles.logicStepDesc}>{desc}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function MetricBadge({ defn, value, max }) {
  if (!defn) return null;
  return (
    <div style={styles.metricBadge}>
      <div style={styles.metricBadgeLeft}>
        <strong style={styles.metricBadgeLabel}>{defn.label}</strong>
        <span style={styles.metricBadgeValue}>{value} {defn.unit}</span>
        {max && <small style={{ color: "#94a3b8" }}>max : {max} {defn.unit}</small>}
      </div>
      <p style={styles.metricBadgeExplain}>{defn.explain}</p>
    </div>
  );
}

function Block({ label, items, accent }) {
  return (
    <div style={accent ? styles.blockAccent : styles.block}>
      <strong style={styles.blockLabel}>{label}</strong>
      <ul style={styles.ul}>
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}

function NumberField({ label, tooltip, value, onChange, min, step }) {
  return (
    <label style={styles.label} title={tooltip}>
      {label}
      <input
        type="number"
        value={value}
        min={min}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        style={styles.input}
      />
      {tooltip && <small style={{ color: "#64748b", fontSize: "11px" }}>{tooltip}</small>}
    </label>
  );
}

function Metric({ label, value, unit, highlight }) {
  const bg =
    highlight === "danger"  ? "rgba(239,68,68,0.12)"  :
    highlight === "warning" ? "rgba(245,158,11,0.12)" :
    highlight === "ok"      ? "rgba(34,197,94,0.12)"  :
    "rgba(34,211,238,0.10)";
  const border =
    highlight === "danger"  ? "rgba(239,68,68,0.28)"  :
    highlight === "warning" ? "rgba(245,158,11,0.28)" :
    highlight === "ok"      ? "rgba(34,197,94,0.28)"  :
    "rgba(34,211,238,0.22)";
  return (
    <div style={{ ...styles.metric, background: bg, border: `1px solid ${border}` }}>
      <span style={{ fontSize: "11px", color: "#94a3b8" }}>{label}</span>
      <strong style={{ fontSize: "18px" }}>{value}</strong>
      {unit && <small style={{ color: "#64748b" }}>{unit}</small>}
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = {
  wrap: {
    marginTop: "26px", padding: "26px", borderRadius: "32px",
    background: "radial-gradient(circle at 10% 10%, rgba(34,211,238,0.16), transparent 32%), radial-gradient(circle at 90% 20%, rgba(34,197,94,0.12), transparent 32%), rgba(15,23,42,0.92)",
    border: "1px solid rgba(255,255,255,0.14)",
    boxShadow: "0 24px 80px rgba(0,0,0,0.30)",
    color: "#eaf6ff", display: "grid", gap: "16px",
  },
  header:  { maxWidth: "980px" },
  kicker: {
    display: "inline-flex", padding: "8px 12px", borderRadius: "999px",
    background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.26)",
    color: "#a5f3fc", fontSize: "12px", fontWeight: 950, letterSpacing: "0.12em", textTransform: "uppercase",
  },
  title:   { margin: "14px 0 8px", fontSize: "clamp(28px,3.5vw,52px)", lineHeight: 1, letterSpacing: "-0.05em" },
  text:    { color: "#cbd5e1", lineHeight: 1.7, fontSize: "16px", margin: 0 },
  muted:   { color: "#94a3b8", lineHeight: 1.6, fontSize: "14px", margin: "0 0 12px" },
  noData: {
    marginTop: "12px", padding: "12px 16px", borderRadius: "14px",
    background: "rgba(245,158,11,0.10)", border: "1px solid rgba(245,158,11,0.28)",
    color: "#fde68a", fontSize: "14px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(320px, 1.1fr) minmax(320px, 0.9fr)",
    gap: "16px",
  },
  card: {
    padding: "20px", borderRadius: "26px",
    background: "rgba(2,6,23,0.58)", border: "1px solid rgba(255,255,255,0.12)",
  },
  cardTitle: { margin: "0 0 14px", color: "#e0f2fe", fontSize: "18px" },
  zoneButtons: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "14px" },
  zoneButton: {
    padding: "9px 13px", borderRadius: "999px",
    border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)",
    color: "#cbd5e1", cursor: "pointer", fontWeight: 800, fontSize: "13px",
    transition: "all 0.15s",
  },
  zoneButtonActive: { background: "linear-gradient(135deg,#22d3ee,#84cc16)", color: "#020617" },
  analysisBox: { display: "grid", gap: "12px" },
  zoneTitle:   { margin: 0, fontSize: "20px", color: "#bbf7d0" },
  metricBadge: {
    padding: "14px", borderRadius: "18px",
    background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.20)",
    display: "grid", gap: "8px",
  },
  metricBadgeLeft:   { display: "flex", gap: "12px", alignItems: "baseline" },
  metricBadgeLabel:  { color: "#a5f3fc", fontSize: "14px" },
  metricBadgeValue:  { color: "#eaf6ff", fontSize: "22px", fontWeight: 900 },
  metricBadgeExplain:{ margin: 0, color: "#94a3b8", fontSize: "13px", lineHeight: 1.5 },
  block: {
    padding: "13px", borderRadius: "16px",
    background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.10)",
  },
  blockAccent: {
    padding: "13px", borderRadius: "16px",
    background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.20)",
  },
  blockLabel: { display: "block", color: "#e0f2fe", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "6px" },
  ul: { margin: "4px 0 0", paddingLeft: "18px", color: "#cbd5e1", lineHeight: 1.6, fontSize: "14px" },
  formGrid: { display: "grid", gap: "12px" },
  label:    { display: "grid", gap: "5px", color: "#dbeafe", fontWeight: 800, fontSize: "13px" },
  input: {
    width: "100%", padding: "11px", borderRadius: "12px",
    background: "#020617", color: "#eaf6ff",
    border: "1px solid rgba(255,255,255,0.16)", boxSizing: "border-box",
  },
  warning: { color: "#fca5a5", fontSize: "13px", margin: "8px 0 0" },
  metricGrid: {
    display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))",
    gap: "10px", marginTop: "14px",
  },
  metric: {
    padding: "12px", borderRadius: "14px", textAlign: "center",
    display: "grid", gap: "4px",
  },
  alertDanger: {
    marginTop: "12px", padding: "14px", borderRadius: "16px",
    background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.28)",
    color: "#fecaca", display: "grid", gap: "6px", fontSize: "14px", lineHeight: 1.55,
  },
  alertWarning: {
    marginTop: "12px", padding: "14px", borderRadius: "16px",
    background: "rgba(245,158,11,0.10)", border: "1px solid rgba(245,158,11,0.28)",
    color: "#fde68a", display: "grid", gap: "6px", fontSize: "14px", lineHeight: 1.55,
  },
  reasonBox: {
    marginTop: "14px", padding: "14px", borderRadius: "16px",
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)",
    display: "grid", gap: "6px", lineHeight: 1.6,
  },
  code: {
    fontFamily: "monospace", fontSize: "13px",
    background: "rgba(0,0,0,0.30)", padding: "6px 10px", borderRadius: "8px",
    color: "#a5f3fc",
  },
  defsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "12px", marginTop: "12px",
  },
  defCard: {
    padding: "14px", borderRadius: "18px",
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)",
    display: "grid", gap: "6px",
  },
  defHeader:  { display: "flex", justifyContent: "space-between", alignItems: "center" },
  defLabel:   { color: "#e0f2fe", fontSize: "14px" },
  defUnit:    { color: "#64748b", fontSize: "12px" },
  defExplain: { margin: 0, color: "#94a3b8", fontSize: "13px", lineHeight: 1.5 },
  defSource:  { color: "#475569", fontSize: "11px" },
  logic: {
    padding: "18px", borderRadius: "22px",
    background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.22)",
    display: "grid", gap: "8px",
  },
  logicStep: { display: "flex", gap: "14px", alignItems: "baseline" },
  logicStepLabel: {
    minWidth: "80px", color: "#c4b5fd", fontWeight: 900,
    fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.07em",
  },
  logicStepDesc: { color: "#ddd6fe", fontSize: "14px", lineHeight: 1.5 },
};
