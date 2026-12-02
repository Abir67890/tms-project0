"use client";

import React, { useMemo, useRef, useState } from "react";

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
  night: "#020617",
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

function Card({ children, color = C.blue, dark = false, style }) {
  return (
    <section style={{
      border: dark ? "1px solid rgba(255,255,255,.14)" : "1px solid rgba(15,23,42,.12)",
      borderTop: `5px solid ${color}`,
      borderRadius: 30,
      padding: 18,
      background: dark
        ? "linear-gradient(180deg,rgba(15,23,42,.86),rgba(2,6,23,.90))"
        : "linear-gradient(180deg,#FFFFFF,#F8FAFC)",
      color: dark ? "#EAF2FF" : C.ink,
      boxShadow: dark ? "0 28px 90px rgba(0,0,0,.34)" : "0 20px 60px rgba(15,23,42,.10)",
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
      letterSpacing: ".09em",
      textTransform: "uppercase",
    }}>
      {children}
    </span>
  );
}

function Mini({ label, value, color = C.blue }) {
  return (
    <div style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 18, padding: 12, background: "#fff" }}>
      <div style={{ color: C.muted, fontSize: 10, fontWeight: 950, textTransform: "uppercase", letterSpacing: ".1em" }}>{label}</div>
      <strong style={{ display: "block", marginTop: 6, color, fontSize: 26 }}>{value}</strong>
    </div>
  );
}

function CinematicScene({ defect, uploaded }) {
  const v = risk(defect);

  return (
    <svg viewBox="0 0 1280 620" style={{ width: "100%", display: "block", borderRadius: 28 }}>
      <defs>
        <linearGradient id="cinemaBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#08111F" />
          <stop offset="55%" stopColor="#10233F" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
        <radialGradient id="lightCone" cx="42%" cy="8%" r="75%">
          <stop offset="0%" stopColor="rgba(255,255,255,.26)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <filter id="filmShadow">
          <feDropShadow dx="0" dy="20" stdDeviation="18" floodOpacity=".38" />
        </filter>
        <filter id="glow">
          <feDropShadow dx="0" dy="0" stdDeviation="7" floodColor={tone(v)} floodOpacity=".55" />
        </filter>
      </defs>

      <rect width="1280" height="620" fill="url(#cinemaBg)" />
      <rect width="1280" height="620" fill="url(#lightCone)" />

      {/* Film black bars */}
      <rect x="0" y="0" width="1280" height="62" fill="#020617" opacity=".88" />
      <rect x="0" y="558" width="1280" height="62" fill="#020617" opacity=".88" />

      {/* Factory floor */}
      <path d="M0 520 C250 430 520 410 1280 490 L1280 620 L0 620 Z" fill="#1F2937" opacity=".88" />
      <path d="M70 510 H1220" stroke="rgba(226,232,240,.20)" strokeWidth="3" strokeDasharray="16 22" />

      {/* Worktable */}
      <g filter="url(#filmShadow)">
        <rect x="355" y="360" width="585" height="42" rx="10" fill="#CBD5E1" />
        <rect x="385" y="402" width="24" height="120" rx="8" fill="#64748B" />
        <rect x="878" y="402" width="24" height="120" rx="8" fill="#64748B" />
        <path d="M380 345 C520 320 710 330 920 346 L920 365 L380 365 Z" fill="#F8FAFC" opacity=".92" />
        <path d="M400 350 C550 340 710 345 900 355" stroke="#94A3B8" strokeWidth="3" opacity=".55" />
      </g>

      {/* Operator body */}
      <g transform="translate(585 190)" filter="url(#filmShadow)">
        <circle cx="0" cy="0" r="34" fill="#E5E7EB" stroke="#0F172A" strokeWidth="3" />
        <path d="M-20 37 C-55 88 -50 160 -18 228 H42 C70 154 63 90 22 37 Z" fill="#60A5FA" stroke="#0F172A" strokeWidth="3" />
        <path d="M-24 60 C-105 88 -125 145 -160 225" stroke="#E5E7EB" strokeWidth="24" strokeLinecap="round" />
        <path d="M26 60 C118 90 150 150 196 222" stroke="#E5E7EB" strokeWidth="24" strokeLinecap="round" />
        <circle cx="-166" cy="230" r="17" fill="#E5E7EB" stroke="#0F172A" strokeWidth="2" />
        <circle cx="202" cy="228" r="17" fill="#E5E7EB" stroke="#0F172A" strokeWidth="2" />
        <path d="M-5 36 C12 82 20 118 18 160" stroke={tone(v)} strokeWidth="10" strokeLinecap="round" opacity=".75" filter="url(#glow)" />
      </g>

      {/* Risk overlays */}
      <g filter="url(#glow)">
        <circle cx="585" cy="190" r="52" fill={tone(v)} opacity=".18" />
        <circle cx="585" cy="190" r="72" fill="none" stroke={tone(v)} strokeWidth="4" strokeDasharray="10 10" />
        <circle cx="545" cy="280" r="46" fill={tone(v)} opacity=".20" />
        <circle cx="780" cy="418" r="44" fill={tone(v)} opacity=".18" />
      </g>

      {/* Uploaded proof frame */}
      <g transform="translate(60 118)">
        <rect x="0" y="0" width="310" height="230" rx="24" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.22)" />
        {uploaded ? (
          <image href={uploaded.dataUrl} x="14" y="14" width="282" height="156" preserveAspectRatio="xMidYMid slice" clipPath="inset(0 round 18px)" />
        ) : (
          <rect x="14" y="14" width="282" height="156" rx="18" fill="rgba(15,23,42,.82)" />
        )}
        <text x="20" y="196" fill="#EAF2FF" fontSize="15" fontWeight="900">Preuve terrain</text>
        <text x="20" y="216" fill="#94A3B8" fontSize="11" fontWeight="700">{uploaded ? uploaded.name : "Insère une image pour voir le frame réel"}</text>
      </g>

      {/* HUD */}
      <g transform="translate(930 116)">
        <rect x="0" y="0" width="288" height="248" rx="28" fill="rgba(2,6,23,.70)" stroke="rgba(255,255,255,.20)" />
        <text x="22" y="38" fill="#67E8F9" fontSize="12" fontWeight="950" letterSpacing="2">ANALYSE LIVE</text>
        <text x="22" y="82" fill={tone(v)} fontSize="42" fontWeight="1000">{v}/100</text>
        <text x="22" y="112" fill="#EAF2FF" fontSize="18" fontWeight="900">{label(v)}</text>
        <text x="22" y="150" fill="#94A3B8" fontSize="13" fontWeight="700">Défaut: {String(defect.defect).slice(0, 24)}</text>
        <text x="22" y="174" fill="#94A3B8" fontSize="13" fontWeight="700">Poste: {String(defect.station).slice(0, 24)}</text>
        <text x="22" y="198" fill="#94A3B8" fontSize="13" fontWeight="700">Segment: {String(defect.segment).slice(0, 24)}</text>
        <rect x="22" y="218" width="220" height="10" rx="5" fill="rgba(255,255,255,.14)" />
        <rect x="22" y="218" width={Math.min(220, v * 2.2)} height="10" rx="5" fill={tone(v)} />
      </g>

      {/* Caption */}
      <text x="70" y="585" fill="#EAF2FF" fontSize="20" fontWeight="900">
        {defect.defect} · {defect.station} · {defect.action}
      </text>
    </svg>
  );
}

