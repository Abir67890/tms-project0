"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSharedLiveAnalysis from "../../src/hooks/useSharedLiveAnalysis";

const C = {
  bg: "#06110f",
  card: "rgba(13,28,24,.92)",
  card2: "rgba(255,255,255,.055)",
  line: "rgba(215,255,54,.22)",
  text: "#f3fff8",
  muted: "#9db8ae",
  lime: "#d7ff36",
  cyan: "#5ee7ff",
  green: "#70f2b4",
  amber: "#ffcc66",
  red: "#ff6b6b"
};

const baseRows = [
  {
    id: 1,
    process: "Coupe textile",
    defect: "Erreur dimensionnelle",
    qty: 12,
    s: 5,
    o: 7,
    d: 8,
    source: "Méthode",
    gate: "Final / Client",
    evidence: "Défauts dimensionnels concentrés sur coupe et détectés tardivement.",
    action: "Quality gate dimensionnel en coupe, gabarit visuel, double validation avant piquage.",
    status: "Ouvert"
  },
  {
    id: 2,
    process: "Piquage / couture",
    defect: "Bord / couture irrégulière",
    qty: 9,
    s: 4,
    o: 6,
    d: 5,
    source: "Machine / Main-d’œuvre",
    gate: "Final",
    evidence: "Irrégularités de couture après assemblage, contrôle en process insuffisant.",
    action: "Standardiser réglages machine, auto-contrôle opérateur et contrôle en cours.",
    status: "En cours"
  },
  {
    id: 3,
    process: "Finition",
    defect: "Accessoire manquant",
    qty: 7,
    s: 4,
    o: 5,
    d: 7,
    source: "Méthode",
    gate: "Final",
    evidence: "Oublis accessoires liés au kitting et à la checklist de sortie.",
    action: "Checklist kitting, bac visuel par commande, validation avant emballage.",
    status: "Ouvert"
  },
  {
    id: 4,
    process: "Repassage",
    defect: "Présentation non conforme",
    qty: 6,
    s: 3,
    o: 5,
    d: 4,
    source: "Milieu",
    gate: "In-process / Final",
    evidence: "Chaleur, fatigue et critères visuels non stabilisés.",
    action: "Standard visuel, éclairage contrôle, pauses micro-récupération.",
    status: "Fermé"
  }
];

const stations = [
  { name: "Coupe textile", prod: 620, env: 82 },
  { name: "Contrôle qualité", prod: 390, env: 58 },
  { name: "Piquage / couture", prod: 480, env: 46 },
  { name: "Repassage", prod: 340, env: 51 },
  { name: "Finition", prod: 410, env: 40 },
  { name: "Emballage", prod: 360, env: 34 }
];

function rpn(row) {
  return Number(row.s || 0) * Number(row.o || 0) * Number(row.d || 0);
}

function clamp(n) {
  return Math.max(0, Math.min(100, Number(n) || 0));
}

function riskColor(v) {
  if (v >= 75) return C.red;
  if (v >= 50) return C.amber;
  return C.green;
}

function Card({ title, subtitle, children }) {
  return (
    <section style={{
      background: "linear-gradient(145deg, rgba(14,30,27,.96), rgba(6,17,15,.92))",
      border: `1px solid ${C.line}`,
      borderRadius: 24,
      padding: 18,
      boxShadow: "0 24px 80px rgba(0,0,0,.35)",
      minWidth: 0
    }}>
      <h3 style={{ margin: 0, color: C.text, fontSize: 17 }}>{title}</h3>
      {subtitle && <p style={{ color: C.muted, fontSize: 13, lineHeight: 1.55, margin: "7px 0 16px" }}>{subtitle}</p>}
      {children}
    </section>
  );
}

