"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#070A0F",
  card: "rgba(12,18,30,0.88)",
  card2: "rgba(255,255,255,0.045)",
  line: "rgba(255,255,255,0.14)",
  text: "#EEF5FF",
  muted: "#9FB0C7",
  accent: "#C7FF2E",
  cyan: "#58E6FF",
  green: "#00FF88",
  yellow: "#FFD166",
  orange: "#FF8A3D",
  red: "#FF4D6D",
  violet: "#B28CFF"
};

const modules = [
  {
    id: "video",
    title: "Module vidéo terrain",
    objective: "Observer le travail réel à partir de séquences filmées.",
    elements: [
      "import vidéo opérateur",
      "détection posture tête/cou/tronc",
      "timeline des gestes",
      "captures de moments critiques",
      "comparaison première minute / dernière minute"
    ],
    output: "Preuves visuelles, événements critiques, dérive posturale."
  },
  {
    id: "sensors",
    title: "Module capteurs et données",
    objective: "Relier les mesures physiques et biomécaniques aux conditions réelles.",
    elements: [
      "caméra RGB",
      "AR Ergonomic Posture Coach tracking",
      "pose estimation",
      "luxmètre",
      "température",
      "bruit",
      "vibrations",
      "données cadence et cycle"
    ],
    output: "Données mesurables pour objectiver le risque."
  },
  {
    id: "quality",
    title: "Module qualité industrielle",
    objective: "Relier défauts qualité et contraintes ergonomiques.",
    elements: [
      "non-conformités",
      "reprises",
      "retouches",
      "attentes",
      "erreurs de coupe",
      "défauts piquage",
      "défauts repassage",
      "contrôle final"
    ],
    output: "Lien entre défaut, poste, cause et contrainte TMS."
  },
  {
    id: "ergonomics",
    title: "Module évaluation ergonomique",
    objective: "Évaluer les risques TMS par méthodes reconnues.",
    elements: [
      "RULA",
      "REBA",
      "OCRA",
      "OWAS",
      "NIOSH",
      "ISO 11226",
      "ISO 11228",
      "Nordic Questionnaire"
    ],
    output: "Score segmentaire, score global et priorité d’intervention."
  },
  {
    id: "prescritreel",
    title: "Module écarts prescrit / réel",
    objective: "Comparer ce qui est prévu avec ce qui est réellement fait.",
    elements: [
      "cycle prescrit",
      "cycle observé",
      "cadence prescrite",
      "cadence réelle",
      "posture prescrite",
      "posture observée",
      "micro-pauses",
      "gestes compensatoires"
    ],
    output: "Écarts explicatifs : organisation, qualité, production, ergonomie."
  },
  {
    id: "report",
    title: "Module rapport final",
    objective: "Produire une synthèse professionnelle complète.",
    elements: [
      "résumé exécutif",
      "schémas",
      "cartographies",
      "tableaux",
      "preuves vidéo",
      "analyse critique",
      "recommandations",
      "plan d’action"
    ],
    output: "Rapport prêt pour mémoire, direction ou prévention terrain."
  }
];

const sensors = [
  ["Caméra RGB / AR Ergonomics", "Angles tête-cou, rotation, inclinaison", "Analyse posture cervicale en temps réel"],
  ["Pose estimation", "Épaules, tronc, coudes, poignets", "RULA, REBA, gestes contraints"],
  ["Luxmètre", "Éclairage en lux", "Fatigue visuelle, erreurs qualité, posture compensatoire"],
  ["Thermomètre", "Température atelier", "Confort, crispation musculaire, fatigue"],
  ["Sonomètre", "Bruit d’ambiance", "Charge mentale, communication, stress"],
  ["Chronométrage", "Cycle, cadence, pauses", "Écart prescrit/réel et intensification"],
  ["Questionnaire", "Douleur, fatigue, RPS", "Lien subjectif avec données objectives"]
];