function FilmStrip({ defects, activeId, setActiveId }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(6,minmax(150px,1fr))",
      gap: 10,
      padding: 10,
      borderRadius: 24,
      background: "#020617",
      border: "1px solid rgba(255,255,255,.12)",
      overflowX: "auto",
    }}>
      {defects.map((d, i) => {
        const v = risk(d);
        const active = d.id === activeId;
        return (
          <button key={d.id} type="button" onClick={() => setActiveId(d.id)} style={{
            border: active ? `2px solid ${tone(v)}` : "1px solid rgba(255,255,255,.14)",
            borderRadius: 18,
            background: "linear-gradient(180deg,#111827,#020617)",
            color: "#fff",
            minHeight: 126,
            padding: 10,
            textAlign: "left",
            cursor: "pointer",
            boxShadow: active ? `0 0 0 4px ${tone(v)}22` : "none",
          }}>
            <div style={{ height: 44, borderRadius: 12, background: `${tone(v)}33`, border: `1px solid ${tone(v)}66`, marginBottom: 8 }} />
            <strong>Scene {String(i + 1).padStart(2, "0")}</strong>
            <span style={{ display: "block", marginTop: 4, color: "#94A3B8", fontSize: 11 }}>{d.defect}</span>
            <span style={{ display: "block", marginTop: 5, color: tone(v), fontWeight: 900 }}>{v}/100</span>
          </button>
        );
      })}
    </div>
  );
}

