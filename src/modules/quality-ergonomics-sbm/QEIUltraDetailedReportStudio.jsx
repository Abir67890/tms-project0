"use client";

import React, { useMemo, useState } from "react";

const C = {
  ink: "#0F172A",
  text: "#243044",
  muted: "#64748B",
  line: "rgba(148,163,184,.28)",
  blue: "#2563EB",
  cyan: "#06B6D4",
  green: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
  rose: "#F43F5E",
  night: "#020617",
  navy: "#0F172A",
  soft: "#F8FAFC",
};

const REPORT_DIMENSIONS = [
  {
    id: "executive",
    title: "Synthèse exécutive",
    objective: "Donner une lecture rapide du niveau de risque global, des priorités et des décisions immédiates.",
    outputs: ["Risque global", "RPN moyen", "défauts critiques", "ROI prévention", "priorités CAPA"],
  },
  {
    id: "quality",
    title: "Qualité produit",
    objective: "Relier défauts, fréquence, gravité, retouche, contrôle et satisfaction client.",
    outputs: ["défauts", "fréquence", "gravité", "détectabilité", "RPN", "action qualité"],
  },
  {
    id: "ergonomics",
    title: "Ergonomie & TMS",
    objective: "Relier le défaut au geste réel, à la posture, au segment corporel et au risque TMS.",
    outputs: ["body map", "segments TMS", "fatigue drift", "RULA/REBA conceptuel", "micro-pauses"],
  },
  {
    id: "prescrit",
    title: "Prescrit / réel",
    objective: "Comparer ce qui est attendu au travail réel observé : ajustements, retouches, contraintes et écarts.",
    outputs: ["écarts cycle", "écarts posture", "écarts cadence", "écarts preuve", "écarts action"],
  },
  {
    id: "robot",
    title: "Robot ergonomique",
    objective: "Présenter la lecture robotique : capteurs, segments, prédiction et recommandation.",
    outputs: ["posture", "force", "répétition", "fatigue", "preuve", "scoring segmentaire"],
  },
  {
    id: "preuves",
    title: "Dossier preuves terrain",
    objective: "Rendre le diagnostic vérifiable : photos, vidéos, mesures, QRQC, avant/après et validation J+30.",
    outputs: ["photo défaut", "capture posture", "mesure", "vidéo", "checklist", "feedback", "validation"],
  },
  {
    id: "capa",
    title: "QRQC / CAPA",
    objective: "Transformer l’analyse en actions suivies, responsables, délais et contrôle d’efficacité.",
    outputs: ["cause racine", "action corrective", "responsable", "délai", "contrôle J+7/J+30"],
  },
];

const PROOF_TYPES = [
  "Photo défaut",
  "Capture posture",
  "Mesure dimension",
  "Vidéo geste réel",
  "Checklist QRQC",
  "Avant / après",
  "Feedback opérateur",
  "Validation J+30",
];

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}

function rpn(d) {
  return Math.round((Number(d.frequency || 0) * Number(d.severity || 0) * Number(d.detectability || 1)) / 100);
}

function risk(d) {
  return clamp(Math.round(
    Number(d.severity || 0) * 0.22 +
    Number(d.qualityImpact || d.severity || 0) * 0.20 +
    Number(d.ergoImpact || d.severity || 0) * 0.24 +
    Number(d.costImpact || 0) * 0.12 +
    Number(d.cycleDelta || 0) * 0.10 +
    rpn(d) * 0.12
  ));
}

function kpiScore(k) {
  const c = Number(k.current || 0);
  const t = Math.max(Number(k.target || 1), 0.1);
  return k.lower ? clamp((t / Math.max(c, 0.1)) * 100) : clamp((c / t) * 100);
}

