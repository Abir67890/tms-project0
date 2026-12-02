"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

const C = {
  night: "#020617",
  navy: "#0F172A",
  ink: "#111827",
  text: "#243044",
  muted: "#64748B",
  line: "rgba(148,163,184,.28)",
  panel: "rgba(255,255,255,.94)",
  soft: "#F8FAFC",
  blue: "#2563EB",
  cyan: "#06B6D4",
  green: "#059669",
  amber: "#D97706",
  red: "#E11D48",
  violet: "#7C3AED",
  rose: "#F43F5E",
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

function riskTone(v) {
  if (v >= 85) return C.red;
  if (v >= 70) return C.amber;
  if (v >= 55) return C.blue;
  return C.green;
}

function riskLabel(v) {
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

function Card({ children, tone = C.blue, dark = false, style }) {
  return (
    <section
      style={{
        border: dark ? "1px solid rgba(255,255,255,.16)" : `1px solid rgba(15,23,42,.12)`,
        borderTop: `5px solid ${tone}`,
        borderRadius: 30,
        padding: 18,
        background: dark
          ? "linear-gradient(180deg,rgba(15,23,42,.84),rgba(2,6,23,.86))"
          : "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
        color: dark ? "#EAF2FF" : C.ink,
        boxShadow: dark ? "0 28px 90px rgba(0,0,0,.34)" : "0 20px 58px rgba(15,23,42,.10)",
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function Badge({ children, tone = C.blue }) {
  return (
    <span
      style={{
        display: "inline-flex",
        borderRadius: 999,
        padding: "6px 10px",
        background: `${tone}18`,
        color: tone,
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

function Mini({ label, value, hint, tone = C.blue }) {
  return (
    <div
      style={{
        border: "1px solid rgba(15,23,42,.12)",
        background: "#FFFFFF",
        borderRadius: 20,
        padding: 14,
      }}
    >
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
      <strong style={{ display: "block", marginTop: 7, color: tone, fontSize: 32, lineHeight: 1 }}>{value}</strong>
      {hint && <p style={{ margin: "8px 0 0", color: C.text, fontSize: 12, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

function FutureHistogram({ defects }) {
  const scores = defects.map(risk).sort((a, b) => a - b);
  const mean = Math.round(scores.reduce((s, v) => s + v, 0) / Math.max(scores.length, 1));
  const bins = [
    { label: "0-49", min: 0, max: 49, tone: C.green },
    { label: "50-59", min: 50, max: 59, tone: C.blue },
    { label: "60-69", min: 60, max: 69, tone: C.cyan },
    { label: "70-79", min: 70, max: 79, tone: C.amber },
    { label: "80-89", min: 80, max: 89, tone: C.rose },
    { label: "90-100", min: 90, max: 100, tone: C.red },
  ].map((b) => ({
    ...b,
    count: scores.filter((v) => v >= b.min && v <= b.max).length,
  }));

  const maxCount = Math.max(...bins.map((b) => b.count), 1);
  const density = Array.from({ length: 26 }, (_, i) => {
    const x = i * 4;
    const y = scores.reduce((sum, s) => sum + Math.exp(-Math.pow(x - s, 2) / 260), 0);
    return { x, y };
  });
  const maxDensity = Math.max(...density.map((d) => d.y), 1);

  const mapX = (v) => 82 + (v / 100) * 780;
  const mapY = (v) => 332 - (v / maxDensity) * 195;

  const densityPath = density.map((d, i) => `${i === 0 ? "M" : "L"}${mapX(d.x)},${mapY(d.y)}`).join(" ");

  return (
    <svg viewBox="0 0 960 430" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id="futureHistBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#EEF7FF" />
          <stop offset="55%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFF1F2" />
        </linearGradient>
        <linearGradient id="densityFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(37,99,235,.24)" />
          <stop offset="100%" stopColor="rgba(37,99,235,0)" />
        </linearGradient>
        <filter id="futureShadow">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodOpacity=".17" />
        </filter>
      </defs>

      <rect x="22" y="22" width="916" height="370" rx="34" fill="url(#futureHistBg)" stroke="#CBD5E1" />
      <text x="56" y="62" fill="#0F172A" fontSize="24" fontWeight="1000">Future Risk Histogram</text>
      <text x="56" y="88" fill="#64748B" fontSize="12" fontWeight="850">Distribution réaliste : classes, densité, moyenne, seuils et criticité.</text>

      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={mapX(v)} x2={mapX(v)} y1="120" y2="340" stroke={v >= 70 ? "rgba(225,29,72,.22)" : "#E2E8F0"} strokeDasharray="5 8" />
          <text x={mapX(v)} y="365" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="850">{v}</text>
        </g>
      ))}

      <rect x={mapX(85)} y="116" width={mapX(100) - mapX(85)} height="224" fill="rgba(225,29,72,.08)" />
      <rect x={mapX(70)} y="116" width={mapX(85) - mapX(70)} height="224" fill="rgba(217,119,6,.08)" />

      {bins.map((b, i) => {
        const w = 92;
        const h = 30 + (b.count / maxCount) * 155;
        const x = 110 + i * 125;
        const y = 340 - h;
        return (
          <g key={b.label} filter="url(#futureShadow)">
            <rect x={x} y={y} width={w} height={h} rx="22" fill={b.tone} opacity=".91" />
            <rect x={x + 14} y={y + 15} width="22" height={Math.max(0, h - 30)} rx="11" fill="rgba(255,255,255,.26)" />
            <text x={x + w / 2} y={y - 12} textAnchor="middle" fill={b.tone} fontSize="23" fontWeight="1000">{b.count}</text>
            <text x={x + w / 2} y="370" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="950">{b.label}</text>
          </g>
        );
      })}

      <path d={`${densityPath} L${mapX(100)},340 L${mapX(0)},340 Z`} fill="url(#densityFill)" />
      <path d={densityPath} fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />

      <line x1={mapX(mean)} x2={mapX(mean)} y1="104" y2="350" stroke="#0F172A" strokeWidth="3" />
      <rect x={mapX(mean) - 48} y="102" width="96" height="24" rx="12" fill="#0F172A" />
      <text x={mapX(mean)} y="119" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="950">Mean {mean}</text>
    </svg>
  );
}

function NeuroBarChart({ defects, mode }) {
  const rows = [...defects].sort((a, b) => {
    const va = mode === "rpn" ? rpn(a) : mode === "proof" ? Number(a.proofRate || 0) : risk(a);
    const vb = mode === "rpn" ? rpn(b) : mode === "proof" ? Number(b.proofRate || 0) : risk(b);
    return vb - va;
  });

  const max = Math.max(...rows.map((d) => mode === "rpn" ? rpn(d) : mode === "proof" ? Number(d.proofRate || 0) : risk(d)), 1);

  return (
    <svg viewBox="0 0 960 470" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id="barGlass" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(37,99,235,.95)" />
          <stop offset="100%" stopColor="rgba(6,182,212,.85)" />
        </linearGradient>
      </defs>
      <rect x="22" y="22" width="916" height="400" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="56" y="62" fill="#0F172A" fontSize="24" fontWeight="1000">Neuro Bar Chart · tri dynamique</text>
      <text x="56" y="88" fill="#64748B" fontSize="12" fontWeight="850">Mode : {mode === "risk" ? "Risque QEI" : mode === "rpn" ? "RPN" : "Maturité preuve"}</text>

      {rows.map((d, i) => {
        const v = mode === "rpn" ? rpn(d) : mode === "proof" ? Number(d.proofRate || 0) : risk(d);
        const w = (v / max) * 650;
        const y = 118 + i * 43;
        const c = mode === "proof" ? (v >= 70 ? C.green : v >= 45 ? C.amber : C.red) : riskTone(v);
        return (
          <g key={d.id}>
            <text x="55" y={y + 20} fill="#111827" fontSize="11" fontWeight="950">{String(d.defect).slice(0, 24)}</text>
            <rect x="220" y={y} width="650" height="26" rx="13" fill="#E5E7EB" />
            <rect x="220" y={y} width={w} height="26" rx="13" fill={c} />
            <circle cx={220 + w} cy={y + 13} r="14" fill="#FFFFFF" stroke={c} strokeWidth="4" />
            <text x="888" y={y + 19} fill={c} fontSize="12" fontWeight="1000">{Math.round(v)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function RiskLinePlot({ defects }) {
  const baseRisk = Math.round(defects.reduce((s, d) => s + risk(d), 0) / Math.max(defects.length, 1));
  const critical = [...defects].sort((a, b) => risk(b) - risk(a))[0];
  const points = Array.from({ length: 9 }, (_, h) => ({
    h,
    risk: clamp(baseRisk + h * 3.2 + (h >= 6 ? 5 : 0)),
    fatigue: clamp(34 + h * 7.1),
    after: clamp(baseRisk - 18 + h * 1.4),
  }));

  const mapX = (h) => 82 + h * 96;
  const mapY = (v) => 340 - v * 2.35;
  const path = (key) => points.map((p, i) => `${i === 0 ? "M" : "L"}${mapX(p.h)},${mapY(p[key])}`).join(" ");

  return (
    <svg viewBox="0 0 960 430" style={{ width: "100%", display: "block" }}>
      <rect x="22" y="22" width="916" height="360" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="56" y="62" fill="#0F172A" fontSize="24" fontWeight="1000">Predictive Line Plot · fatigue drift</text>
      <text x="56" y="88" fill="#64748B" fontSize="12" fontWeight="850">Scénario actuel vs après prévention · défaut dominant : {critical?.defect}</text>

      <rect x="82" y={mapY(100)} width={768} height={mapY(85) - mapY(100)} fill="rgba(225,29,72,.08)" />
      <rect x="82" y={mapY(85)} width={768} height={mapY(70) - mapY(85)} fill="rgba(217,119,6,.08)" />

      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1="82" x2="850" y1={mapY(v)} y2={mapY(v)} stroke="#E2E8F0" strokeDasharray="5 8" />
          <text x="48" y={mapY(v) + 4} fill="#64748B" fontSize="10" fontWeight="850">{v}</text>
        </g>
      ))}

      <line x1="82" y1="340" x2="850" y2="340" stroke="#0F172A" strokeWidth="2" />
      <line x1="82" y1="105" x2="82" y2="340" stroke="#0F172A" strokeWidth="2" />

      <path d={path("risk")} fill="none" stroke={C.red} strokeWidth="5" strokeLinecap="round" />
      <path d={path("fatigue")} fill="none" stroke={C.amber} strokeWidth="5" strokeLinecap="round" />
      <path d={path("after")} fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round" strokeDasharray="10 8" />

      {points.map((p) => (
        <g key={p.h}>
          <text x={mapX(p.h)} y="366" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="950">H{p.h}</text>
          <circle cx={mapX(p.h)} cy={mapY(p.risk)} r="6" fill={C.red} stroke="#fff" strokeWidth="3" />
          <circle cx={mapX(p.h)} cy={mapY(p.fatigue)} r="6" fill={C.amber} stroke="#fff" strokeWidth="3" />
          <circle cx={mapX(p.h)} cy={mapY(p.after)} r="6" fill={C.green} stroke="#fff" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}

function ProofVault({ defects }) {
  const inputRef = useRef(null);
  const [proofs, setProofs] = useState([]);
  const [defectId, setDefectId] = useState(defects[0]?.id || "");
  const [note, setNote] = useState("");
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("qei-proof-vault-v1");
      if (saved) setProofs(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("qei-proof-vault-v1", JSON.stringify(proofs));
    } catch {}
  }, [proofs]);

  function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const defect = defects.find((d) => d.id === defectId) || defects[0] || {};
        setProofs((current) => [
          {
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}-${file.name}`,
            fileName: file.name,
            fileType: file.type || "file",
            dataUrl: reader.result,
            defectId,
            defectName: defect.defect || "Signal qualité",
            station: defect.station || "Poste",
            segment: defect.segment || "Segment",
            note,
            createdAt: new Date().toLocaleString("fr-FR"),
          },
          ...current,
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  function exportReport() {
    const cards = proofs.map((p) => `
      <section class="proof">
        <h2>${escapeHtml(p.defectName)} · ${escapeHtml(p.station)}</h2>
        <p><b>Segment:</b> ${escapeHtml(p.segment)} · <b>Date:</b> ${escapeHtml(p.createdAt)}</p>
        <p><b>Note:</b> ${escapeHtml(p.note || "—")}</p>
        ${String(p.fileType).startsWith("image/") ? `<img src="${p.dataUrl}" />` : `<p><b>Fichier joint:</b> ${escapeHtml(p.fileName)}</p>`}
      </section>
    `).join("");

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>QEI Proof Vault Report</title>
<style>
@page{size:A4;margin:10mm}
body{font-family:Segoe UI,Arial,sans-serif;color:#111827;background:white}
h1{font-size:34px}
.proof{page-break-inside:avoid;border:1px solid #CBD5E1;border-radius:16px;padding:14px;margin:14px 0}
img{max-width:100%;max-height:620px;border-radius:14px;border:1px solid #CBD5E1}
</style>
</head>
<body>
<h1>QEI Proof Vault Report</h1>
<p>Total preuves: <b>${proofs.length}</b></p>
${cards || "<p>Aucune preuve insérée.</p>"}
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;

    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function clearAll() {
    setProofs([]);
    try { localStorage.removeItem("qei-proof-vault-v1"); } catch {}
  }

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card tone={C.violet}>
        <Badge tone={C.violet}>Proof Vault · fonctionnel</Badge>
        <h2 style={h2}>Insérer preuves terrain</h2>
        <p style={p}>Sélectionne le défaut, ajoute une note, puis clique ou glisse-dépose les photos. Les preuves sont gardées localement dans le navigateur.</p>

        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 210px", gap: 12, alignItems: "end" }}>
          <label style={labelStyle}>
            Défaut lié
            <select value={defectId} onChange={(e) => setDefectId(e.target.value)} style={inputStyle}>
              {defects.map((d) => <option key={d.id} value={d.id}>{d.defect} · {d.station}</option>)}
            </select>
          </label>

          <label style={labelStyle}>
            Note terrain
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex: flexion tronc, poignet dévié, éclairage faible..." style={inputStyle} />
          </label>

          <button type="button" onClick={() => inputRef.current?.click()} style={primaryButton}>
            Choisir fichiers
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx"
          onChange={(e) => addFiles(e.target.files)}
          style={{ display: "none" }}
        />

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          style={{
            marginTop: 14,
            minHeight: 190,
            borderRadius: 26,
            border: `2px dashed ${dragging ? C.cyan : "rgba(15,23,42,.18)"}`,
            background: dragging
              ? "linear-gradient(135deg,rgba(6,182,212,.14),rgba(37,99,235,.10))"
              : "repeating-linear-gradient(45deg,#F8FAFC 0,#F8FAFC 14px,#EEF2F7 14px,#EEF2F7 28px)",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            color: C.muted,
            fontWeight: 950,
            textAlign: "center",
            padding: 18,
          }}
        >
          <div>
            <div style={{ color: C.navy, fontSize: 24, fontWeight: 1000 }}>Drag & drop preuves ici</div>
            <div style={{ marginTop: 8 }}>ou clique pour choisir photos / PDF / documents</div>
          </div>
        </div>
      </Card>

      <Card tone={C.green}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <div>
            <Badge tone={C.green}>Galerie preuves</Badge>
            <h2 style={h2}>Preuves insérées : {proofs.length}</h2>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={exportReport} style={primaryButton}>Rapport preuves</button>
            <button type="button" onClick={clearAll} style={{ ...primaryButton, background: C.red }}>Vider</button>
          </div>
        </div>

        {proofs.length === 0 ? (
          <div style={{
            minHeight: 150,
            borderRadius: 22,
            border: "2px dashed rgba(15,23,42,.14)",
            display: "grid",
            placeItems: "center",
            background: C.soft,
            color: C.muted,
            fontWeight: 900,
          }}>
            Aucune preuve. Utilise le bouton ou drag & drop.
          </div>
        ) : (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12 }}>
            {proofs.map((p) => (
              <article key={p.id} style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 24, padding: 12, background: "#fff" }}>
                {String(p.fileType).startsWith("image/") ? (
                  <img src={p.dataUrl} alt={p.fileName} style={{ width: "100%", height: 210, objectFit: "cover", borderRadius: 18, border: "1px solid rgba(15,23,42,.12)" }} />
                ) : (
                  <div style={{ height: 210, borderRadius: 18, background: C.soft, display: "grid", placeItems: "center", color: C.muted, fontWeight: 900 }}>
                    {p.fileName}
                  </div>
                )}
                <h3 style={{ margin: "12px 0 4px", color: C.ink }}>{p.defectName}</h3>
                <p style={{ margin: 0, color: C.muted, fontSize: 12 }}>{p.station} · {p.createdAt}</p>
                <p style={{ margin: "8px 0 0", color: C.text, fontSize: 13, lineHeight: 1.45 }}>{p.note || "Sans note"}</p>
                <button type="button" onClick={() => setProofs((rows) => rows.filter((x) => x.id !== p.id))} style={{ ...primaryButton, marginTop: 10, background: C.red }}>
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

function FutureSummary({ defects }) {
  const values = defects.map(risk);
  const mean = Math.round(values.reduce((s, v) => s + v, 0) / Math.max(values.length, 1));
  const max = Math.max(...values);
  const min = Math.min(...values);
  const spread = max - min;
  const top = [...defects].sort((a, b) => risk(b) - risk(a))[0];

  return (
    <section style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
        <Mini label="Moyenne" value={`${mean}/100`} tone={riskTone(mean)} />
        <Mini label="Max" value={`${max}/100`} tone={riskTone(max)} />
        <Mini label="Min" value={`${min}/100`} tone={riskTone(min)} />
        <Mini label="Dispersion" value={`${spread} pts`} tone={C.violet} />
        <Mini label="Top signal" value={top?.family || "—"} tone={riskTone(risk(top))} />
      </div>

      <Card tone={riskTone(max)}>
        <Badge tone={riskTone(max)}>Smart interpretation</Badge>
        <h2 style={h2}>Analyse intelligente</h2>
        <p style={p}>
          Le signal dominant est <b>{top?.defect}</b> au poste <b>{top?.station}</b>.
          Le score de <b style={{ color: riskTone(risk(top)) }}>{risk(top)}/100</b> indique une combinaison défavorable entre défaut qualité,
          contrainte TMS, coût, cycle et preuves insuffisantes.
        </p>
        <p style={p}>
          La dispersion de <b>{spread} points</b> signifie que le système ne doit pas appliquer une correction générale :
          il faut prioriser les zones à fort impact avec QRQC court, preuve photo/vidéo et validation J+30.
        </p>
      </Card>
    </section>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 28, letterSpacing: "-.05em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const labelStyle = { display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900 };
const inputStyle = { width: "100%", border: "1px solid rgba(15,23,42,.14)", borderRadius: 14, padding: "11px 12px", color: C.ink, background: "#fff", outline: "none" };
const primaryButton = { border: 0, borderRadius: 999, minHeight: 42, padding: "0 14px", background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`, color: "#fff", fontWeight: 950, cursor: "pointer" };

export default function FutureEvidenceAnalytics({ defects = [] }) {
  const [tab, setTab] = useState("histogram");
  const [mode, setMode] = useState("risk");

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <section
        style={{
          borderRadius: 36,
          padding: 24,
          background:
            "radial-gradient(circle at 12% 0%, rgba(6,182,212,.22), transparent 32%), radial-gradient(circle at 88% 4%, rgba(124,58,237,.17), transparent 34%), linear-gradient(135deg,#020617,#0F172A 58%,#111827)",
          color: "#EAF2FF",
          boxShadow: "0 30px 95px rgba(2,6,23,.38)",
        }}
      >
        <p style={{ margin: 0, color: "#67E8F9", fontSize: 11, fontWeight: 950, letterSpacing: ".16em", textTransform: "uppercase" }}>
          Future Evidence Analytics · Smart BI · Proof Vault
        </p>
        <h2 style={{ margin: "6px 0 0", fontSize: "clamp(38px,5vw,72px)", lineHeight: .9, letterSpacing: "-.08em" }}>
          Future Analytics & Proof Vault
        </h2>
        <p style={{ maxWidth: 1150, margin: "12px 0 0", color: "#BED3EA", lineHeight: 1.7, fontWeight: 700 }}>
          Histogramme réaliste, courbe de densité, line plot prédictif, bar chart intelligent et preuves fonctionnelles avec drag & drop, stockage local et rapport photo.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {[
            ["histogram", "Histogramme futuriste"],
            ["bars", "Bar chart intelligent"],
            ["line", "Line plot prédictif"],
            ["summary", "Analyse smart"],
            ["proofs", "Preuves fonctionnelles"],
          ].map(([id, name]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              style={{
                border: tab === id ? "1px solid transparent" : "1px solid rgba(255,255,255,.18)",
                background: tab === id ? "linear-gradient(135deg,#06B6D4,#2563EB)" : "rgba(255,255,255,.10)",
                color: "#fff",
                borderRadius: 999,
                minHeight: 42,
                padding: "0 14px",
                fontWeight: 950,
                cursor: "pointer",
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      {tab === "histogram" && (
        <Card tone={C.cyan}>
          <FutureHistogram defects={defects} />
        </Card>
      )}

      {tab === "bars" && (
        <section style={{ display: "grid", gap: 12 }}>
          <Card tone={C.violet}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                ["risk", "Risque"],
                ["rpn", "RPN"],
                ["proof", "Preuves"],
              ].map(([id, name]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  style={{
                    ...primaryButton,
                    background: mode === id ? `linear-gradient(135deg,${C.cyan},${C.blue})` : C.navy,
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </Card>
          <Card tone={C.blue}>
            <NeuroBarChart defects={defects} mode={mode} />
          </Card>
        </section>
      )}

      {tab === "line" && (
        <Card tone={C.red}>
          <RiskLinePlot defects={defects} />
        </Card>
      )}

      {tab === "summary" && <FutureSummary defects={defects} />}

      {tab === "proofs" && <ProofVault defects={defects} />}
    </section>
  );
}