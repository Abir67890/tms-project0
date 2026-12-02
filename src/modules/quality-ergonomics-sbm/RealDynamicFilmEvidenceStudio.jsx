"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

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

const PROOF_TYPES = [
  {
    id: "photo-defaut",
    title: "Photo défaut",
    purpose: "Montrer la non-conformité produit visible.",
    icon: "📷",
  },
  {
    id: "capture-posture",
    title: "Capture posture",
    purpose: "Montrer la posture réelle, flexion, torsion, épaules, poignet.",
    icon: "🧍",
  },
  {
    id: "mesure-dimension",
    title: "Mesure dimension",
    purpose: "Relier l’écart dimensionnel à la preuve mesurable.",
    icon: "📏",
  },
  {
    id: "video-geste",
    title: "Vidéo geste réel",
    purpose: "Documenter la séquence de travail et la répétition.",
    icon: "🎥",
  },
  {
    id: "checklist-qrqc",
    title: "Checklist QRQC",
    purpose: "Vérifier le traitement rapide terrain.",
    icon: "☑",
  },
  {
    id: "avant-apres",
    title: "Avant / après",
    purpose: "Comparer la situation avant correction et après CAPA.",
    icon: "↔",
  },
  {
    id: "feedback-operateur",
    title: "Feedback opérateur",
    purpose: "Ajouter ressenti, fatigue, douleur, difficulté réelle.",
    icon: "💬",
  },
  {
    id: "validation-j30",
    title: "Validation J+30",
    purpose: "Contrôler l’efficacité durable de l’action.",
    icon: "✅",
  },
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

function RealFilmHistogram({ defects, selectedId, setSelectedId, timeHour, scenario }) {
  const rows = useMemo(() => {
    return defects.map((d) => {
      const raw = risk(d);
      const drift = timeHour * 2.5;
      const prevention = scenario === "after" ? Number(d.gain || 20) : 0;
      const score = clamp(Math.round(raw + drift - prevention));
      return { ...d, score };
    }).sort((a, b) => b.score - a.score);
  }, [defects, timeHour, scenario]);

  const max = Math.max(...rows.map((d) => d.score), 100);
  const selected = rows.find((d) => d.id === selectedId) || rows[0];

  return (
    <svg viewBox="0 0 1280 560" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id="filmHistBgReal" x1="0" x2="1">
          <stop offset="0%" stopColor="#08111F" />
          <stop offset="50%" stopColor="#10233F" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <filter id="histGlowReal">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#22D3EE" floodOpacity=".35" />
        </filter>
        <filter id="barShadowReal">
          <feDropShadow dx="0" dy="18" stdDeviation="14" floodOpacity=".28" />
        </filter>
      </defs>

      <rect width="1280" height="560" rx="34" fill="url(#filmHistBgReal)" />
      <rect x="0" y="0" width="1280" height="52" fill="#020617" opacity=".88" />
      <rect x="0" y="508" width="1280" height="52" fill="#020617" opacity=".88" />

      <text x="54" y="92" fill="#EAF2FF" fontSize="32" fontWeight="1000">Film Histogram · dynamique réel</text>
      <text x="54" y="122" fill="#94A3B8" fontSize="14" fontWeight="800">
        Click sur une barre : la body map, le dossier preuves et la narration changent automatiquement.
      </text>

      <rect x="60" y="155" width="850" height="270" rx="26" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.14)" />

      {[0, 25, 50, 75, 100].map((v) => {
        const x = 100 + (v / 100) * 760;
        return (
          <g key={v}>
            <line x1={x} y1="185" x2={x} y2="395" stroke={v >= 70 ? "rgba(248,113,113,.24)" : "rgba(226,232,240,.14)"} strokeDasharray="6 10" />
            <text x={x} y="420" fill="#94A3B8" fontSize="11" fontWeight="850" textAnchor="middle">{v}</text>
          </g>
        );
      })}

      <rect x={100 + 0.70 * 760} y="185" width={0.15 * 760} height="210" fill="rgba(245,158,11,.08)" />
      <rect x={100 + 0.85 * 760} y="185" width={0.15 * 760} height="210" fill="rgba(225,29,72,.12)" />

      {rows.map((d, i) => {
        const y = 188 + i * 34;
        const w = (d.score / max) * 760;
        const active = d.id === selectedId;
        const c = tone(d.score);

        return (
          <g key={d.id} onClick={() => setSelectedId(d.id)} style={{ cursor: "pointer" }} filter={active ? "url(#histGlowReal)" : "url(#barShadowReal)"}>
            <text x="86" y={y + 19} fill="#EAF2FF" fontSize="12" fontWeight="950" textAnchor="end">
              {String(d.family || d.defect).slice(0, 14)}
            </text>
            <rect x="100" y={y} width="760" height="24" rx="12" fill="rgba(255,255,255,.10)" />
            <rect x="100" y={y} width={w} height="24" rx="12" fill={c} opacity={active ? "1" : ".84"} />
            <circle cx={100 + w} cy={y + 12} r={active ? 16 : 10} fill="#FFFFFF" stroke={c} strokeWidth="4" />
            <text x="884" y={y + 18} fill={c} fontSize="13" fontWeight="1000">{d.score}/100</text>
          </g>
        );
      })}

      <g transform="translate(950 155)">
        <rect x="0" y="0" width="280" height="270" rx="30" fill="rgba(2,6,23,.60)" stroke="rgba(255,255,255,.16)" />
        <text x="24" y="42" fill="#67E8F9" fontSize="12" fontWeight="950" letterSpacing="2">SELECTED SCENE</text>
        <text x="24" y="92" fill={tone(selected?.score || 0)} fontSize="44" fontWeight="1000">{selected?.score || 0}/100</text>
        <text x="24" y="124" fill="#EAF2FF" fontSize="20" fontWeight="950">{label(selected?.score || 0)}</text>
        <text x="24" y="162" fill="#94A3B8" fontSize="13" fontWeight="800">{selected?.defect}</text>
        <text x="24" y="186" fill="#94A3B8" fontSize="13" fontWeight="800">{selected?.station}</text>
        <text x="24" y="210" fill="#94A3B8" fontSize="13" fontWeight="800">{selected?.segment}</text>
        <rect x="24" y="235" width="210" height="12" rx="6" fill="rgba(255,255,255,.16)" />
        <rect x="24" y="235" width={Math.min(210, (selected?.score || 0) * 2.1)} height="12" rx="6" fill={tone(selected?.score || 0)} />
      </g>
    </svg>
  );
}