const diagrams = [
  {
    title: "Flux global d’analyse",
    steps: ["Vidéo", "Capteurs", "Extraction mesures", "Scores TMS", "Écarts prescrit/réel", "Diagnostic", "Rapport"]
  },
  {
    title: "Chaîne défaut qualité → TMS",
    steps: ["Variabilité textile", "Ajustement manuel", "Geste répétitif", "Posture contrainte", "Fatigue", "Erreur / retouche", "TMS"]
  },
  {
    title: "Boucle amélioration continue",
    steps: ["Observer", "Mesurer", "Comparer", "Corriger", "Standardiser", "Vérifier"]
  }
];

const recommendations = [
  {
    priority: "P1",
    title: "Stabiliser le standard réel",
    why: "Les écarts entre le prescrit et le réel créent des compensations gestuelles invisibles.",
    action: "Créer une fiche opération enrichie avec gestes critiques, angles à éviter et points de contrôle qualité.",
    impact: 92
  },
  {
    priority: "P1",
    title: "Réduire la flexion cervicale et les torsions",
    why: "La surveillance visuelle fine pousse l’opérateur à avancer la tête et à tourner le cou.",
    action: "Repositionner la zone visuelle, améliorer éclairage, rapprocher la pièce et réduire les angles morts.",
    impact: 89
  },
  {
    priority: "P2",
    title: "Insérer des micro-pauses intelligentes",
    why: "La répétitivité sans récupération augmente la fatigue musculaire et le risque TMS.",
    action: "Définir des micro-pauses courtes selon cadence, répétitivité et poste.",
    impact: 82
  },
  {
    priority: "P2",
    title: "Relier défauts qualité et causes ergonomiques",
    why: "Une retouche peut être un symptôme d’un poste mal conçu ou d’un geste contraint.",
    action: "Créer une fiche QRQC qualité-ergonomie avec cause 5M et cause biomécanique.",
    impact: 78
  },
  {
    priority: "P3",
    title: "Créer un tableau de bord direction",
    why: "La prévention doit être lisible en indicateurs de performance, qualité et santé.",
    action: "Afficher risque TMS, conformité qualité, cadence soutenable, exposition et ROI prévention.",
    impact: 74
  }
];

function scoreColor(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.orange;
  if (v >= 50) return C.yellow;
  return C.green;
}

function Card({ title, subtitle, children }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 28,
        padding: 22,
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025))",
        boxShadow: "0 26px 80px rgba(0,0,0,0.35)",
        position: "relative",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 0% 0%, rgba(199,255,46,0.10), transparent 30%), radial-gradient(circle at 100% 0%, rgba(88,230,255,0.09), transparent 28%)"
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>
        <h2 style={{ margin: 0, fontSize: 22, letterSpacing: -0.5 }}>{title}</h2>
        {subtitle ? (
          <p style={{ color: C.muted, lineHeight: 1.65, margin: "8px 0 0", fontSize: 14 }}>
            {subtitle}
          </p>
        ) : null}
        <div style={{ marginTop: 18 }}>{children}</div>
      </div>
    </section>
  );
}

function Kpi({ label, value, unit, tone }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 22,
        padding: 16,
        background: C.card2
      }}
    >
      <div style={{ color: C.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
        <strong style={{ color: tone || C.text, fontSize: 38, lineHeight: 1 }}>{value}</strong>
        {unit ? <span style={{ color: C.muted }}>{unit}</span> : null}
      </div>
    </div>
  );
}

