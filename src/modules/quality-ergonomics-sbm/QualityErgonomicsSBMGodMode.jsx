"use client";

import React, { useMemo, useState } from "react";

const C = {
  bg: "#070A0F",
  panel: "rgba(13, 18, 28, 0.86)",
  panel2: "rgba(20, 28, 42, 0.72)",
  line: "rgba(180, 210, 255, 0.16)",
  text: "#EEF5FF",
  muted: "#9FB0C7",
  accent: "#C7FF2E",
  cyan: "#58E6FF",
  blue: "#7DA7FF",
  orange: "#FFB45C",
  red: "#FF5C7A",
  green: "#5CFFB1",
  violet: "#B28CFF",
};

const stations = [
  {
    id: "coupe",
    label: "Coupe textile",
    tms: 84,
    qualite: 72,
    freq: 5,
    gravity: 5,
    detect: 3,
    causes: ["gestes amples", "manutention tissu lourd", "flexion tronc", "réglages fréquents"],
  },
  {
    id: "piquage",
    label: "Piquage / ourlets",
    tms: 76,
    qualite: 79,
    freq: 5,
    gravity: 4,
    detect: 4,
    causes: ["répétitivité", "poignet non neutre", "contrôle visuel fin", "cadence variable"],
  },
  {
    id: "repassage",
    label: "Repassage",
    tms: 81,
    qualite: 74,
    freq: 4,
    gravity: 5,
    detect: 3,
    causes: ["station debout", "épaule élevée", "chaleur", "pression manuelle"],
  },
  {
    id: "finition",
    label: "Finition",
    tms: 69,
    qualite: 83,
    freq: 4,
    gravity: 3,
    detect: 4,
    causes: ["gestes fins", "variabilité produits", "contrôle qualité", "micro-ajustements"],
  },
  {
    id: "emballage",
    label: "Emballage",
    tms: 63,
    qualite: 77,
    freq: 3,
    gravity: 4,
    detect: 3,
    causes: ["port manuel", "rotation tronc", "hauteur carton", "postures contraintes"],
  },
];

const ishikawa = {
  MainOeuvre: ["Fatigue", "expérience variable", "pression cadence", "micro-pauses faibles"],
  Méthode: ["standard incomplet", "séquence non stabilisée", "contrôle tardif", "écart prescrit/réel"],
  Machine: ["hauteur non réglable", "effort outil", "vibrations", "maintenance réactive"],
  Matière: ["poids textile variable", "glissement tissu", "grandes dimensions", "épaisseur irrégulière"],
  Milieu: ["éclairage", "température", "bruit", "circulation atelier"],
};

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

function riskLabel(score) {
  if (score >= 80) return "Critique";
  if (score >= 65) return "Élevé";
  if (score >= 45) return "Modéré";
  return "Maîtrisé";
}

function riskColor(score) {
  if (score >= 80) return C.red;
  if (score >= 65) return C.orange;
  if (score >= 45) return C.cyan;
  return C.green;
}

function GlassCard({ title, subtitle, children, right }) {
  return (
    <section
      style={{
        border: `1px solid ${C.line}`,
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.075), rgba(255,255,255,0.025))",
        boxShadow: "0 24px 80px rgba(0,0,0,0.35)",
        borderRadius: 28,
        padding: 22,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 15% 0%, rgba(199,255,46,0.11), transparent 30%), radial-gradient(circle at 95% 10%, rgba(88,230,255,0.12), transparent 28%)",
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "start" }}>
          <div>
            <h3 style={{ margin: 0, color: C.text, fontSize: 20, letterSpacing: -0.4 }}>{title}</h3>
            {subtitle ? (
              <p style={{ margin: "7px 0 0", color: C.muted, lineHeight: 1.55, fontSize: 13 }}>{subtitle}</p>
            ) : null}
          </div>
          {right}
        </div>
        <div style={{ marginTop: 18 }}>{children}</div>
      </div>
    </section>
  );
}