function DynamicBodyMap({ active, timeHour, scenario }) {
  const baseRisk = risk(active);
  const drift = timeHour * 2.5;
  const prevention = scenario === "after" ? Number(active.gain || 20) : 0;
  const score = clamp(Math.round(baseRisk + drift - prevention));

  const body = active.body || [];
  const segmentScore = (segment, base) => body.includes(segment) ? score : Math.max(22, base);

  const values = {
    neck: segmentScore("neck", 34),
    shoulder: segmentScore("shoulder", 38),
    trunk: segmentScore("trunk", 42),
    wrist: segmentScore("wrist", 30),
    hand: segmentScore("hand", 28),
    knee: segmentScore("knee", 24),
    fatigue: body.includes("fatigue") ? score : 35,
  };

  return (
    <svg viewBox="0 0 1180 640" style={{ width: "100%", display: "block" }}>
      <defs>
        <radialGradient id="bodySkinReal" cx="50%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </radialGradient>
        <filter id="bodyGlowReal">
          <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor={tone(score)} floodOpacity=".42" />
        </filter>
        <filter id="bodyShadowReal">
          <feDropShadow dx="0" dy="20" stdDeviation="18" floodOpacity=".20" />
        </filter>
      </defs>

      <rect x="22" y="22" width="1136" height="570" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="56" y="70" fill="#0F172A" fontSize="28" fontWeight="1000">Body Map dynamique · lecture segmentaire</text>
      <text x="56" y="100" fill="#64748B" fontSize="13" fontWeight="850">La carte change selon le défaut sélectionné, le temps H+ et le scénario prévention.</text>

      <g transform="translate(130 120)" filter="url(#bodyShadowReal)">
        <ellipse cx="245" cy="430" rx="190" ry="34" fill="rgba(15,23,42,.10)" />
        <circle cx="245" cy="52" r="42" fill="url(#bodySkinReal)" stroke="#0F172A" strokeWidth="3" />
        <path d="M212 105 C170 165 172 280 204 365 H286 C324 280 320 165 278 105 Z" fill="#DBEAFE" stroke="#0F172A" strokeWidth="3" />
        <path d="M207 132 C125 175 96 255 72 360" stroke="url(#bodySkinReal)" strokeWidth="28" strokeLinecap="round" />
        <path d="M282 132 C365 175 398 255 424 360" stroke="url(#bodySkinReal)" strokeWidth="28" strokeLinecap="round" />
        <circle cx="68" cy="365" r="23" fill="url(#bodySkinReal)" stroke="#0F172A" strokeWidth="2" />
        <circle cx="428" cy="365" r="23" fill="url(#bodySkinReal)" stroke="#0F172A" strokeWidth="2" />
        <path d="M218 362 C200 410 190 462 182 515" stroke="url(#bodySkinReal)" strokeWidth="28" strokeLinecap="round" />
        <path d="M273 362 C295 410 306 462 318 515" stroke="url(#bodySkinReal)" strokeWidth="28" strokeLinecap="round" />

        <ellipse cx="245" cy="103" rx="52" ry="24" fill={tone(values.neck)} opacity=".48" filter="url(#bodyGlowReal)" />
        <ellipse cx="190" cy="143" rx="70" ry="42" fill={tone(values.shoulder)} opacity=".42" />
        <ellipse cx="302" cy="143" rx="70" ry="42" fill={tone(values.shoulder)} opacity=".42" />
        <ellipse cx="245" cy="245" rx="91" ry="105" fill={tone(values.trunk)} opacity=".38" />
        <ellipse cx="68" cy="365" rx="38" ry="29" fill={tone(Math.max(values.wrist, values.hand))} opacity=".52" />
        <ellipse cx="428" cy="365" rx="38" ry="29" fill={tone(Math.max(values.wrist, values.hand))} opacity=".52" />
        <ellipse cx="182" cy="496" rx="34" ry="26" fill={tone(values.knee)} opacity=".42" />
        <ellipse cx="318" cy="496" rx="34" ry="26" fill={tone(values.knee)} opacity=".42" />
      </g>

      <g transform="translate(650 145)">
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

function EvidenceDossier({ defects, active }) {
  const inputRefs = useRef({});
  const [proofs, setProofs] = useState({});
  const [notes, setNotes] = useState({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("qei-real-evidence-dossier-v2");
      if (saved) setProofs(JSON.parse(saved));
      const savedNotes = localStorage.getItem("qei-real-evidence-notes-v2");
      if (savedNotes) setNotes(JSON.parse(savedNotes));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("qei-real-evidence-dossier-v2", JSON.stringify(proofs));
    } catch {}
  }, [proofs]);

  useEffect(() => {
    try {
      localStorage.setItem("qei-real-evidence-notes-v2", JSON.stringify(notes));
    } catch {}
  }, [notes]);

  function addFiles(typeId, files) {
    const fileArray = Array.from(files || []);
    if (!fileArray.length) return;

    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const item = {
          id: `${Date.now()}-${Math.random().toString(16).slice(2)}-${file.name}`,
          typeId,
          fileName: file.name,
          fileType: file.type || "file",
          dataUrl: reader.result,
          defectId: active.id,
          defectName: active.defect,
          station: active.station,
          gesture: active.operation || active.cause,
          action: active.action,
          control: "Contrôle efficacité J+7 / J+30",
          createdAt: new Date().toLocaleString("fr-FR"),
        };

        setProofs((old) => ({
          ...old,
          [typeId]: [item, ...(old[typeId] || [])],
        }));
      };
      reader.readAsDataURL(file);
    });
  }

  function removeProof(typeId, id) {
    setProofs((old) => ({
      ...old,
      [typeId]: (old[typeId] || []).filter((p) => p.id !== id),
    }));
  }

  function exportEvidenceReport() {
    const sections = PROOF_TYPES.map((type) => {
      const rows = proofs[type.id] || [];
      const cards = rows.map((p) => `
        <article class="proof">
          <h3>${escapeHtml(type.title)} · ${escapeHtml(p.defectName)}</h3>
          <p><b>Poste:</b> ${escapeHtml(p.station)}</p>
          <p><b>Geste réel:</b> ${escapeHtml(p.gesture)}</p>
          <p><b>Action:</b> ${escapeHtml(p.action)}</p>
          <p><b>Contrôle:</b> ${escapeHtml(p.control)}</p>
          <p><b>Date:</b> ${escapeHtml(p.createdAt)}</p>
          ${String(p.fileType).startsWith("image/") ? `<img src="${p.dataUrl}" />` : `<p>Fichier joint: ${escapeHtml(p.fileName)}</p>`}
        </article>
      `).join("");

      return `
        <section>
          <h2>${escapeHtml(type.title)}</h2>
          <p>${escapeHtml(type.purpose)}</p>
          ${cards || "<p>Aucune preuve insérée.</p>"}
        </section>
      `;
    }).join("");

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Dossier preuves terrain QEI</title>
<style>
@page{size:A4;margin:10mm}
body{font-family:Segoe UI,Arial,sans-serif;color:#111827}
h1{font-size:34px}
h2{border-bottom:4px solid #2563EB;padding-bottom:8px}
.proof{page-break-inside:avoid;border:1px solid #CBD5E1;border-radius:16px;padding:12px;margin:12px 0}
img{max-width:100%;max-height:620px;border-radius:14px;border:1px solid #CBD5E1}
.hero{background:#0F172A;color:white;border-radius:20px;padding:16px}
</style>
</head>
<body>
<div class="hero">
<h1>Dossier preuves terrain · QEI</h1>
<p>Chaque preuve relie défaut, poste, geste réel, action et contrôle d’efficacité.</p>
</div>
${sections}
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;

    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  const total = Object.values(proofs).reduce((s, arr) => s + (arr?.length || 0), 0);

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <Card color={C.violet}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <div>
            <Badge color={C.violet}>Dossier preuves terrain</Badge>
            <h2 style={h2}>Chaque preuve doit relier défaut, poste, geste réel, action et contrôle d’efficacité.</h2>
            <p style={p}>
              Défaut actif : <b>{active.defect}</b> · Poste : <b>{active.station}</b> · Action : <b>{active.action}</b>
            </p>
          </div>
          <button type="button" onClick={exportEvidenceReport} style={primaryButton}>
            Exporter dossier preuves
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, marginTop: 12 }}>
          <Mini label="Preuves totales" value={total} color={C.violet} />
          <Mini label="Défaut lié" value={active.family || active.defect} color={tone(risk(active))} />
          <Mini label="Risque actif" value={`${risk(active)}/100`} color={tone(risk(active))} />
          <Mini label="Contrôle" value="J+7/J+30" color={C.green} />
        </div>
      </Card>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14 }}>
        {PROOF_TYPES.map((type) => {
          const rows = proofs[type.id] || [];

          return (
            <Card key={type.id} color={rows.length ? C.green : C.amber}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start" }}>
                <div>
                  <Badge color={rows.length ? C.green : C.amber}>{rows.length ? "Preuve disponible" : "À compléter"}</Badge>
                  <h3 style={{ margin: "10px 0 4px", fontSize: 22, color: C.ink }}>
                    <span style={{ marginRight: 8 }}>{type.icon}</span>{type.title}
                  </h3>
                  <p style={p}>{type.purpose}</p>
                </div>
                <button type="button" onClick={() => inputRefs.current[type.id]?.click()} style={primaryButton}>
                  Insérer preuve
                </button>
              </div>

              <input
                ref={(el) => { inputRefs.current[type.id] = el; }}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.xlsx,.csv,.mp4,.mov"
                onChange={(e) => {
                  addFiles(type.id, e.target.files);
                  e.target.value = "";
                }}
                style={{ display: "none" }}
              />

              <label style={labelStyle}>
                Note contrôle efficacité
                <input
                  value={notes[type.id] || ""}
                  onChange={(e) => setNotes((old) => ({ ...old, [type.id]: e.target.value }))}
                  placeholder="Ex: contrôle J+7 validé, posture réduite, retouche diminuée..."
                  style={inputStyle}
                />
              </label>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(type.id, e.dataTransfer.files);
                }}
                onClick={() => inputRefs.current[type.id]?.click()}
                style={{
                  marginTop: 12,
                  minHeight: 110,
                  borderRadius: 20,
                  border: "2px dashed rgba(15,23,42,.16)",
                  background: "repeating-linear-gradient(45deg,#F8FAFC 0,#F8FAFC 12px,#EEF2F7 12px,#EEF2F7 24px)",
                  display: "grid",
                  placeItems: "center",
                  color: C.muted,
                  fontWeight: 900,
                  cursor: "pointer",
                  textAlign: "center",
                  padding: 12,
                }}
              >
                Drag & drop ou clique pour insérer : {type.title}
              </div>

              {rows.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10, marginTop: 12 }}>
                  {rows.map((p) => (
                    <article key={p.id} style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 18, padding: 10, background: "#fff" }}>
                      {String(p.fileType).startsWith("image/") ? (
                        <img src={p.dataUrl} alt={p.fileName} style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: 14, border: "1px solid rgba(15,23,42,.12)" }} />
                      ) : (
                        <div style={{ height: 130, display: "grid", placeItems: "center", background: C.soft, borderRadius: 14, color: C.muted, fontWeight: 900 }}>
                          {p.fileName}
                        </div>
                      )}
                      <strong style={{ display: "block", marginTop: 8, fontSize: 13 }}>{p.defectName}</strong>
                      <p style={{ margin: "4px 0 0", color: C.muted, fontSize: 11 }}>{p.station} · {p.createdAt}</p>
                      <button type="button" onClick={() => removeProof(type.id, p.id)} style={dangerButton}>
                        Supprimer
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </section>
    </section>
  );
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 26, letterSpacing: "-.045em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const labelStyle = { display: "grid", gap: 6, color: C.muted, fontSize: 12, fontWeight: 900, marginTop: 10 };
const inputStyle = { width: "100%", border: "1px solid rgba(15,23,42,.14)", borderRadius: 14, padding: "10px 12px", color: C.ink, background: "#fff", outline: "none" };
const primaryButton = { border: 0, borderRadius: 999, minHeight: 42, padding: "0 14px", background: `linear-gradient(135deg, ${C.navy}, ${C.blue})`, color: "#fff", fontWeight: 950, cursor: "pointer" };
const dangerButton = { marginTop: 8, border: 0, borderRadius: 999, padding: "7px 10px", background: C.red, color: "#fff", fontWeight: 900, cursor: "pointer" };

export default function RealDynamicFilmEvidenceStudio({ defects = [] }) {
  const [selectedId, setSelectedId] = useState(defects[0]?.id || "");
  const [timeHour, setTimeHour] = useState(3);
  const [scenario, setScenario] = useState("current");
  const [view, setView] = useState("film");

  const active = defects.find((d) => d.id === selectedId) || defects[0] || {};

  const activeScore = clamp(Math.round(risk(active) + timeHour * 2.5 - (scenario === "after" ? Number(active.gain || 20) : 0)));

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
        <Badge color={C.cyan}>Real Dynamic Evidence Intelligence</Badge>
        <h1 style={{ margin: "8px 0 0", fontSize: "clamp(40px,6vw,82px)", lineHeight: .88, letterSpacing: "-.085em" }}>
          Film Histogram · Body Map · Preuves
        </h1>
        <p style={{ maxWidth: 1150, margin: "14px 0 0", color: "#BED3EA", lineHeight: 1.7, fontWeight: 700 }}>
          Histogramme dynamique cliquable, body map réaliste actualisée, scénario actuel/après prévention, temps H+ et dossier preuves terrain réellement fonctionnel.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          {[
            ["film", "Film Histogram"],
            ["body", "Body Map dynamique"],
            ["proofs", "Dossier preuves terrain"],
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

      <Card color={tone(activeScore)}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
          <Mini label="Défaut actif" value={active.family || active.defect || "—"} color={tone(activeScore)} />
          <Mini label="Risque dynamique" value={`${activeScore}/100`} color={tone(activeScore)} />
          <Mini label="Temps" value={`H+${timeHour}`} color={C.violet} />
          <Mini label="Scénario" value={scenario === "after" ? "Après prévention" : "Actuel"} color={scenario === "after" ? C.green : C.amber} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
          <label style={labelStyle}>
            Temps / fatigue drift : H+{timeHour}
            <input type="range" min="0" max="8" value={timeHour} onChange={(e) => setTimeHour(Number(e.target.value))} />
          </label>

          <div style={{ display: "flex", gap: 8, alignItems: "end", flexWrap: "wrap" }}>
            <button type="button" onClick={() => setScenario("current")} style={{ ...primaryButton, background: scenario === "current" ? C.amber : C.navy }}>
              Actuel
            </button>
            <button type="button" onClick={() => setScenario("after")} style={{ ...primaryButton, background: scenario === "after" ? C.green : C.navy }}>
              Après prévention
            </button>
          </div>
        </div>
      </Card>

      {view === "film" && (
        <Card color={tone(activeScore)} dark>
          <RealFilmHistogram
            defects={defects}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            timeHour={timeHour}
            scenario={scenario}
          />
        </Card>
      )}

      {view === "body" && (
        <Card color={tone(activeScore)}>
          <DynamicBodyMap active={active} timeHour={timeHour} scenario={scenario} />
        </Card>
      )}

      {view === "proofs" && (
        <EvidenceDossier defects={defects} active={active} />
      )}
    </section>
  );
}