function KPI({ label, value, hint, tone = C.lime }) {
  return (
    <div style={{
      background: C.card2,
      border: "1px solid rgba(255,255,255,.09)",
      borderRadius: 20,
      padding: 15,
      minHeight: 108
    }}>
      <div style={{ color: C.muted, fontSize: 11, textTransform: "uppercase", letterSpacing: ".1em" }}>{label}</div>
      <div style={{ color: tone, fontSize: 28, fontWeight: 950, marginTop: 8 }}>{value}</div>
      <div style={{ color: C.muted, fontSize: 12, marginTop: 5, lineHeight: 1.35 }}>{hint}</div>
    </div>
  );
}

function Bar({ label, value, max = 100, tone }) {
  const pct = clamp((Number(value || 0) / max) * 100);
  return (
    <div style={{ display: "grid", gap: 7 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, color: C.muted, fontSize: 12 }}>
        <span>{label}</span>
        <strong style={{ color: C.text }}>{Math.round(value)}</strong>
      </div>
      <div style={{ height: 10, background: "rgba(255,255,255,.07)", borderRadius: 999, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${tone || riskColor(pct)}, ${C.lime})` }} />
      </div>
    </div>
  );
}

function Pareto({ rows }) {
  const data = rows
    .map((x) => ({
      ...x,
      weight: Number(x.qty) * Number(x.s) * (String(x.gate).toLowerCase().includes("client") ? 1.35 : 1)
    }))
    .sort((a, b) => b.weight - a.weight);

  const total = data.reduce((s, x) => s + x.weight, 0) || 1;
  let cum = 0;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {data.map((x, i) => {
        const pct = (x.weight / total) * 100;
        cum += pct;
        return (
          <div key={x.id} style={{ display: "grid", gridTemplateColumns: "180px 1fr 56px", gap: 10, alignItems: "center" }}>
            <div style={{ color: C.text, fontSize: 12 }}>{i + 1}. {x.defect}</div>
            <div style={{ height: 18, background: "rgba(255,255,255,.07)", borderRadius: 999, overflow: "hidden", position: "relative" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${C.cyan}, ${C.lime})` }} />
              <div style={{ position: "absolute", left: "80%", top: 0, bottom: 0, width: 2, background: C.red }} />
            </div>
            <strong style={{ color: cum <= 80 ? C.lime : C.muted, fontSize: 12 }}>{Math.round(cum)}%</strong>
          </div>
        );
      })}
    </div>
  );
}

function Ishikawa({ rows }) {
  const labels = ["Méthode", "Machine", "Main-d’œuvre", "Matière", "Milieu", "Mesure"];

  return (
    <svg viewBox="0 0 780 320" style={{ width: "100%", height: 320 }}>
      <rect width="780" height="320" rx="26" fill="rgba(255,255,255,.025)" />
      <line x1="90" y1="160" x2="650" y2="160" stroke={C.lime} strokeWidth="5" strokeLinecap="round" />
      <polygon points="650,160 720,115 720,205" fill="rgba(215,255,54,.14)" stroke={C.lime} strokeWidth="2" />
      <text x="668" y="165" fill={C.text} fontSize="14" fontWeight="900">Défaut</text>

      {labels.map((lab, i) => {
        const top = i < 3;
        const x = 160 + (i % 3) * 160;
        const y = top ? 70 : 250;
        const endY = top ? 150 : 170;
        const count = rows.filter((r) => String(r.source).toLowerCase().includes(lab.toLowerCase().split(" ")[0])).length;

        return (
          <g key={lab}>
            <line x1={x + 70} y1={endY} x2={x} y2={y} stroke="rgba(190,255,220,.5)" strokeWidth="3" />
            <rect x={x - 45} y={y - 25} width="138" height="46" rx="15" fill="rgba(6,17,15,.88)" stroke="rgba(255,255,255,.13)" />
            <text x={x + 24} y={y - 3} textAnchor="middle" fill={C.text} fontSize="12" fontWeight="900">{lab}</text>
            <text x={x + 24} y={y + 13} textAnchor="middle" fill={count ? C.lime : C.muted} fontSize="11">{count} signal</text>
          </g>
        );
      })}
    </svg>
  );
}