function RealisticDiagram({ active }) {
  const v = risk(active);

  return (
    <svg viewBox="0 0 1180 460" style={{ width: "100%", display: "block" }}>
      <defs>
        <marker id="arrowCinema" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
          <path d="M0 0 L9 4.5 L0 9 Z" fill="#0F172A" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1132" height="390" rx="34" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="58" y="70" fill="#0F172A" fontSize="26" fontWeight="1000">Schéma réaliste · de la scène terrain à la décision</text>
      <text x="58" y="98" fill="#64748B" fontSize="13" fontWeight="800">Chaque image doit devenir une preuve : défaut → geste réel → segment TMS → cause → CAPA.</text>

      {[
        ["Image terrain", active.defect, C.red],
        ["Geste observé", active.operation || active.station, C.blue],
        ["Zone TMS", active.segment, C.amber],
        ["Cause racine", active.root || active.cause, C.violet],
        ["Action CAPA", active.action, C.green],
      ].map(([title, txt, color], i) => {
        const x = 58 + i * 218;
        return (
          <g key={title}>
            <rect x={x} y="150" width="168" height="122" rx="26" fill={`${color}18`} stroke={color} strokeWidth="2" />
            <text x={x + 84} y="188" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="1000">{title}</text>
            <text x={x + 84} y="218" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="850">{String(txt).slice(0, 34)}</text>
            {i < 4 && <path d={`M${x + 168} 211 H${x + 218}`} stroke="#0F172A" strokeWidth="3" markerEnd="url(#arrowCinema)" />}
          </g>
        );
      })}

      <rect x="58" y="320" width="1010" height="42" rx="21" fill="#F8FAFC" stroke="#CBD5E1" />
      <rect x="58" y="320" width={Math.min(1010, v * 10.1)} height="42" rx="21" fill={tone(v)} opacity=".85" />
      <text x="74" y="347" fill="#FFFFFF" fontSize="16" fontWeight="1000">Score scène : {v}/100 · {label(v)}</text>
    </svg>
  );
}