function Kpi({ label, value, unit, score }) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`,
        background: "rgba(255,255,255,0.045)",
        borderRadius: 22,
        padding: 16,
        minHeight: 104,
      }}
    >
      <div style={{ color: C.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
      <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <strong style={{ color: score != null ? riskColor(score) : C.text, fontSize: 34, lineHeight: 1 }}>
          {value}
        </strong>
        {unit ? <span style={{ color: C.muted }}>{unit}</span> : null}
      </div>
      {score != null ? (
        <div style={{ marginTop: 12, height: 7, borderRadius: 999, background: "rgba(255,255,255,0.08)" }}>
          <div
            style={{
              height: "100%",
              width: `${clamp(score)}%`,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${riskColor(score)}, ${C.accent})`,
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function Matrix({ selected, setSelected }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(42px, 1fr))", gap: 8 }}>
      {[5, 4, 3, 2, 1].map((g) =>
        [1, 2, 3, 4, 5].map((f) => {
          const risk = g * f * 4;
          const active = selected.gravity === g && selected.freq === f;
          return (
            <button
              key={`${g}-${f}`}
              type="button"
              onClick={() => setSelected({ ...selected, gravity: g, freq: f })}
              style={{
                minHeight: 54,
                borderRadius: 16,
                border: active ? `2px solid ${C.accent}` : `1px solid ${C.line}`,
                background: `linear-gradient(145deg, ${riskColor(risk)}22, rgba(255,255,255,0.04))`,
                color: C.text,
                cursor: "pointer",
                boxShadow: active ? "0 0 0 6px rgba(199,255,46,0.08)" : "none",
              }}
              title={`Gravité ${g} × Fréquence ${f}`}
            >
              <div style={{ fontWeight: 900 }}>{risk}</div>
              <div style={{ fontSize: 10, color: C.muted }}>G{g} F{f}</div>
            </button>
          );
        })
      )}
    </div>
  );
}

function Radar({ item }) {
  const size = 250;
  const cx = size / 2;
  const cy = size / 2;
  const axes = [
    { k: "TMS", v: item.tms },
    { k: "Qualité", v: item.qualite },
    { k: "Fréquence", v: item.freq * 20 },
    { k: "Gravité", v: item.gravity * 20 },
    { k: "Détection", v: item.detect * 20 },
  ];

  const points = axes.map((a, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
    const r = 86 * (a.v / 100);
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  });

  const outer = axes.map((a, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
    return {
      x: cx + Math.cos(angle) * 105,
      y: cy + Math.sin(angle) * 105,
      lx: cx + Math.cos(angle) * 114,
      ly: cy + Math.sin(angle) * 114,
      label: a.k,
    };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", maxWidth: 320 }}>
      {[25, 50, 75, 100].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r * 0.86} fill="none" stroke="rgba(255,255,255,0.10)" />
      ))}
      {outer.map((p) => (
        <g key={p.label}>
          <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(255,255,255,0.14)" />
          <text x={p.lx} y={p.ly} fill={C.muted} fontSize="10" textAnchor="middle">
            {p.label}
          </text>
        </g>
      ))}
      <polygon points={points.join(" ")} fill="rgba(199,255,46,0.22)" stroke={C.accent} strokeWidth="2" />
      {points.map((p, i) => {
        const [x, y] = p.split(",");
        return <circle key={i} cx={x} cy={y} r="4" fill={C.accent} />;
      })}
    </svg>
  );
}

function Sipoc() {
  const cols = [
    ["S", "Sources", "Opérateur, responsable qualité, méthode, maintenance"],
    ["I", "Inputs", "fiche opération, tissu, machine, cadence, exigences client"],
    ["P", "Process", "couper, assembler, contrôler, corriger, emballer"],
    ["O", "Outputs", "pièce conforme, défaut réduit, risque TMS maîtrisé"],
    ["C", "Clients", "atelier, qualité, direction, client final"],
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(130px, 1fr))", gap: 10 }}>
      {cols.map(([l, t, d]) => (
        <div key={l} style={{ border: `1px solid ${C.line}`, borderRadius: 20, padding: 14, background: "rgba(255,255,255,0.045)" }}>
          <div style={{ color: C.accent, fontSize: 26, fontWeight: 950 }}>{l}</div>
          <strong style={{ color: C.text }}>{t}</strong>
          <p style={{ color: C.muted, fontSize: 12, lineHeight: 1.5 }}>{d}</p>
        </div>
      ))}
    </div>
  );
}