function EditableTable({ rows, setRows }) {
  function update(id, field, value) {
    setRows((old) =>
      old.map((x) =>
        x.id === id
          ? { ...x, [field]: ["qty", "s", "o", "d"].includes(field) ? Number(value) : value }
          : x
      )
    );
  }

  const input = {
    width: "100%",
    minWidth: 86,
    border: "1px solid rgba(255,255,255,.12)",
    background: "rgba(0,0,0,.18)",
    color: C.text,
    borderRadius: 12,
    padding: "9px 10px",
    outline: "none"
  };

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", minWidth: 1200, borderCollapse: "separate", borderSpacing: "0 10px" }}>
        <thead>
          <tr>
            {["Process", "Défaut", "Qty", "S", "O", "D", "RPN", "Source", "Gate", "Preuve", "Action"].map((h) => (
              <th key={h} style={{ color: C.muted, textAlign: "left", fontSize: 12, padding: "0 8px" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((x) => (
            <tr key={x.id} style={{ background: "rgba(255,255,255,.045)" }}>
              <td style={{ padding: 7 }}><input style={input} value={x.process} onChange={(e) => update(x.id, "process", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={input} value={x.defect} onChange={(e) => update(x.id, "defect", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={input} type="number" value={x.qty} onChange={(e) => update(x.id, "qty", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={input} type="number" value={x.s} onChange={(e) => update(x.id, "s", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={input} type="number" value={x.o} onChange={(e) => update(x.id, "o", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={input} type="number" value={x.d} onChange={(e) => update(x.id, "d", e.target.value)} /></td>
              <td style={{ padding: 7, color: riskColor(rpn(x) / 3), fontWeight: 950 }}>{rpn(x)}</td>
              <td style={{ padding: 7 }}><input style={input} value={x.source} onChange={(e) => update(x.id, "source", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={input} value={x.gate} onChange={(e) => update(x.id, "gate", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={{ ...input, minWidth: 250 }} value={x.evidence} onChange={(e) => update(x.id, "evidence", e.target.value)} /></td>
              <td style={{ padding: 7 }}><input style={{ ...input, minWidth: 300 }} value={x.action} onChange={(e) => update(x.id, "action", e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function QualityV9Page() {
  const live = useSharedLiveAnalysis();
  const liveRows = live.rows;
  const liveStations = live.stations.length ? live.stations : stations.slice(0, 0);
  const liveSeedKey = `${live.meta.analysisId || "none"}:${live.meta.updatedAt || "none"}:${liveRows.length}:${liveStations.length}`;
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState("Executive");

  useEffect(() => {
    setRows(liveRows);
  }, [liveSeedKey]);

  const analytics = useMemo(() => {
    const totalQty = rows.reduce((sum, row) => sum + Number(row.qty || 0), 0);
    const production = liveStations.reduce((sum, station) => sum + Number(station.prod || 0), 0);
    const avgRpn = Math.round(rows.reduce((s, x) => s + rpn(x), 0) / Math.max(1, rows.length));
    const top = [...rows].sort((x, y) => rpn(y) - rpn(x))[0];
    const reliability = clamp(
      Math.round(
        live.meta.reliabilityScore ||
          (liveStations.length
            ? liveStations.reduce((sum, item) => sum + Number(item.reliability || 0), 0) / liveStations.length
            : 0)
      )
    );
    const coverage = production ? clamp(Math.round((totalQty / production) * 100)) : 0;
    const maturity = clamp(
      Math.round(
        reliability * 0.55 +
          Math.max(0, 100 - Math.round(avgRpn * 0.75)) * 0.25 +
          Math.max(0, 100 - Math.min(100, totalQty * 5)) * 0.2
      )
    );

    return { totalQty, production, avgRpn, top, reliability, coverage, maturity };
  }, [rows, liveStations, live.meta.reliabilityScore]);

  const risks = useMemo(() => {
    return liveStations.map((station) => {
      const related = rows.filter((row) => row.process === station.name);
      const nc = related.reduce((sum, row) => sum + Number(row.qty || 0), 0);
      const rp = related.reduce((sum, row) => sum + rpn(row), 0);
      const baseline = Math.max(1, Number(station.prod || 0));
      const risk = clamp(
        Math.round((nc / baseline) * 700 + rp / 4 + Number(station.env || 0) * 0.3)
      );

      return {
        ...station,
        nc,
        risk,
        stability: clamp(100 - risk),
      };
    }).sort((x, y) => y.risk - x.risk);
  }, [rows, liveStations]);

  function addRow() {
    const id = Math.max(0, ...rows.map((x) => x.id)) + 1;
    setRows((old) => [
      ...old,
      {
        id,
        process: liveStations[0]?.name || baseRows[0]?.process || "Poste actif",
        defect: "Nouveau signal terrain",
        qty: 1,
        s: 3,
        o: 3,
        d: 3,
        source: "Activite reelle",
        gate: "In-process",
        evidence: "Preuve video a documenter.",
        action: "Definir action corrective, responsable et controle d'efficacite.",
        status: "Ouvert"
      }
    ]);
  }

  function exportJson() {
    const payload = {
      module: "SBM Industrial Quality Intelligence V9",
      generatedAt: new Date().toISOString(),
      source: live.meta,
      analytics,
      risks,
      rows
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sbm-quality-v9.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const tabs = ["Executive", "Incident Console", "Pareto & 5M", "FMEA", "Process Control", "CAPA"];

  return (
    <main style={{
      minHeight: "100vh",
      padding: 22,
      color: C.text,
      background: "radial-gradient(circle at 8% 0%, rgba(94,231,255,.16), transparent 30%), radial-gradient(circle at 88% 10%, rgba(215,255,54,.14), transparent 28%), linear-gradient(135deg, #06100e, #0b1714 48%, #06110f)",
      fontFamily: "Inter, ui-sans-serif, system-ui, Segoe UI, Arial"
    }}>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 34, padding: 22, background: "rgba(255,255,255,.045)", boxShadow: "0 35px 120px rgba(0,0,0,.42)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.25fr .75fr", gap: 18 }}>
          <section>
            <div style={{ color: C.lime, fontSize: 12, fontWeight: 950, letterSpacing: ".14em", textTransform: "uppercase" }}>
              V9 real module · visible · additive · no deletion
            </div>
            <h1 style={{ margin: "10px 0", fontSize: "clamp(34px, 5vw, 62px)", lineHeight: .93, letterSpacing: "-.06em" }}>
              Analyse qualité industrielle avancée
            </h1>
            <p style={{ color: C.muted, maxWidth: 980, lineHeight: 1.7 }}>
              Lecture unifiee des signaux issus de la video analysee et de l'historique persiste :
              segments critiques, ecarts prescrit / reel, Pareto, Ishikawa 5M, AMDEC/FMEA,
              gates de detection et CAPA.
            </p>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
              <button onClick={exportJson} style={btn}>Export JSON</button>
              <button onClick={() => window.print()} style={btn}>Export PDF</button>
              <button onClick={addRow} style={btn}>Ajouter une ligne d’analyse</button>
            </div>
          </section>

          <section style={{ borderRadius: 28, padding: 18, background: "linear-gradient(145deg, rgba(215,255,54,.14), rgba(94,231,255,.08))", border: "1px solid rgba(215,255,54,.22)" }}>
            <div style={{ width: 86, height: 86, borderRadius: 24, display: "grid", placeItems: "center", background: "#fff", color: "#0b1714", fontWeight: 950, fontSize: 28 }}>
              SBM
            </div>
            <h2 style={{ margin: "14px 0 6px", fontSize: 21 }}>Tunisie · Textile Quality Intelligence</h2>
            <p style={{ margin: 0, color: C.muted, lineHeight: 1.55 }}>
              Source active: {live.meta.sourceLabel}{live.meta.station ? ` · ${live.meta.station}` : ""}
            </p>
          </section>
        </div>

        <div style={{
          marginTop: 18,
          padding: 16,
          borderRadius: 22,
          border: `1px solid ${live.meta.hasData ? "rgba(94,231,255,.22)" : "rgba(255,107,107,.22)"}`,
          background: live.meta.hasData
            ? "linear-gradient(135deg, rgba(94,231,255,.10), rgba(215,255,54,.08))"
            : "rgba(255,107,107,.08)",
          color: live.meta.hasData ? C.text : "#ffd2d2"
        }}>
          <strong style={{ display: "block", fontSize: 13, letterSpacing: ".05em", textTransform: "uppercase" }}>
            {live.meta.hasData ? "Source video partagee" : "Aucune analyse fiable partagee"}
          </strong>
          <p style={{ margin: "8px 0 0", color: live.meta.hasData ? C.muted : "#ffc9c9", lineHeight: 1.6 }}>
            {live.meta.hasData
              ? `${live.meta.statusNote}${live.meta.operatorName ? ` Operateur: ${live.meta.operatorName}.` : ""}`
              : "Cette page n'affiche plus de donnees statiques. Lancez ou rechargez une analyse video pour alimenter les sections qualite avec une source reelle."}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 12, marginTop: 20 }}>
          <KPI label="Maturite live" value={`${analytics.maturity}/100`} hint="Fiabilite, criticite et charge issue des analyses video." tone={C.lime} />
          <KPI label="Critical process" value={risks[0]?.name || "-"} hint={`Risk score ${risks[0]?.risk || 0}/100`} tone={C.red} />
          <KPI label="Observations" value={analytics.production} hint="Volume consolide de signaux et de duree analysee." tone={C.cyan} />
          <KPI label="Signaux terrain" value={analytics.totalQty} hint="Occurrences issues des segments critiques." tone={C.amber} />
          <KPI label="Fiabilite" value={`${analytics.reliability}/100`} hint="Qualite actuelle de la source partagee." tone={C.green} />
          <KPI label="RPN moyen" value={analytics.avgRpn} hint="Priorisation AMDEC sur signaux reels." tone={riskColor(analytics.avgRpn)} />
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18 }}>
          {tabs.map((x) => (
            <button
              key={x}
              onClick={() => setTab(x)}
              style={{
                border: `1px solid ${tab === x ? "rgba(215,255,54,.55)" : "rgba(255,255,255,.10)"}`,
                background: tab === x ? "rgba(215,255,54,.13)" : "rgba(255,255,255,.045)",
                color: tab === x ? C.lime : C.muted,
                borderRadius: 999,
                padding: "10px 13px",
                cursor: "pointer",
                fontWeight: 900
              }}
            >
              {x}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 18 }}>
          {tab === "Executive" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <Card title="Process risk map" subtitle="Risques par poste derives des videos analysees, des ecarts et de la fiabilite disponible.">
                <div style={{ display: "grid", gap: 13 }}>
                  {risks.map((x) => (
                    <Bar key={x.name} label={`${x.name} · stabilite ${x.stability}%`} value={x.risk} tone={riskColor(x.risk)} />
                  ))}
                </div>
              </Card>

              <Card title="Quality gates" subtitle="Les gates sont derives des detections reelles et des ecarts identifies dans le flux.">
                <div style={{ display: "grid", gap: 12 }}>
                  {["Incoming", "In-process", "Final", "Client / late"].map((g) => {
                    const count = rows
                      .filter((r) => String(r.gate).toLowerCase().includes(g.toLowerCase().split(" ")[0]))
                      .reduce((s, r) => s + Number(r.qty || 0), 0);
                    return <Bar key={g} label={g} value={count} max={Math.max(1, analytics.totalQty)} tone={g.includes("Client") ? C.red : C.cyan} />;
                  })}
                </div>
              </Card>
            </div>
          )}

          {tab === "Incident Console" && (
            <Card title="Données AMDEC éditables" subtitle="La base est alimentee depuis la video. Toute correction ici met a jour localement le Pareto, le RPN et les priorites.">
              <EditableTable rows={rows} setRows={setRows} />
            </Card>
          )}

          {tab === "Pareto & 5M" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <Card title="Pareto analytique pondéré" subtitle="Poids = occurrence video x severite, avec prise en compte de la detectabilite et de la fiabilite.">
                <Pareto rows={rows} />
              </Card>
              <Card title="Ishikawa 5M" subtitle="Lecture causale a partir des signaux reels, des ecarts et des sources declarees.">
                <Ishikawa rows={rows} />
              </Card>
            </div>
          )}

          {tab === "FMEA" && (
            <div style={{ display: "grid", gridTemplateColumns: ".9fr 1.1fr", gap: 18 }}>
              <Card title="Défaut prioritaire" subtitle="Priorite AMDEC calculee automatiquement depuis les signaux dominants.">
                <KPI label="Défaut critique" value={analytics.top?.defect || "-"} hint={`${analytics.top?.process || "-"} · RPN ${analytics.top ? rpn(analytics.top) : 0}`} tone={C.red} />
                <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
                  <Bar label="Sévérité" value={(analytics.top?.s || 0) * 20} tone={C.red} />
                  <Bar label="Occurrence" value={(analytics.top?.o || 0) * 10} tone={C.amber} />
                  <Bar label="Détection tardive" value={(analytics.top?.d || 0) * 10} tone={C.cyan} />
                </div>
              </Card>

              <Card title="Rapport correctif automatique" subtitle="Synthèse actionnable générée depuis les données.">
                <div style={{ lineHeight: 1.8, color: C.text }}>
                  <strong>Priorité :</strong> {analytics.top?.defect} sur {analytics.top?.process}.<br />
                  <strong>Preuve :</strong> RPN {analytics.top ? rpn(analytics.top) : 0}, source dominante {analytics.top?.source}, gate {analytics.top?.gate}.<br />
                  <strong>Action :</strong> {analytics.top?.action}<br />
                  <strong>Contrôle d’efficacité :</strong> vérifier la baisse RPN, la détection plus tôt en process et la réduction NC sur 2 cycles.
                </div>
              </Card>
            </div>
          )}

          {tab === "Process Control" && (
            <Card title="Postes SBM" subtitle="Risque calcule depuis les signaux reels, la duree observee et la pression contextuelle partagee.">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14 }}>
                {risks.map((x) => (
                  <div key={x.name} style={{ padding: 16, borderRadius: 20, background: C.card2, border: "1px solid rgba(255,255,255,.09)" }}>
                    <strong>{x.name}</strong>
                    <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>Observations {x.prod} · Signaux {x.nc}</div>
                    <div style={{ marginTop: 12 }}>
                      <Bar label={`Risk ${x.risk}/100`} value={x.risk} tone={riskColor(x.risk)} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === "CAPA" && (
            <Card title="CAPA · Corrective and Preventive Actions" subtitle="Chaque action doit avoir preuve, responsable, délai et contrôle d’efficacité.">
              <div style={{ display: "grid", gap: 12 }}>
                {rows.map((x) => (
                  <div key={x.id} style={{ borderRadius: 18, padding: 14, background: C.card2, border: "1px solid rgba(255,255,255,.08)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                      <strong>{x.defect}</strong>
                      <span style={{ color: x.status === "Fermé" ? C.green : C.amber, fontWeight: 900 }}>{x.status}</span>
                    </div>
                    <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.55, marginTop: 8 }}>
                      {x.action}<br />
                      Process : {x.process} · RPN : {rpn(x)}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}

const btn = {
  border: "1px solid rgba(215,255,54,.45)",
  background: "linear-gradient(135deg, rgba(215,255,54,.18), rgba(94,231,255,.10))",
  color: C.lime,
  padding: "10px 14px",
  borderRadius: 999,
  fontWeight: 900,
  cursor: "pointer"
};
