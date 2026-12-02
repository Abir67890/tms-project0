"use client";

import React, { useMemo, useState } from "react";

const C = {
  page: "#F5F7FB",
  panel: "#FFFFFF",
  soft: "#F8FAFC",
  ink: "#111827",
  text: "#243044",
  muted: "#64748B",
  line: "rgba(15,23,42,.12)",
  navy: "#0F172A",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
};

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

function Card({ children, color = C.blue, style }) {
  return (
    <section style={{
      border: `1px solid ${C.line}`,
      borderTop: `5px solid ${color}`,
      background: "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
      borderRadius: 28,
      padding: 18,
      boxShadow: "0 18px 50px rgba(15,23,42,.08)",
      color: C.ink,
      ...style,
    }}>
      {children}
    </section>
  );
}

function Badge({ children, color = C.blue }) {
  return (
    <span style={{
      display: "inline-flex",
      borderRadius: 999,
      padding: "6px 10px",
      background: `${color}18`,
      color,
      fontSize: 10,
      fontWeight: 950,
      letterSpacing: ".08em",
      textTransform: "uppercase",
    }}>
      {children}
    </span>
  );
}

function Mini({ label, value, color = C.blue, hint }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, background: C.panel, borderRadius: 18, padding: 14 }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, textTransform: "uppercase", letterSpacing: ".1em" }}>{label}</div>
      <strong style={{ display: "block", marginTop: 7, color, fontSize: 30, lineHeight: 1 }}>{value}</strong>
      {hint && <p style={{ margin: "8px 0 0", color: C.text, fontSize: 12, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

function RiskBarChart({ defects }) {
  const rows = [...defects].sort((a, b) => risk(b) - risk(a));
  const max = Math.max(...rows.map(risk), 100);

  return (
    <svg viewBox="0 0 980 460" style={{ width: "100%", display: "block" }}>
      <defs>
        <filter id="barShadowPro"><feDropShadow dx="0" dy="10" stdDeviation="7" floodOpacity=".15" /></filter>
      </defs>
      <rect x="22" y="22" width="936" height="400" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="55" y="62" fill="#111827" fontSize="22" fontWeight="1000">Bar chart · Risque QEI par défaut</text>
      <text x="55" y="86" fill="#64748B" fontSize="12" fontWeight="800">Chaque barre combine qualité, ergonomie, coût, cycle et RPN.</text>

      {[0, 25, 50, 75, 100].map((v) => {
        const x = 130 + (v / 100) * 720;
        return (
          <g key={v}>
            <line x1={x} y1="118" x2={x} y2="365" stroke="#E2E8F0" strokeDasharray="5 8" />
            <text x={x} y="390" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="800">{v}</text>
          </g>
        );
      })}

      {rows.map((d, i) => {
        const v = risk(d);
        const y = 122 + i * 40;
        const w = (v / max) * 720;
        return (
          <g key={d.id} filter="url(#barShadowPro)">
            <text x="55" y={y + 20} fill="#111827" fontSize="11" fontWeight="900">{String(d.defect).slice(0, 22)}</text>
            <rect x="130" y={y} width="720" height="24" rx="12" fill="#E5E7EB" />
            <rect x="130" y={y} width={w} height="24" rx="12" fill={tone(v)} />
            <text x={140 + w} y={y + 18} fill={tone(v)} fontSize="12" fontWeight="1000">{v}/100</text>
          </g>
        );
      })}
    </svg>
  );
}

function FatigueLinePlot({ defects }) {
  const base = Math.round(defects.reduce((s, d) => s + risk(d), 0) / Math.max(defects.length, 1));
  const points = Array.from({ length: 9 }, (_, h) => ({
    h,
    risk: clamp(base + h * 3.6 - (h >= 6 ? 3 : 0)),
    fatigue: clamp(32 + h * 7.2),
    proof: clamp(45 + h * 2.5),
  }));

  const mapX = (h) => 80 + h * 95;
  const mapY = (v) => 330 - v * 2.35;
  const path = (key) => points.map((p, i) => `${i === 0 ? "M" : "L"}${mapX(p.h)},${mapY(p[key])}`).join(" ");

  return (
    <svg viewBox="0 0 980 430" style={{ width: "100%", display: "block" }}>
      <rect x="22" y="22" width="936" height="360" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="55" y="62" fill="#111827" fontSize="22" fontWeight="1000">Line plot · Fatigue drift H0 → H8</text>
      <text x="55" y="86" fill="#64748B" fontSize="12" fontWeight="800">Montre l’évolution du risque, de la fatigue et de la preuve au cours du poste.</text>

      {[0, 25, 50, 75, 100].map((v) => {
        const y = mapY(v);
        return (
          <g key={v}>
            <line x1="80" x2="860" y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="5 8" />
            <text x="48" y={y + 4} fill="#64748B" fontSize="10" fontWeight="800">{v}</text>
          </g>
        );
      })}

      <line x1="80" y1="330" x2="860" y2="330" stroke="#111827" strokeWidth="2" />
      <line x1="80" y1="95" x2="80" y2="330" stroke="#111827" strokeWidth="2" />

      <path d={path("risk")} fill="none" stroke={C.red} strokeWidth="4" strokeLinecap="round" />
      <path d={path("fatigue")} fill="none" stroke={C.amber} strokeWidth="4" strokeLinecap="round" />
      <path d={path("proof")} fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" />

      {points.map((p) => (
        <g key={p.h}>
          <text x={mapX(p.h)} y="356" textAnchor="middle" fill="#111827" fontSize="10" fontWeight="900">H{p.h}</text>
          <circle cx={mapX(p.h)} cy={mapY(p.risk)} r="5" fill={C.red} stroke="#fff" strokeWidth="2" />
          <circle cx={mapX(p.h)} cy={mapY(p.fatigue)} r="5" fill={C.amber} stroke="#fff" strokeWidth="2" />
          <circle cx={mapX(p.h)} cy={mapY(p.proof)} r="5" fill={C.green} stroke="#fff" strokeWidth="2" />
        </g>
      ))}

      <g transform="translate(680,58)">
        <circle cx="0" cy="0" r="5" fill={C.red} /><text x="12" y="4" fill="#111827" fontSize="11" fontWeight="900">Risque</text>
        <circle cx="75" cy="0" r="5" fill={C.amber} /><text x="87" y="4" fill="#111827" fontSize="11" fontWeight="900">Fatigue</text>
        <circle cx="165" cy="0" r="5" fill={C.green} /><text x="177" y="4" fill="#111827" fontSize="11" fontWeight="900">Preuve</text>
      </g>
    </svg>
  );
}

function NumericAnalysis({ defects }) {
  const risks = defects.map(risk);
  const mean = Math.round(risks.reduce((s, v) => s + v, 0) / Math.max(risks.length, 1));
  const max = Math.max(...risks);
  const min = Math.min(...risks);
  const spread = max - min;
  const critical = risks.filter((v) => v >= 85).length;
  const proof = Math.round(defects.reduce((s, d) => s + Number(d.proofRate || 0), 0) / Math.max(defects.length, 1));
  const top = [...defects].sort((a, b) => risk(b) - risk(a))[0];

  return (
    <section style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6,minmax(0,1fr))", gap: 10 }}>
        <Mini label="Moyenne risque" value={`${mean}/100`} color={tone(mean)} />
        <Mini label="Maximum" value={`${max}/100`} color={tone(max)} />
        <Mini label="Minimum" value={`${min}/100`} color={tone(min)} />
        <Mini label="Dispersion" value={`${spread} pts`} color={C.violet} />
        <Mini label="Critiques" value={critical} color={C.red} />
        <Mini label="Preuves" value={`${proof}%`} color={C.green} />
      </div>

      <Card color={tone(max)} style={{ boxShadow: "none" }}>
        <Badge color={tone(max)}>Analyse numérique interprétée</Badge>
        <h3 style={{ margin: "10px 0 6px", fontSize: 24, letterSpacing: "-.04em" }}>Lecture des résultats</h3>
        <p style={p}>
          Le score moyen est <b>{mean}/100</b>. Le signal le plus critique est <b>{top?.defect}</b> au poste <b>{top?.station}</b>,
          avec <b style={{ color: tone(risk(top)) }}>{risk(top)}/100</b>. Cela signifie que la priorité n’est pas seulement la correction produit :
          il faut traiter la cause terrain, la posture réelle, les preuves et la CAPA.
        </p>
        <p style={p}>
          La dispersion de <b>{spread} points</b> indique que les risques ne sont pas homogènes. Une stratégie Pareto est pertinente :
          commencer par les défauts qui concentrent le plus d’impact qualité/TMS.
        </p>
      </Card>
    </section>
  );
}

function TheoreticalSchemas({ active }) {
  const flow = [
    ["Défaut qualité", active?.defect || "Signal", C.red],
    ["Geste réel", active?.operation || active?.station || "Activité", C.blue],
    ["Charge TMS", active?.segment || "Segment", C.amber],
    ["Preuve", active?.proof || "Photo/vidéo/mesure", C.violet],
    ["CAPA", active?.action || "Action corrective", C.green],
  ];

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card color={C.blue}>
        <h2 style={h2}>Schéma théorique · Qualité → Ergonomie → TMS → CAPA</h2>
        <svg viewBox="0 0 1060 300" style={{ width: "100%", display: "block" }}>
          <defs>
            <marker id="arrowTheorique" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill="#111827" />
            </marker>
          </defs>
          <rect x="20" y="20" width="1020" height="230" rx="30" fill="#FFFFFF" stroke="#CBD5E1" />
          {flow.map(([title, text, c], i) => {
            const x = 54 + i * 196;
            return (
              <g key={title}>
                <rect x={x} y="85" width="150" height="98" rx="24" fill={`${c}18`} stroke={c} strokeWidth="2" />
                <text x={x + 75} y="118" textAnchor="middle" fill="#111827" fontSize="14" fontWeight="1000">{title}</text>
                <text x={x + 75} y="145" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="850">{String(text).slice(0, 30)}</text>
                {i < flow.length - 1 && <path d={`M${x + 150} 134 H${x + 196}`} stroke="#111827" strokeWidth="3" markerEnd="url(#arrowTheorique)" />}
              </g>
            );
          })}
        </svg>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card color={C.violet}>
          <h2 style={h2}>PDCA</h2>
          <p style={p}><b>Plan :</b> identifier défaut, poste, segment TMS, KPI et preuve attendue.</p>
          <p style={p}><b>Do :</b> tester une action terrain courte.</p>
          <p style={p}><b>Check :</b> comparer avant/après sur défaut, posture, cycle et retouche.</p>
          <p style={p}><b>Act :</b> standardiser si l’effet est validé.</p>
        </Card>

        <Card color={C.green}>
          <h2 style={h2}>DMAIC</h2>
          <p style={p}><b>Define :</b> formuler le problème qualité/TMS.</p>
          <p style={p}><b>Measure :</b> mesurer fréquence, gravité, RPN, preuve.</p>
          <p style={p}><b>Analyze :</b> expliquer par 5M/Ishikawa et écart prescrit/réel.</p>
          <p style={p}><b>Improve / Control :</b> corriger, suivre et verrouiller le standard.</p>
        </Card>
      </div>
    </section>
  );
}

function ProofUploader({ defects }) {
  const [proofs, setProofs] = useState([]);
  const [selectedDefect, setSelectedDefect] = useState(defects[0]?.id || "");
  const [note, setNote] = useState("");

  function handleFiles(event) {
    const files = Array.from(event.target.files || []);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const defect = defects.find((d) => d.id === selectedDefect) || defects[0];
        setProofs((current) => [
          ...current,
          {
            id: `${Date.now()}-${file.name}`,
            name: file.name,
            type: file.type,
            dataUrl: reader.result,
            defectId: selectedDefect,
            defectName: defect?.defect || "Défaut",
            station: defect?.station || "",
            note,
            createdAt: new Date().toLocaleString("fr-FR"),
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    event.target.value = "";
  }

  function removeProof(id) {
    setProofs((rows) => rows.filter((p) => p.id !== id));
  }

  function exportProofReport() {
    const images = proofs.map((p) => `
      <div class="proof">
        <h3>${escapeHtml(p.defectName)} · ${escapeHtml(p.station)}</h3>
        <p><b>Fichier:</b> ${escapeHtml(p.name)} · <b>Date:</b> ${escapeHtml(p.createdAt)}</p>
        <p><b>Note:</b> ${escapeHtml(p.note || "—")}</p>
        ${p.type && p.type.startsWith("image/") ? `<img src="${p.dataUrl}" />` : `<p>Fichier non-image joint: ${escapeHtml(p.name)}</p>`}
      </div>
    `).join("");

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Rapport preuves terrain</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;color:#111827;margin:24px}
h1{font-size:34px}
.proof{page-break-inside:avoid;border:1px solid #CBD5E1;border-radius:16px;padding:14px;margin:14px 0}
img{max-width:100%;border-radius:14px;border:1px solid #CBD5E1}
</style>
</head>
<body>
<h1>Rapport preuves terrain · QEI</h1>
<p>Photos/preuves insérées depuis le cockpit. Total preuves: <b>${proofs.length}</b></p>
${images || "<p>Aucune preuve insérée.</p>"}
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;

    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card color={C.green}>
        <h2 style={h2}>Preuves terrain · upload fonctionnel</h2>
        <p style={p}>
          Ajoute des photos ou captures terrain. Elles seront affichées ici et intégrées au rapport de preuves.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr 220px", gap: 12, alignItems: "end" }}>
          <label style={labelStyle}>
            Défaut associé
            <select value={selectedDefect} onChange={(e) => setSelectedDefect(e.target.value)} style={inputStyle}>
              {defects.map((d) => <option key={d.id} value={d.id}>{d.defect} · {d.station}</option>)}
            </select>
          </label>

          <label style={labelStyle}>
            Note / observation
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex: posture flexion tronc, éclairage faible..." style={inputStyle} />
          </label>

          <label style={{
            display: "grid",
            placeItems: "center",
            minHeight: 44,
            borderRadius: 14,
            background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`,
            color: "#fff",
            fontWeight: 950,
            cursor: "pointer",
          }}>
            Upload preuve
            <input type="file" multiple accept="image/*,.pdf,.doc,.docx" onChange={handleFiles} style={{ display: "none" }} />
          </label>
        </div>
      </Card>

      <Card color={C.violet}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <div>
            <h2 style={h2}>Galerie preuves insérées</h2>
            <p style={p}>Total : {proofs.length} preuve(s). Les images apparaissent dans le rapport.</p>
          </div>
          <button type="button" onClick={exportProofReport} style={buttonStyle}>Exporter rapport preuves</button>
        </div>

        {proofs.length === 0 ? (
          <div style={{
            border: `2px dashed ${C.line}`,
            borderRadius: 24,
            minHeight: 180,
            display: "grid",
            placeItems: "center",
            background: C.soft,
            color: C.muted,
            fontWeight: 900,
          }}>
            Aucune preuve insérée. Clique sur Upload preuve.
          </div>
        ) : (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
            {proofs.map((p) => (
              <article key={p.id} style={{ border: `1px solid ${C.line}`, borderRadius: 22, background: "#fff", padding: 12 }}>
                {p.type && p.type.startsWith("image/") ? (
                  <img src={p.dataUrl} alt={p.name} style={{ width: "100%", height: 170, objectFit: "cover", borderRadius: 16, border: `1px solid ${C.line}` }} />
                ) : (
                  <div style={{ height: 170, borderRadius: 16, background: C.soft, display: "grid", placeItems: "center", color: C.muted, fontWeight: 900 }}>
                    Fichier joint
                  </div>
                )}
                <h3 style={{ margin: "10px 0 4px", fontSize: 16 }}>{p.defectName}</h3>
                <p style={{ margin: 0, color: C.muted, fontSize: 12 }}>{p.station} · {p.createdAt}</p>
                <p style={{ margin: "8px 0 0", color: C.text, fontSize: 13, lineHeight: 1.45 }}>{p.note || "Sans note"}</p>
                <button type="button" onClick={() => removeProof(p.id)} style={{ ...buttonStyle, marginTop: 10, background: C.red }}>
                  Supprimer
                </button>
              </article>
            ))}
          </section>
        )}
      </Card>
    </section>
  );
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[c]));
}

const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 26, letterSpacing: "-.045em", fontWeight: 1000 };
const labelStyle = { display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900 };
const inputStyle = { width: "100%", border: `1px solid ${C.line}`, borderRadius: 12, padding: "10px 11px", color: C.ink, background: "#fff", outline: "none" };
const buttonStyle = { border: 0, borderRadius: 999, padding: "10px 14px", background: C.navy, color: "#fff", fontWeight: 950, cursor: "pointer" };

export default function ChartsProofsProStudio({ defects = [] }) {
  const [tab, setTab] = useState("charts");
  const active = [...defects].sort((a, b) => risk(b) - risk(a))[0] || defects[0];

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <section style={{
        borderRadius: 34,
        padding: 22,
        background: "linear-gradient(135deg,#0F172A,#1E3A8A 58%,#155E75)",
        color: "#fff",
        boxShadow: "0 28px 90px rgba(15,23,42,.24)",
      }}>
        <p style={{ margin: 0, color: "#A5F3FC", fontSize: 11, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>
          Charts · Numerical analytics · Proof report
        </p>
        <h2 style={{ margin: "6px 0 0", fontSize: "clamp(34px,4vw,58px)", lineHeight: .95, letterSpacing: "-.07em" }}>
          Charts & Preuves Pro Studio
        </h2>
        <p style={{ maxWidth: 1050, margin: "12px 0 0", color: "#E0F2FE", lineHeight: 1.7, fontWeight: 700 }}>
          Bar charts, line plots, analyse numérique, schémas théoriques, explications et upload de preuves avec rapport photo intégré.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {[
            ["charts", "Charts"],
            ["numeric", "Analyse numérique"],
            ["theory", "Schémas théoriques"],
            ["proofs", "Preuves upload"],
          ].map(([id, name]) => (
            <button key={id} type="button" onClick={() => setTab(id)} style={{
              border: tab === id ? "1px solid transparent" : "1px solid rgba(255,255,255,.18)",
              background: tab === id ? "linear-gradient(135deg,#22D3EE,#2563EB)" : "rgba(255,255,255,.10)",
              color: "#fff",
              borderRadius: 999,
              minHeight: 40,
              padding: "0 14px",
              cursor: "pointer",
              fontWeight: 950,
            }}>
              {name}
            </button>
          ))}
        </div>
      </section>

      {tab === "charts" && (
        <section style={{ display: "grid", gap: 14 }}>
          <Card color={C.blue}><RiskBarChart defects={defects} /></Card>
          <Card color={C.red}><FatigueLinePlot defects={defects} /></Card>
        </section>
      )}

      {tab === "numeric" && <NumericAnalysis defects={defects} />}

      {tab === "theory" && <TheoreticalSchemas active={active} />}

      {tab === "proofs" && <ProofUploader defects={defects} />}
    </section>
  );
}