function Ishikawa() {
  return (
    <div style={{ position: "relative", minHeight: 360, overflowX: "auto" }}>
      <svg viewBox="0 0 980 360" style={{ minWidth: 760, width: "100%" }}>
        <line x1="120" y1="180" x2="790" y2="180" stroke={C.cyan} strokeWidth="3" />
        <polygon points="790,180 850,140 850,220" fill="rgba(255,92,122,0.20)" stroke={C.red} />
        <text x="865" y="178" fill={C.text} fontSize="15" fontWeight="800">Défaut +</text>
        <text x="865" y="198" fill={C.red} fontSize="13">Risque TMS</text>
        {Object.entries(ishikawa).map(([key, vals], i) => {
          const top = i % 2 === 0;
          const x = 190 + i * 125;
          const y = top ? 70 : 290;
          const midY = 180;
          return (
            <g key={key}>
              <line x1={x} y1={midY} x2={x + 80} y2={y} stroke="rgba(255,255,255,0.32)" strokeWidth="2" />
              <rect x={x - 20} y={top ? y - 44 : y + 8} width="160" height="78" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" />
              <text x={x - 4} y={top ? y - 20 : y + 32} fill={C.accent} fontSize="13" fontWeight="900">{key}</text>
              {vals.slice(0, 3).map((v, n) => (
                <text key={v} x={x - 4} y={(top ? y : y + 52) + n * 15} fill={C.muted} fontSize="10">{v}</text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Workflow() {
  const steps = [
    ["1", "Sécuriser", "Stopper défaut critique et posture dangereuse"],
    ["2", "Observer", "Vidéo terrain, cycle réel, gestes, micro-pauses"],
    ["3", "Analyser", "5M, écart prescrit/réel, RULA/REBA/OCRA"],
    ["4", "Décider", "contre-mesure rapide + action structurelle"],
    ["5", "Vérifier", "avant/après, qualité, TMS, cadence soutenable"],
  ];

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {steps.map((s, i) => (
        <div key={s[0]} style={{ display: "grid", gridTemplateColumns: "54px 1fr 120px", gap: 12, alignItems: "center" }}>
          <div style={{ width: 46, height: 46, borderRadius: 16, background: "rgba(199,255,46,0.14)", border: `1px solid ${C.accent}`, display: "grid", placeItems: "center", color: C.accent, fontWeight: 950 }}>{s[0]}</div>
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 18, padding: 13, background: "rgba(255,255,255,0.04)" }}>
            <strong style={{ color: C.text }}>{s[1]}</strong>
            <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{s[2]}</div>
          </div>
          <div style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,0.08)" }}>
            <div style={{ width: `${(i + 1) * 20}%`, height: "100%", borderRadius: 999, background: C.cyan }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function QualityErgonomicsSBMGodMode() {
  const [stationId, setStationId] = useState("coupe");
  const [selected, setSelected] = useState({ gravity: 5, freq: 5 });
  const [improvement, setImprovement] = useState(24);

  const station = stations.find((s) => s.id === stationId) || stations[0];

  const criticality = useMemo(() => {
    return Math.round(selected.gravity * selected.freq * station.detect * 1.35);
  }, [selected, station.detect]);

  const afterTms = clamp(station.tms - improvement);
  const afterQuality = clamp(station.qualite + Math.round(improvement * 0.45));

  const global = Math.round((station.tms * 0.45 + criticality * 0.35 + (100 - station.qualite) * 0.2));

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "34px clamp(16px, 3vw, 42px)",
        color: C.text,
        background:
          "radial-gradient(circle at top left, rgba(199,255,46,0.13), transparent 32%), radial-gradient(circle at top right, rgba(88,230,255,0.12), transparent 30%), linear-gradient(135deg, #05070B 0%, #0A1020 48%, #05070B 100%)",
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      }}
    >
      <header
        style={{
          border: `1px solid ${C.line}`,
          borderRadius: 34,
          padding: "28px clamp(18px, 3vw, 34px)",
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.025))",
          boxShadow: "0 30px 100px rgba(0,0,0,0.42)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div style={{ position: "relative", zIndex: 1, maxWidth: 1080 }}>
          <div style={{ color: C.accent, fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>
            SBM TUNISIE · QUALITY ERGONOMICS INTELLIGENCE
          </div>
          <h1 style={{ margin: "12px 0 0", fontSize: "clamp(34px, 5vw, 68px)", letterSpacing: -2.4, lineHeight: 0.96 }}>
            Qualité industrielle × Ergonomie terrain × Prévention TMS
          </h1>
          <p style={{ margin: "18px 0 0", color: C.muted, maxWidth: 900, fontSize: 15, lineHeight: 1.7 }}>
            Module décisionnel pour relier défauts qualité, écarts prescrit/réel, contraintes biomécaniques,
            causes 5M, QRQC terrain et actions de prévention mesurables dans l’atelier textile sur-mesure.
          </p>
        </div>
      </header>

      <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "repeat(4, minmax(180px, 1fr))", gap: 14 }}>
        <Kpi label="Risque global qualité-ergo" value={global} unit="/100" score={global} />
        <Kpi label="Score TMS station" value={station.tms} unit="/100" score={station.tms} />
        <Kpi label="Conformité qualité" value={station.qualite} unit="%" score={100 - station.qualite} />
        <Kpi label="Criticité AMDEC terrain" value={criticality} unit="IPR" score={criticality} />
      </div>

      <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 18 }}>
        <GlassCard
          title="Sélecteur station SBM"
          subtitle="Lecture terrain contextualisée : chaque poste combine exigences qualité, variabilité textile et contraintes biomécaniques."
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(110px, 1fr))", gap: 10 }}>
            {stations.map((s) => {
              const active = s.id === stationId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStationId(s.id);
                    setSelected({ gravity: s.gravity, freq: s.freq });
                  }}
                  style={{
                    border: active ? `2px solid ${C.accent}` : `1px solid ${C.line}`,
                    borderRadius: 20,
                    padding: 14,
                    background: active ? "rgba(199,255,46,0.12)" : "rgba(255,255,255,0.04)",
                    color: C.text,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <strong>{s.label}</strong>
                  <div style={{ marginTop: 10, color: C.muted, fontSize: 12 }}>
                    TMS {s.tms}/100 · Qualité {s.qualite}%
                  </div>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 22, padding: 16, background: "rgba(255,255,255,0.04)" }}>
              <h4 style={{ margin: 0, color: C.text }}>Causes dominantes</h4>
              <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {station.causes.map((c) => (
                  <span key={c} style={{ border: `1px solid ${C.line}`, borderRadius: 999, padding: "7px 10px", color: C.muted, fontSize: 12 }}>
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ border: `1px solid ${C.line}`, borderRadius: 22, padding: 16, background: "rgba(255,255,255,0.04)" }}>
              <h4 style={{ margin: 0, color: C.text }}>Diagnostic rapide</h4>
              <p style={{ margin: "10px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                Niveau <strong style={{ color: riskColor(global) }}>{riskLabel(global)}</strong>. Priorité :
                réduire les gestes contraints, stabiliser le standard réel, intégrer micro-pauses et vérifier les
                gains sur qualité + TMS.
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard title="Radar qualité-ergo" subtitle="Vision synthétique de la station sélectionnée.">
          <div style={{ display: "grid", placeItems: "center" }}>
            <Radar item={station} />
          </div>
        </GlassCard>
      </div>

      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 18 }}>
        <GlassCard
          title="Matrice gravité × fréquence"
          subtitle="Clique sur une case pour simuler une criticité terrain. Couplage direct avec la détectabilité du poste."
        >
          <Matrix selected={selected} setSelected={setSelected} />
          <div style={{ marginTop: 14, color: C.muted, fontSize: 13 }}>
            Gravité actuelle : <strong style={{ color: C.text }}>{selected.gravity}/5</strong> · Fréquence :
            <strong style={{ color: C.text }}> {selected.freq}/5</strong> · Détectabilité station :
            <strong style={{ color: C.text }}> {station.detect}/5</strong>
          </div>
        </GlassCard>

        <GlassCard
          title="SIPOC qualité-ergonomie"
          subtitle="Structure claire pour relier exigences client, opérations réelles et maîtrise du risque."
        >
          <Sipoc />
        </GlassCard>
      </div>

      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 18 }}>
        <GlassCard
          title="Ishikawa 5M — défaut qualité + facteur TMS"
          subtitle="Schéma cause-effet adapté à l’atelier textile SBM : matière variable, méthode réelle, machine, milieu, main-d’œuvre."
        >
          <Ishikawa />
        </GlassCard>

        <GlassCard
          title="QRQC / PDCA terrain"
          subtitle="Workflow d’action rapide sans rester dans une section purement textuelle."
        >
          <Workflow />
        </GlassCard>
      </div>

      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <GlassCard
          title="Simulation avant / après prévention"
          subtitle="Ajuste le niveau d’amélioration pour estimer l’effet attendu sur TMS et conformité qualité."
        >
          <div style={{ display: "grid", gap: 16 }}>
            <label style={{ color: C.muted, fontSize: 13 }}>
              Gain prévention simulé : <strong style={{ color: C.accent }}>{improvement}%</strong>
            </label>
            <input
              type="range"
              min="0"
              max="45"
              value={improvement}
              onChange={(e) => setImprovement(Number(e.target.value))}
              style={{ width: "100%" }}
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Kpi label="TMS après action" value={afterTms} unit="/100" score={afterTms} />
              <Kpi label="Qualité après action" value={afterQuality} unit="%" score={100 - afterQuality} />
            </div>

            <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.65 }}>
              Actions probables : ajustement hauteur poste, réduction amplitudes, standard gestuel,
              micro-pauses, rotation maîtrisée, support matière, contrôle qualité au plus près du geste.
            </div>
          </div>
        </GlassCard>

        <GlassCard
          title="Plan d’action priorisé"
          subtitle="Priorisation basée sur criticité, faisabilité et impact prévention."
        >
          <div style={{ display: "grid", gap: 10 }}>
            {[
              ["A1", "Stabiliser le standard réel observé", "Comparer prescrit/réel sur vidéo + temps cycle", 92],
              ["A2", "Réduire posture contrainte dominante", "Adapter hauteur, distance, angle d’atteinte", 88],
              ["A3", "Intégrer micro-pauses intelligentes", "Pause courte selon répétitivité et charge", 79],
              ["A4", "Contrôle qualité en source", "Détection défaut avant accumulation", 74],
              ["A5", "Boucle QRQC hebdomadaire", "Revue défauts + TMS + actions terrain", 68],
            ].map(([id, title, desc, score]) => (
              <div
                key={id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "52px 1fr 74px",
                  gap: 12,
                  alignItems: "center",
                  border: `1px solid ${C.line}`,
                  borderRadius: 18,
                  padding: 12,
                  background: "rgba(255,255,255,0.04)",
                }}
              >
                <div style={{ color: C.accent, fontWeight: 950 }}>{id}</div>
                <div>
                  <strong style={{ color: C.text }}>{title}</strong>
                  <div style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{desc}</div>
                </div>
                <div style={{ color: riskColor(score), fontWeight: 950 }}>{score}%</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}