function FlowDiagram({ diagram }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${diagram.steps.length}, minmax(130px, 1fr))`,
          gap: 10,
          minWidth: 850
        }}
      >
        {diagram.steps.map((step, index) => (
          <div key={step} style={{ display: "grid", gridTemplateColumns: "1fr 24px", alignItems: "center" }}>
            <div
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 18,
                padding: 14,
                minHeight: 72,
                background: "rgba(255,255,255,0.045)"
              }}
            >
              <div style={{ color: C.accent, fontSize: 11, fontWeight: 900 }}>ÉTAPE {index + 1}</div>
              <strong style={{ display: "block", marginTop: 6 }}>{step}</strong>
            </div>
            {index < diagram.steps.length - 1 ? (
              <div style={{ color: C.cyan, fontSize: 22, textAlign: "center" }}>→</div>
            ) : (
              <div />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SensorTable() {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 820 }}>
        <thead>
          <tr>
            {["Source / capteur", "Mesure", "Utilité ergonomique"].map((h) => (
              <th
                key={h}
                style={{
                  color: C.accent,
                  textAlign: "left",
                  padding: "12px 10px",
                  borderBottom: `1px solid ${C.line}`,
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: 1
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sensors.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => (
                <td
                  key={cell}
                  style={{
                    padding: "13px 10px",
                    borderBottom: `1px solid ${C.line}`,
                    color: i === 0 ? C.text : C.muted,
                    fontSize: 13,
                    lineHeight: 1.5
                  }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CriticalGrid() {
  const items = [
    ["Cou", 86, "Flexion prolongée, rotation tête, contrôle visuel fin"],
    ["Épaules", 79, "Bras élevés, manutention tissu, gestes répétitifs"],
    ["Poignets", 82, "Déviation, précision, couture, finition"],
    ["Dos", 77, "Flexion tronc, grande pièce, portée éloignée"],
    ["Charge mentale", 68, "qualité, cadence, concentration, retouches"]
  ];

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {items.map(([label, score, desc]) => (
        <div key={label}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <strong>{label}</strong>
            <span style={{ color: scoreColor(score), fontWeight: 900 }}>{score}/100</span>
          </div>
          <div style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{desc}</div>
          <div
            style={{
              height: 8,
              borderRadius: 999,
              background: "rgba(255,255,255,0.09)",
              marginTop: 8,
              overflow: "hidden"
            }}
          >
            <div
              style={{
                width: `${score}%`,
                height: "100%",
                borderRadius: 999,
                background: scoreColor(score)
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function ReportOutline() {
  const sections = [
    "Résumé exécutif",
    "Contexte SBM Tunisie",
    "Méthodologie d’observation",
    "Données vidéo et capteurs",
    "Description des postes étudiés",
    "Analyse biomécanique",
    "Analyse qualité industrielle",
    "Écarts prescrit / réel",
    "Cartographies de risques",
    "Résultats par segment corporel",
    "Analyse critique",
    "Recommandations ergonomiques",
    "Plan d’action priorisé",
    "Suivi et indicateurs",
    "Conclusion"
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(180px, 1fr))", gap: 10 }}>
      {sections.map((s, index) => (
        <div
          key={s}
          style={{
            border: `1px solid ${C.line}`,
            borderRadius: 18,
            padding: 13,
            background: "rgba(255,255,255,0.04)"
          }}
        >
          <div style={{ color: C.accent, fontSize: 11, fontWeight: 900 }}>SECTION {index + 1}</div>
          <strong style={{ display: "block", marginTop: 6 }}>{s}</strong>
        </div>
      ))}
    </div>
  );
}

export default function QualityErgoReportIntelligence() {
  const [activeModule, setActiveModule] = useState("video");
  const [activeDiagram, setActiveDiagram] = useState(0);

  const selectedModule = useMemo(
    () => modules.find((m) => m.id === activeModule) || modules[0],
    [activeModule]
  );

  return (
    <div
      style={{
        marginTop: 32,
        color: C.text,
        fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
      }}
    >
      <section
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 34,
          padding: "30px clamp(18px, 3vw, 38px)",
          background:
            "radial-gradient(circle at top left, rgba(199,255,46,0.13), transparent 32%), radial-gradient(circle at top right, rgba(88,230,255,0.12), transparent 30%), linear-gradient(135deg, rgba(8,12,18,.94), rgba(16,24,40,.88))",
          boxShadow: "0 30px 100px rgba(0,0,0,0.42)"
        }}
      >
        <div style={{ color: C.accent, fontWeight: 950, letterSpacing: 2, fontSize: 12 }}>
          RAPPORT FINAL · QUALITÉ × ERGONOMIE × TMS · SBM TUNISIE
        </div>

        <h1
          style={{
            margin: "12px 0 0",
            fontSize: "clamp(34px, 5vw, 64px)",
            lineHeight: 0.98,
            letterSpacing: -2.2
          }}
        >
          Intelligence terrain pour analyser les vidéos, capteurs, écarts et risques TMS
        </h1>

        <p style={{ color: C.muted, maxWidth: 980, lineHeight: 1.75, marginTop: 18 }}>
          Cette section organise tous les éléments importants du projet dans un ordre logique : observation vidéo,
          capteurs, modules d’analyse, schémas, résultats, critique, recommandations et rapport final détaillé.
          Elle sert de base pour un cockpit professionnel et pour un rapport scientifique exploitable.
        </p>
      </section>

      <div
        style={{
          marginTop: 20,
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(160px, 1fr))",
          gap: 14
        }}
      >
        <Kpi label="Modules intégrés" value={modules.length} unit="modules" tone={C.accent} />
        <Kpi label="Sources de mesure" value={sensors.length} unit="sources" tone={C.cyan} />
        <Kpi label="Schémas logiques" value={diagrams.length} unit="schémas" tone={C.violet} />
        <Kpi label="Priorités action" value={recommendations.length} unit="actions" tone={C.orange} />
      </div>

      <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 18 }}>
        <Card
          title="1. Modules à intégrer"
          subtitle="Chaque module a une fonction précise : observer, mesurer, comparer, diagnostiquer et recommander."
        >
          <div style={{ display: "grid", gap: 10 }}>
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveModule(m.id)}
                style={{
                  textAlign: "left",
                  border: activeModule === m.id ? `2px solid ${C.accent}` : `1px solid ${C.line}`,
                  borderRadius: 18,
                  padding: 14,
                  background: activeModule === m.id ? "rgba(199,255,46,0.11)" : "rgba(255,255,255,0.04)",
                  color: C.text,
                  cursor: "pointer"
                }}
              >
                <strong>{m.title}</strong>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{m.objective}</div>
              </button>
            ))}
          </div>
        </Card>

        <Card title={selectedModule.title} subtitle={selectedModule.objective}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15 }}>Éléments importants à insérer</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                {selectedModule.elements.map((e) => (
                  <span
                    key={e}
                    style={{
                      border: `1px solid ${C.line}`,
                      borderRadius: 999,
                      padding: "7px 10px",
                      color: C.muted,
                      background: "rgba(255,255,255,0.04)",
                      fontSize: 12
                    }}
                  >
                    {e}
                  </span>
                ))}
              </div>
            </div>

            <div
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 22,
                padding: 16,
                background: "rgba(255,255,255,0.045)"
              }}
            >
              <h3 style={{ margin: 0, fontSize: 15 }}>Sortie attendue</h3>
              <p style={{ color: C.muted, lineHeight: 1.65, marginBottom: 0 }}>
                {selectedModule.output}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ marginTop: 18 }}>
        <Card
          title="2. Capteurs, données et preuves terrain"
          subtitle="Cette table relie chaque source de mesure à son utilité dans le diagnostic qualité-ergonomie."
        >
          <SensorTable />
        </Card>
      </div>

      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 18 }}>
        <Card
          title="3. Schémas de compréhension"
          subtitle="Les schémas organisent le raisonnement : de la vidéo vers le diagnostic et du défaut qualité vers le risque TMS."
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {diagrams.map((d, i) => (
              <button
                key={d.title}
                type="button"
                onClick={() => setActiveDiagram(i)}
                style={{
                  border: activeDiagram === i ? `2px solid ${C.cyan}` : `1px solid ${C.line}`,
                  borderRadius: 999,
                  padding: "8px 12px",
                  background: activeDiagram === i ? "rgba(88,230,255,0.12)" : "rgba(255,255,255,0.04)",
                  color: C.text,
                  cursor: "pointer"
                }}
              >
                {d.title}
              </button>
            ))}
          </div>

          <FlowDiagram diagram={diagrams[activeDiagram]} />
        </Card>

        <Card
          title="4. Cartographie critique"
          subtitle="Lecture rapide des segments et facteurs critiques à développer dans le rapport final."
        >
          <CriticalGrid />
        </Card>
      </div>

      <div style={{ marginTop: 18 }}>
        <Card
          title="5. Analyse critique à intégrer"
          subtitle="La partie critique explique les limites, les risques d’interprétation et les améliorations méthodologiques nécessaires."
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(220px, 1fr))", gap: 12 }}>
            {[
              [
                "Limite caméra",
                "L’angle de caméra peut modifier l’interprétation des rotations et des flexions. Il faut calibrer la position caméra et garder une distance stable."
              ],
              [
                "Limite du score automatique",
                "Un score élevé ne remplace pas l’analyse ergonomique. Il sert d’indicateur d’alerte à croiser avec observation, entretien et questionnaire."
              ],
              [
                "Limite organisationnelle",
                "Une posture dangereuse peut venir d’une contrainte de production, d’une retouche qualité ou d’une variabilité textile, pas seulement du comportement opérateur."
              ],
              [
                "Biais de première observation",
                "L’opérateur peut modifier son comportement devant la caméra. Il faut comparer plusieurs moments et plusieurs cycles."
              ],
              [
                "Importance du prescrit/réel",
                "Le vrai diagnostic vient de l’écart entre procédure officielle, contraintes terrain et stratégies opératoires réelles."
              ],
              [
                "Lien santé-performance",
                "La prévention TMS doit être liée à la qualité, aux reprises, au temps perdu, à la fatigue et à la performance durable."
              ]
            ].map(([title, text]) => (
              <div
                key={title}
                style={{
                  border: `1px solid ${C.line}`,
                  borderRadius: 20,
                  padding: 16,
                  background: "rgba(255,255,255,0.045)"
                }}
              >
                <strong>{title}</strong>
                <p style={{ color: C.muted, lineHeight: 1.6, fontSize: 13 }}>{text}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ marginTop: 18 }}>
        <Card
          title="6. Recommandations priorisées"
          subtitle="Les recommandations doivent être hiérarchisées selon impact santé, impact qualité, faisabilité et urgence."
        >
          <div style={{ display: "grid", gap: 12 }}>
            {recommendations.map((r) => (
              <div
                key={r.title}
                style={{
                  display: "grid",
                  gridTemplateColumns: "70px 1fr 100px",
                  gap: 14,
                  alignItems: "center",
                  border: `1px solid ${C.line}`,
                  borderRadius: 22,
                  padding: 16,
                  background: "rgba(255,255,255,0.045)"
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 18,
                    display: "grid",
                    placeItems: "center",
                    color: C.accent,
                    fontWeight: 950,
                    border: `1px solid ${C.accent}`,
                    background: "rgba(199,255,46,0.10)"
                  }}
                >
                  {r.priority}
                </div>

                <div>
                  <strong style={{ fontSize: 16 }}>{r.title}</strong>
                  <p style={{ color: C.muted, lineHeight: 1.6, fontSize: 13, margin: "7px 0 0" }}>
                    <strong style={{ color: C.text }}>Pourquoi : </strong>{r.why}
                    <br />
                    <strong style={{ color: C.text }}>Action : </strong>{r.action}
                  </p>
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong style={{ color: scoreColor(r.impact), fontSize: 26 }}>{r.impact}%</strong>
                  <div style={{ color: C.muted, fontSize: 11 }}>impact</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ marginTop: 18 }}>
        <Card
          title="7. Plan détaillé du rapport final"
          subtitle="Structure complète pour produire un rapport exploitable : mémoire, direction, prévention, comité qualité ou audit interne."
        >
          <ReportOutline />
        </Card>
      </div>
    </div>
  );
}