function ImageUploader({ images, setImages }) {
  const inputRef = useRef(null);

  function handleFiles(files) {
    Array.from(files || []).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setImages((old) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            dataUrl: reader.result,
            createdAt: new Date().toLocaleString("fr-FR"),
          },
          ...old,
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  return (
    <Card color={C.violet}>
      <Badge color={C.violet}>Images / Frames réelles</Badge>
      <h2 style={h2}>Insérer images terrain pour rendre le film réel</h2>
      <p style={p}>Ajoute des photos du poste, défaut, posture, outil ou geste. La première image est intégrée directement dans la scène cinéma.</p>

      <input ref={inputRef} type="file" multiple accept="image/*" onChange={(e) => handleFiles(e.target.files)} style={{ display: "none" }} />

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        style={{
          minHeight: 170,
          borderRadius: 26,
          border: "2px dashed rgba(15,23,42,.18)",
          background: "repeating-linear-gradient(45deg,#F8FAFC 0,#F8FAFC 14px,#EEF2F7 14px,#EEF2F7 28px)",
          display: "grid",
          placeItems: "center",
          color: C.muted,
          fontWeight: 950,
          cursor: "pointer",
          textAlign: "center",
        }}
      >
        Clique ou drag & drop tes images terrain ici
      </div>

      {images.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, marginTop: 12 }}>
          {images.map((img) => (
            <article key={img.id} style={{ border: "1px solid rgba(15,23,42,.12)", borderRadius: 18, padding: 8, background: "#fff" }}>
              <img src={img.dataUrl} alt={img.name} style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 14 }} />
              <strong style={{ display: "block", marginTop: 6, fontSize: 12 }}>{img.name}</strong>
              <button type="button" onClick={() => setImages((rows) => rows.filter((x) => x.id !== img.id))} style={smallDanger}>Supprimer</button>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

function generateFilmReport(defects, active, images) {
  const frames = images.map((img) => `
    <section class="frame">
      <h2>${escapeHtml(img.name)}</h2>
      <p>${escapeHtml(img.createdAt)}</p>
      <img src="${img.dataUrl}" />
    </section>
  `).join("");

  const rows = defects.map((d) => `
    <tr>
      <td>${escapeHtml(d.defect)}</td>
      <td>${escapeHtml(d.station)}</td>
      <td>${risk(d)}/100</td>
      <td>${escapeHtml(d.segment)}</td>
      <td>${escapeHtml(d.action)}</td>
    </tr>
  `).join("");

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Film ergonomique QEI</title>
<style>
@page{size:A4;margin:10mm}
body{font-family:Segoe UI,Arial,sans-serif;color:#111827}
.hero{background:#0F172A;color:white;border-radius:20px;padding:18px}
table{width:100%;border-collapse:collapse;font-size:10px}
td,th{border:1px solid #CBD5E1;padding:7px;vertical-align:top}
th{background:#0F172A;color:white}
.frame{page-break-inside:avoid;border:1px solid #CBD5E1;border-radius:18px;padding:12px;margin:12px 0}
img{max-width:100%;border-radius:14px;border:1px solid #CBD5E1}
</style>
</head>
<body>
<section class="hero">
<h1>Film ergonomique QEI · Rapport visuel</h1>
<p>Scène active : ${escapeHtml(active.defect)} · ${escapeHtml(active.station)} · risque ${risk(active)}/100</p>
</section>
<h2>Storyboard analytique</h2>
<table>
<thead><tr><th>Défaut</th><th>Poste</th><th>Risque</th><th>Segment</th><th>Action</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<h2>Images / preuves terrain</h2>
${frames || "<p>Aucune image insérée.</p>"}
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body>
</html>`;

  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
}

const h2 = { margin: "8px 0 12px", color: C.ink, fontSize: 28, letterSpacing: "-.05em", fontWeight: 1000 };
const p = { color: C.text, lineHeight: 1.65, fontSize: 14 };
const smallDanger = { marginTop: 8, border: 0, borderRadius: 999, padding: "7px 10px", background: C.red, color: "#fff", fontWeight: 900, cursor: "pointer" };

export default function CinematicErgoFilmStudio({ defects = [] }) {
  const [activeId, setActiveId] = useState(defects[0]?.id || "");
  const [images, setImages] = useState([]);
  const active = defects.find((d) => d.id === activeId) || defects[0] || {};
  const uploaded = images[0];

  const metrics = useMemo(() => {
    const risks = defects.map(risk);
    const avg = Math.round(risks.reduce((s, v) => s + v, 0) / Math.max(risks.length, 1));
    const max = Math.max(...risks, 0);
    const critical = risks.filter((v) => v >= 85).length;
    return { avg, max, critical };
  }, [defects]);

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <section style={{
        borderRadius: 38,
        padding: 24,
        background: "radial-gradient(circle at 14% 0%, rgba(6,182,212,.22), transparent 32%), radial-gradient(circle at 90% 8%, rgba(124,58,237,.18), transparent 34%), linear-gradient(135deg,#020617,#0F172A 56%,#111827)",
        color: "#EAF2FF",
        boxShadow: "0 32px 100px rgba(2,6,23,.42)",
      }}>
        <Badge color={C.cyan}>Cinematic Ergonomics Intelligence</Badge>
        <h1 style={{ margin: "8px 0 0", fontSize: "clamp(42px,6vw,86px)", lineHeight: .88, letterSpacing: "-.085em" }}>
          Film Ergonomique 5D
        </h1>
        <p style={{ maxWidth: 1150, margin: "14px 0 0", color: "#BED3EA", lineHeight: 1.7, fontWeight: 700 }}>
          Une lecture comme un film : scène terrain, preuve image, opérateur stylisé, zones de risque, storyboard, schéma causal et rapport visuel.
        </p>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
        <Mini label="Risque moyen" value={`${metrics.avg}/100`} color={tone(metrics.avg)} />
        <Mini label="Risque max" value={`${metrics.max}/100`} color={tone(metrics.max)} />
        <Mini label="Scènes critiques" value={metrics.critical} color={C.red} />
        <Mini label="Images insérées" value={images.length} color={C.violet} />
      </div>

      <Card color={tone(risk(active))} dark>
        <CinematicScene defect={active} uploaded={uploaded} />
      </Card>

      <FilmStrip defects={defects} activeId={active.id} setActiveId={setActiveId} />

      <section style={{ display: "grid", gridTemplateColumns: "1.2fr .8fr", gap: 14 }}>
        <Card color={C.blue}>
          <RealisticDiagram active={active} />
        </Card>

        <Card color={tone(risk(active))}>
          <Badge color={tone(risk(active))}>Narration analytique</Badge>
          <h2 style={h2}>{active.defect}</h2>
          <p style={p}><b>Poste :</b> {active.station}</p>
          <p style={p}><b>Lecture scène :</b> {active.cause}</p>
          <p style={p}><b>Cause racine :</b> {active.root}</p>
          <p style={p}><b>Action :</b> {active.action}</p>
          <p style={p}><b>Preuve attendue :</b> {active.proof}</p>
          <button type="button" onClick={() => generateFilmReport(defects, active, images)} style={{
            border: 0,
            borderRadius: 999,
            padding: "12px 16px",
            background: `linear-gradient(135deg, ${C.night}, ${C.blue})`,
            color: "#fff",
            fontWeight: 950,
            cursor: "pointer",
          }}>
            Exporter rapport film
          </button>
        </Card>
      </section>

      <ImageUploader images={images} setImages={setImages} />
    </section>
  );
}