function tone(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function label(v) {
  if (v >= 85) return "Critique";
  if (v >= 70) return "Élevé";
  if (v >= 55) return "Modéré";
  return "Maîtrisé";
}

function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[c]));
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function Card({ children, color = C.blue, dark = false, style }) {
  return (
    <section
      style={{
        border: dark ? "1px solid rgba(255,255,255,.14)" : "1px solid rgba(15,23,42,.12)",
        borderTop: `5px solid ${color}`,
        borderRadius: 30,
        padding: 18,
        background: dark
          ? "linear-gradient(180deg,rgba(15,23,42,.88),rgba(2,6,23,.92))"
          : "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
        color: dark ? "#EAF2FF" : C.ink,
        boxShadow: dark ? "0 28px 90px rgba(0,0,0,.36)" : "0 20px 58px rgba(15,23,42,.10)",
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Badge({ children, color = C.blue }) {
  return (
    <span
      style={{
        display: "inline-flex",
        borderRadius: 999,
        padding: "6px 10px",
        background: `${color}18`,
        color,
        fontSize: 10,
        fontWeight: 950,
        letterSpacing: ".09em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

function Mini({ label, value, color = C.blue, hint }) {
  return (
    <div style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 20, padding: 14, background: "#FFFFFF" }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
      <strong style={{ display: "block", marginTop: 7, color, fontSize: 30, lineHeight: 1 }}>{value}</strong>
      {hint && <p style={{ margin: "8px 0 0", color: C.text, fontSize: 12, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

function ExecutiveReportSchema({ defects }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  const top = rows[0] || {};
  const avg = Math.round(defects.reduce((s, d) => s + risk(d), 0) / Math.max(defects.length, 1));

  return (
    <svg viewBox="0 0 1180 420" style={{ width: "100%", display: "block" }}>
      <defs>
        <marker id="reportArrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
          <path d="M0 0 L9 4.5 L0 9 Z" fill="#0F172A" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1132" height="340" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Architecture du rapport QEI</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Le rapport transforme les données terrain en décision : défaut → geste réel → risque → preuve → CAPA.</text>

      {[
        ["Données", "Défauts · KPI · preuves", C.cyan],
        ["Analyse", "Qualité + TMS + robot", C.blue],
        ["Modèles", "PDCA · DMAIC · 5M", C.violet],
        ["Décision", `${avg}/100 · ${label(avg)}`, tone(avg)],
        ["Action", top.action || "CAPA priorisée", C.green],
      ].map(([title, text, color], i) => {
        const x = 58 + i * 220;
        return (
          <g key={title}>
            <rect x={x} y="165" width="168" height="104" rx="24" fill={`${color}18`} stroke={color} strokeWidth="2" />
            <text x={x + 84} y="202" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="1000">{title}</text>
            <text x={x + 84} y="232" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="850">{String(text).slice(0, 31)}</text>
            {i < 4 && <path d={`M${x + 168} 217 H${x + 220}`} stroke="#0F172A" strokeWidth="3" markerEnd="url(#reportArrow)" />}
          </g>
        );
      })}
    </svg>
  );
}

function BodyMapReport({ defects }) {
  const avgFor = (key, fallback) => {
    const rows = defects.filter((d) => (d.body || []).includes(key));
    return rows.length ? Math.round(rows.reduce((s, d) => s + risk(d), 0) / rows.length) : fallback;
  };

  const values = {
    neck: avgFor("neck", 34),
    shoulder: avgFor("shoulder", 38),
    trunk: avgFor("trunk", 42),
    wrist: avgFor("wrist", 30),
    hand: avgFor("hand", 28),
    knee: avgFor("knee", 24),
    fatigue: avgFor("fatigue", 35),
  };

  return (
    <svg viewBox="0 0 1180 620" style={{ width: "100%", display: "block" }}>
      <defs>
        <radialGradient id="reportSkin" cx="50%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>
        <filter id="reportBodyShadow">
          <feDropShadow dx="0" dy="20" stdDeviation="18" floodOpacity=".20" />
        </filter>
      </defs>

      <rect x="24" y="24" width="1132" height="540" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="27" fontWeight="1000">Body Map du rapport</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Synthèse des segments TMS exposés par l’ensemble des défauts qualité.</text>

      <g transform="translate(140 130)" filter="url(#reportBodyShadow)">
        <ellipse cx="245" cy="410" rx="190" ry="34" fill="rgba(15,23,42,.10)" />
        <circle cx="245" cy="52" r="42" fill="url(#reportSkin)" stroke="#0F172A" strokeWidth="3" />
        <path d="M212 105 C170 165 172 280 204 365 H286 C324 280 320 165 278 105 Z" fill="#DBEAFE" stroke="#0F172A" strokeWidth="3" />
        <path d="M207 132 C125 175 96 255 72 360" stroke="url(#reportSkin)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <path d="M282 132 C365 175 398 255 424 360" stroke="url(#reportSkin)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <circle cx="68" cy="365" r="23" fill="url(#reportSkin)" stroke="#0F172A" strokeWidth="2" />
        <circle cx="428" cy="365" r="23" fill="url(#reportSkin)" stroke="#0F172A" strokeWidth="2" />
        <path d="M218 362 C200 410 190 462 182 515" stroke="url(#reportSkin)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <path d="M273 362 C295 410 306 462 318 515" stroke="url(#reportSkin)" strokeWidth="28" strokeLinecap="round" fill="none" />
        <ellipse cx="245" cy="103" rx="52" ry="24" fill={tone(values.neck)} opacity=".48" />
        <ellipse cx="190" cy="143" rx="70" ry="42" fill={tone(values.shoulder)} opacity=".42" />
        <ellipse cx="302" cy="143" rx="70" ry="42" fill={tone(values.shoulder)} opacity=".42" />
        <ellipse cx="245" cy="245" rx="91" ry="105" fill={tone(values.trunk)} opacity=".38" />
        <ellipse cx="68" cy="365" rx="38" ry="29" fill={tone(Math.max(values.wrist, values.hand))} opacity=".52" />
        <ellipse cx="428" cy="365" rx="38" ry="29" fill={tone(Math.max(values.wrist, values.hand))} opacity=".52" />
        <ellipse cx="182" cy="496" rx="34" ry="26" fill={tone(values.knee)} opacity=".42" />
        <ellipse cx="318" cy="496" rx="34" ry="26" fill={tone(values.knee)} opacity=".42" />
      </g>

      <g transform="translate(670 145)">
        {[
          ["Cou / cervicales", values.neck],
          ["Épaules", values.shoulder],
          ["Dos / lombaires", values.trunk],
          ["Poignet", values.wrist],
          ["Main / doigts", values.hand],
          ["Genoux", values.knee],
          ["Fatigue globale", values.fatigue],
        ].map(([name, v], i) => {
          const y = i * 55;
          return (
            <g key={name}>
              <text x="0" y={y + 16} fill="#0F172A" fontSize="15" fontWeight="950">{name}</text>
              <rect x="180" y={y} width="260" height="18" rx="9" fill="#E5E7EB" />
              <rect x="180" y={y} width={Math.min(260, v * 2.6)} height="18" rx="9" fill={tone(v)} />
              <text x="462" y={y + 15} fill={tone(v)} fontSize="15" fontWeight="1000">{v}/100</text>
              <text x="180" y={y + 38} fill="#64748B" fontSize="11" fontWeight="800">{label(v)}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function RiskHistogramReport({ defects }) {
  const bins = [
    { label: "0-54", min: 0, max: 54, color: C.green },
    { label: "55-69", min: 55, max: 69, color: C.blue },
    { label: "70-84", min: 70, max: 84, color: C.amber },
    { label: "85-100", min: 85, max: 100, color: C.red },
  ].map((b) => ({
    ...b,
    count: defects.filter((d) => risk(d) >= b.min && risk(d) <= b.max).length,
  }));

  const max = Math.max(...bins.map((b) => b.count), 1);

  return (
    <svg viewBox="0 0 920 390" style={{ width: "100%", display: "block" }}>
      <rect x="24" y="24" width="872" height="320" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="72" fill="#0F172A" fontSize="24" fontWeight="1000">Histogramme du rapport</text>
      <text x="58" y="100" fill="#64748B" fontSize="13" fontWeight="850">Distribution des risques QEI par niveau.</text>

      {bins.map((b, i) => {
        const h = 44 + (b.count / max) * 165;
        const x = 130 + i * 170;
        const y = 285 - h;
        return (
          <g key={b.label}>
            <rect x={x} y={y} width="110" height={h} rx="24" fill={b.color} opacity=".92" />
            <text x={x + 55} y={y - 12} textAnchor="middle" fill={b.color} fontSize="26" fontWeight="1000">{b.count}</text>
            <text x={x + 55} y="318" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="950">{b.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function DimensionCards() {
  return (
    <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
      {REPORT_DIMENSIONS.map((d, i) => (
        <Card key={d.id} color={[C.blue, C.green, C.amber, C.violet, C.cyan, C.rose, C.red][i % 7]} style={{ boxShadow: "none" }}>
          <Badge color={[C.blue, C.green, C.amber, C.violet, C.cyan, C.rose, C.red][i % 7]}>{d.title}</Badge>
          <p style={p}>{d.objective}</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {d.outputs.map((x) => <Badge key={x} color={C.navy}>{x}</Badge>)}
          </div>
        </Card>
      ))}
    </section>
  );
}

function DetailedTables({ defects, kpis }) {
  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card color={C.red}>
        <h2 style={h2}>Table détaillée défauts · qualité · TMS · action</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead>
              <tr>
                {["NC", "Défaut", "Poste", "Famille", "Fréq.", "Gravité", "RPN", "Risque", "Segment TMS", "Cause terrain", "Action", "Preuve", "Responsable", "Délai"].map((h) => <th key={h} style={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {defects.map((d) => (
                <tr key={d.id}>
                  <td style={td}>{d.nc}</td>
                  <td style={td}><b>{d.defect}</b></td>
                  <td style={td}>{d.station}</td>
                  <td style={td}>{d.family}</td>
                  <td style={td}>{d.frequency}%</td>
                  <td style={td}>{d.severity}/100</td>
                  <td style={td}>{rpn(d)}</td>
                  <td style={{ ...td, color: tone(risk(d)), fontWeight: 1000 }}>{risk(d)}/100</td>
                  <td style={td}>{d.segment}</td>
                  <td style={td}>{d.cause || d.root}</td>
                  <td style={td}>{d.action}</td>
                  <td style={td}>{d.proof}</td>
                  <td style={td}>{d.owner}</td>
                  <td style={td}>{d.delay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card color={C.blue}>
        <h2 style={h2}>Table détaillée KPI</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead>
              <tr>
                {["Domaine", "KPI", "Actuel", "Cible", "Unité", "Poids", "Score", "Interprétation"].map((h) => <th key={h} style={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {(kpis || []).map((k) => {
                const s = Math.round(kpiScore(k));
                return (
                  <tr key={k.id || k.name}>
                    <td style={td}>{k.domain}</td>
                    <td style={td}><b>{k.name}</b></td>
                    <td style={td}>{k.current}{k.unit}</td>
                    <td style={td}>{k.target}{k.unit}</td>
                    <td style={td}>{k.unit}</td>
                    <td style={td}>{k.weight}%</td>
                    <td style={{ ...td, color: tone(100 - s), fontWeight: 1000 }}>{s}%</td>
                    <td style={td}>{k.desc || k.why || "Indicateur de pilotage qualité, performance et prévention."}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}

function ProofMatrix() {
  return (
    <Card color={C.violet}>
      <h2 style={h2}>Matrice dossier preuves terrain</h2>
      <p style={p}>Chaque preuve doit relier défaut, poste, geste réel, action corrective et contrôle d’efficacité.</p>
      <section style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12 }}>
        {PROOF_TYPES.map((x, i) => (
          <div key={x} style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 18, padding: 14, background: "#fff" }}>
            <Badge color={[C.blue, C.green, C.amber, C.violet][i % 4]}>{x}</Badge>
            <p style={p}>
              Cette preuve doit être associée à un défaut actif, un poste, un geste réel, une action CAPA et une validation J+7/J+30.
            </p>
          </div>
        ))}
      </section>
    </Card>
  );
}

function htmlReport(defects, kpis, metrics) {
  const defectRows = defects.map((d) => `
    <tr>
      <td>${escapeHtml(d.nc)}</td>
      <td><b>${escapeHtml(d.defect)}</b></td>
      <td>${escapeHtml(d.station)}</td>
      <td>${escapeHtml(d.family)}</td>
      <td>${escapeHtml(d.frequency)}%</td>
      <td>${escapeHtml(d.severity)}/100</td>
      <td>${rpn(d)}</td>
      <td>${risk(d)}/100</td>
      <td>${escapeHtml(d.segment)}</td>
      <td>${escapeHtml(d.cause || d.root)}</td>
      <td>${escapeHtml(d.action)}</td>
      <td>${escapeHtml(d.proof)}</td>
      <td>${escapeHtml(d.owner)}</td>
      <td>${escapeHtml(d.delay)}</td>
    </tr>
  `).join("");

  const kpiRows = (kpis || []).map((k) => `
    <tr>
      <td>${escapeHtml(k.domain)}</td>
      <td><b>${escapeHtml(k.name)}</b></td>
      <td>${escapeHtml(k.current)}${escapeHtml(k.unit)}</td>
      <td>${escapeHtml(k.target)}${escapeHtml(k.unit)}</td>
      <td>${escapeHtml(k.weight)}%</td>
      <td>${Math.round(kpiScore(k))}%</td>
      <td>${escapeHtml(k.desc || k.why || "Indicateur de pilotage.")}</td>
    </tr>
  `).join("");

  const dimensionCards = REPORT_DIMENSIONS.map((d) => `
    <section class="card">
      <h3>${escapeHtml(d.title)}</h3>
      <p>${escapeHtml(d.objective)}</p>
      <p><b>Sorties :</b> ${escapeHtml(d.outputs.join(" · "))}</p>
    </section>
  `).join("");

  const proofCards = PROOF_TYPES.map((p) => `
    <section class="card">
      <h3>${escapeHtml(p)}</h3>
      <p>Preuve à relier au défaut, poste, geste réel, action corrective et contrôle d’efficacité J+7/J+30.</p>
    </section>
  `).join("");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Rapport QEI Ultra Détaillé</title>
<style>
@page{size:A4;margin:10mm}
body{font-family:Segoe UI,Arial,sans-serif;color:#111827;background:white}
.hero{background:#0F172A;color:white;border-radius:22px;padding:18px;margin-bottom:14px}
h1{font-size:34px;margin:0 0 8px}
h2{border-bottom:4px solid #2563EB;padding-bottom:8px;margin-top:24px}
table{width:100%;border-collapse:collapse;font-size:8.5px;table-layout:fixed}
td,th{border:1px solid #CBD5E1;padding:6px;vertical-align:top;word-break:break-word}
th{background:#0F172A;color:white}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.card{border:1px solid #CBD5E1;border-radius:16px;padding:12px;margin:8px 0;page-break-inside:avoid}
.metric{display:inline-block;border:1px solid #CBD5E1;border-radius:14px;padding:10px;margin:4px;min-width:120px}
.metric b{font-size:22px;display:block}
.schema{border:1px solid #CBD5E1;border-radius:18px;padding:14px;margin:12px 0;background:#F8FAFC}
</style>
</head>
<body>
<section class="hero">
<h1>Rapport QEI Ultra Détaillé</h1>
<p>Qualité produit · Ergonomie · TMS · Robot · Body Map · Film Histogram · Preuves · QRQC/CAPA · KPI</p>
</section>

<section>
<div class="metric"><span>Risque global</span><b>${metrics.avgRisk}/100</b></div>
<div class="metric"><span>RPN moyen</span><b>${metrics.avgRpn}</b></div>
<div class="metric"><span>Défauts critiques</span><b>${metrics.critical}</b></div>
<div class="metric"><span>KPI maturité</span><b>${metrics.kpiMaturity}%</b></div>
</section>

<h2>1. Dimensions couvertes</h2>
<div class="grid">${dimensionCards}</div>

<h2>2. Schéma conceptuel</h2>
<div class="schema">
<p><b>Données terrain → Analyse qualité/TMS → Modèles théoriques → Risque → Preuve → CAPA → Contrôle J+30</b></p>
<p>Le rapport relie chaque défaut à un poste, un geste réel, un segment TMS, une cause racine, une preuve et une action vérifiable.</p>
</div>

<h2>3. Modèles théoriques</h2>
<div class="grid">
<section class="card"><h3>Biomécanique</h3><p>Risque = posture × durée × répétition × force × récupération.</p></section>
<section class="card"><h3>Prescrit / réel</h3><p>Écart = activité réelle observée - activité prescrite attendue.</p></section>
<section class="card"><h3>QRQC / CAPA</h3><p>Preuve → cause racine → action → responsable → contrôle J+7/J+30.</p></section>
<section class="card"><h3>Robot ergonomique</h3><p>Capteurs théoriques : posture, force, répétition, fatigue, preuve.</p></section>
</div>

<h2>4. Table défauts · qualité · TMS · CAPA</h2>
<table>
<thead>
<tr><th>NC</th><th>Défaut</th><th>Poste</th><th>Famille</th><th>Fréq.</th><th>Gravité</th><th>RPN</th><th>Risque</th><th>Segment</th><th>Cause</th><th>Action</th><th>Preuve</th><th>Resp.</th><th>Délai</th></tr>
</thead>
<tbody>${defectRows}</tbody>
</table>

<h2>5. Table KPI</h2>
<table>
<thead><tr><th>Domaine</th><th>KPI</th><th>Actuel</th><th>Cible</th><th>Poids</th><th>Score</th><th>Interprétation</th></tr></thead>
<tbody>${kpiRows}</tbody>
</table>

<h2>6. Dossier preuves terrain</h2>
<div class="grid">${proofCards}</div>

<h2>7. Recommandations finales</h2>
<div class="card">
<p><b>Priorité 1 :</b> traiter les défauts dont le risque est supérieur à 85/100 par QRQC court.</p>
<p><b>Priorité 2 :</b> documenter chaque action avec photo, vidéo, mesure et validation J+30.</p>
<p><b>Priorité 3 :</b> relier chaque défaut qualité à une cause ergonomique et un segment TMS.</p>
<p><b>Priorité 4 :</b> suivre la fatigue drift sur H0 → H8 et comparer avant/après prévention.</p>
</div>

<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;
}

export default function QEIUltraDetailedReportStudio({ defects = [], kpis = [] }) {
  const [view, setView] = useState("preview");

  const metrics = useMemo(() => {
    const avgRisk = Math.round(defects.reduce((s, d) => s + risk(d), 0) / Math.max(defects.length, 1));
    const avgRpn = Math.round(defects.reduce((s, d) => s + rpn(d), 0) / Math.max(defects.length, 1));
    const critical = defects.filter((d) => risk(d) >= 85).length;
    const kpiMaturity = kpis.length
      ? Math.round(kpis.reduce((s, k) => s + kpiScore(k), 0) / kpis.length)
      : 0;
    const top = [...defects].sort((a, b) => risk(b) - risk(a))[0] || {};
    return { avgRisk, avgRpn, critical, kpiMaturity, top };
  }, [defects, kpis]);

  function exportHtml() {
    downloadFile("rapport-qei-ultra-detaille.html", htmlReport(defects, kpis, metrics), "text/html;charset=utf-8");
  }

  function exportWord() {
    downloadFile("rapport-qei-ultra-detaille.doc", htmlReport(defects, kpis, metrics), "application/msword;charset=utf-8");
  }

  function exportExcel() {
    downloadFile("rapport-qei-ultra-detaille.xls", htmlReport(defects, kpis, metrics), "application/vnd.ms-excel;charset=utf-8");
  }

  function exportJson() {
    downloadFile("rapport-qei-ultra-detaille-data.json", JSON.stringify({ defects, kpis, metrics, dimensions: REPORT_DIMENSIONS, proofTypes: PROOF_TYPES }, null, 2), "application/json;charset=utf-8");
  }

  function exportPdf() {
    const url = URL.createObjectURL(new Blob([htmlReport(defects, kpis, metrics)], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <section
        style={{
          borderRadius: 38,
          padding: 24,
          background:
            "radial-gradient(circle at 12% 0%, rgba(6,182,212,.22), transparent 32%), radial-gradient(circle at 90% 8%, rgba(124,58,237,.18), transparent 34%), linear-gradient(135deg,#020617,#0F172A 56%,#111827)",
          color: "#EAF2FF",
          boxShadow: "0 32px 100px rgba(2,6,23,.42)",
        }}
      >
        <Badge color={C.cyan}>QEI Ultra Detailed Report</Badge>
        <h1 style={{ margin: "8px 0 0", fontSize: "clamp(42px,6vw,86px)", lineHeight: .88, letterSpacing: "-.085em" }}>
          Rapport Ultra Détaillé
        </h1>
        <p style={{ maxWidth: 1180, margin: "14px 0 0", color: "#BED3EA", lineHeight: 1.7, fontWeight: 700 }}>
          Rapport complet avec toutes les dimensions : qualité, ergonomie, TMS, robot, body map, film histogram, preuves, modèles théoriques, KPI et QRQC/CAPA.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {[
            ["preview", "Aperçu"],
            ["dimensions", "Dimensions"],
            ["schemas", "Schémas"],
            ["tables", "Tables"],
            ["preuves", "Preuves"],
          ].map(([id, name]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              style={{
                border: view === id ? "1px solid transparent" : "1px solid rgba(255,255,255,.18)",
                background: view === id ? "linear-gradient(135deg,#06B6D4,#2563EB)" : "rgba(255,255,255,.10)",
                color: "#fff",
                borderRadius: 999,
                minHeight: 42,
                padding: "0 14px",
                cursor: "pointer",
                fontWeight: 950,
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      <Card color={tone(metrics.avgRisk)}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
          <Mini label="Risque global" value={`${metrics.avgRisk}/100`} color={tone(metrics.avgRisk)} />
          <Mini label="RPN moyen" value={metrics.avgRpn} color={C.amber} />
          <Mini label="Défauts critiques" value={metrics.critical} color={C.red} />
          <Mini label="KPI maturité" value={`${metrics.kpiMaturity}%`} color={C.green} />
          <Mini label="Priorité active" value={metrics.top.family || metrics.top.defect || "—"} color={tone(risk(metrics.top))} />
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
          <button type="button" onClick={exportPdf} style={primaryButton}>PDF Pro</button>
          <button type="button" onClick={exportWord} style={primaryButton}>Word</button>
          <button type="button" onClick={exportExcel} style={primaryButton}>Excel</button>
          <button type="button" onClick={exportJson} style={primaryButton}>JSON</button>
          <button type="button" onClick={exportHtml} style={primaryButton}>HTML</button>
        </div>
      </Card>

      {view === "preview" && (
        <section style={{ display: "grid", gap: 14 }}>
          <Card color={C.cyan}><ExecutiveReportSchema defects={defects} /></Card>
          <Card color={C.blue}>
            <h2 style={h2}>Interprétation générale</h2>
            <p style={p}>
              Le rapport QEI relie les défauts qualité aux gestes réels et aux segments TMS afin de produire une décision terrain vérifiable.
              Le niveau global est <b style={{ color: tone(metrics.avgRisk) }}>{metrics.avgRisk}/100</b>, avec <b>{metrics.critical}</b> défaut(s) critique(s).
            </p>
            <p style={p}>
              Le défaut prioritaire est <b>{metrics.top.defect}</b> au poste <b>{metrics.top.station}</b>.
              L’action principale recommandée est : <b>{metrics.top.action}</b>.
            </p>
          </Card>
        </section>
      )}

      {view === "dimensions" && <DimensionCards />}

      {view === "schemas" && (
        <section style={{ display: "grid", gap: 14 }}>
          <Card color={C.violet}><RiskHistogramReport defects={defects} /></Card>
          <Card color={C.green}><BodyMapReport defects={defects} /></Card>
          <Card color={C.cyan}><ExecutiveReportSchema defects={defects} /></Card>
        </section>
      )}

      {view === "tables" && <DetailedTables defects={defects} kpis={kpis} />}

      {view === "preuves" && <ProofMatrix />}
    </section>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 26, letterSpacing: "-.045em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const table = { width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 1480, fontSize: 12, border: "1px solid rgba(15,23,42,.12)", borderRadius: 16, overflow: "hidden" };
const th = { background: "linear-gradient(135deg,#0F172A,#1D4ED8)", color: "#fff", padding: 12, textAlign: "left", fontWeight: 950, fontSize: 12 };
const td = { borderBottom: "1px solid rgba(15,23,42,.10)", padding: 12, verticalAlign: "top", color: C.text, background: "#fff", fontSize: 12 };
const primaryButton = { border: 0, borderRadius: 999, minHeight: 42, padding: "0 14px", background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`, color: "#fff", fontWeight: 950, cursor: "pointer" };