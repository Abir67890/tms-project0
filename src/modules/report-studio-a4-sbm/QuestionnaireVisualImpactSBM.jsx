"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";

const QUICK_QUESTIONS = [
  {
    id: "posture",
    dim: "Posture",
    text: "Posture contrainte observée : cou fléchi, tronc penché, épaules élevées ou poignet dévié.",
    action: "Réaliser observation vidéo courte, mesurer angles et corriger hauteur/portée du poste.",
  },
  {
    id: "manual",
    dim: "Manutention textile",
    text: "Manipulation de tissu lourd, volumineux ou difficile à stabiliser.",
    action: "Ajouter support textile, binôme ponctuel, table plus large ou aide au glissement.",
  },
  {
    id: "gap",
    dim: "Prescrit/Réel",
    text: "Écart entre fiche d’opération et travail réel : ajustements, retouches ou gestes cachés.",
    action: "Mettre à jour la fiche réelle, chronométrer les écarts et intégrer retouches dans le standard.",
  },
  {
    id: "fatigue",
    dim: "Fatigue",
    text: "Dégradation en fin de poste : précision réduite, douleurs, lenteur ou erreurs.",
    action: "Ajouter micro-pauses, rotation ciblée et suivi fatigue début/fin de poste.",
  },
  {
    id: "quality",
    dim: "Qualité",
    text: "Défauts ou retouches liés à la posture, fatigue, éclairage ou manipulation.",
    action: "Créer QRQC ergonomique : défaut → cause 5M → geste réel → action corrective.",
  },
  {
    id: "hse",
    dim: "HSE",
    text: "Allées, stockage, EPI, presque accidents ou conditions physiques non maîtrisées.",
    action: "Audit 5S/HSE, photos illustrations, correction immédiate et vérification efficacité.",
  },
];

const REAL_MEDIA_PHOTOS = [
  { src: "/questionnaire-media/photos/body-tms-01.jpg", title: "Cartographie TMS 01", note: "Zones corporelles exposées" },
  { src: "/questionnaire-media/photos/body-tms-02.jpg", title: "Cartographie TMS 02", note: "Douleurs et segments" },
  { src: "/questionnaire-media/photos/body-tms-03.jpg", title: "Cartographie TMS 03", note: "Posture et charge" },
  { src: "/questionnaire-media/photos/body-tms-04.jpg", title: "Cartographie TMS 04", note: "Analyse main/poignet" },
  { src: "/questionnaire-media/photos/body-tms-05.jpg", title: "Cartographie TMS 05", note: "Épaules, dos, cou" },
  { src: "/questionnaire-media/photos/body-tms-06.jpg", title: "Cartographie TMS 06", note: "Risque biomécanique" },
  { src: "/questionnaire-media/photos/body-tms-07.jpg", title: "Cartographie TMS 07", note: "Synthèse visuelle" },
];

const REAL_MEDIA_VIDEOS = [
  { src: "/questionnaire-media/videos/tms-video-01.mp4", title: "Vidéo TMS 01", note: "Observation posture et gestes" },
  { src: "/questionnaire-media/videos/tms-video-02.mp4", title: "Vidéo TMS 02", note: "Analyse répétitivité / cadence" },
  { src: "/questionnaire-media/videos/tms-video-03.mp4", title: "Vidéo TMS 03", note: "Illustration vidéo terrain" },
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function riskColor(score) {
  const s = clamp(score);
  if (s >= 75) return "#ef4444";
  if (s >= 55) return "#f59e0b";
  if (s >= 35) return "#eab308";
  return "#22c55e";
}

function riskLabel(score) {
  const s = clamp(score);
  if (s >= 75) return "Critique";
  if (s >= 55) return "Élevé";
  if (s >= 35) return "Modéré";
  return "Faible";
}

function Kpi({ label, value, note, danger }) {
  return (
    <div className={danger ? "qvf-kpi danger" : "qvf-kpi"}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function ScoreBar({ label, value }) {
  return (
    <div className="qvf-bar">
      <span>{label}</span>
      <div>
        <i style={{ width: `${clamp(value)}%`, background: riskColor(value) }} />
      </div>
      <b>{Math.round(clamp(value))}%</b>
    </div>
  );
}

function BodyMap({ scores }) {
  const posture = scores.posture || 0;
  const manual = scores.manual || 0;
  const fatigue = scores.fatigue || 0;
  const quality = scores.quality || 0;

  return (
    <svg className="qvf-svg" viewBox="0 0 480 500">
      <rect width="480" height="500" rx="34" fill="#f8fafc" />
      <text x="145" y="50" fontSize="24" fontWeight="900" fill="#020617">Carte corporelle active</text>
      <circle cx="240" cy="108" r="36" fill="#e5e7eb" stroke="#020617" strokeWidth="3" />
      <rect x="205" y="150" width="70" height="38" rx="19" fill={riskColor(posture)} opacity=".85" stroke="#020617" strokeWidth="2" />
      <rect x="180" y="195" width="120" height="145" rx="50" fill={riskColor(Math.max(posture, manual))} opacity=".62" stroke="#020617" strokeWidth="3" />
      <rect x="100" y="210" width="82" height="155" rx="36" fill={riskColor(Math.max(manual, fatigue))} opacity=".72" stroke="#020617" strokeWidth="2" />
      <rect x="298" y="210" width="82" height="155" rx="36" fill={riskColor(Math.max(manual, fatigue))} opacity=".72" stroke="#020617" strokeWidth="2" />
      <rect x="105" y="355" width="74" height="55" rx="24" fill={riskColor(Math.max(quality, manual))} opacity=".86" stroke="#020617" strokeWidth="2" />
      <rect x="301" y="355" width="74" height="55" rx="24" fill={riskColor(Math.max(quality, manual))} opacity=".86" stroke="#020617" strokeWidth="2" />
      <text x="70" y="455" fontSize="12" fontWeight="900" fill="#475569">Cou · dos · épaules · poignets selon scores actifs</text>
    </svg>
  );
}

function WorkstationSchema() {
  return (
    <svg className="qvf-svg" viewBox="0 0 980 510">
      <rect width="980" height="510" rx="34" fill="#f8fafc" />
      <text x="285" y="50" fontSize="25" fontWeight="900" fill="#020617">Poste textile : points de mesure et photos</text>
      <rect x="150" y="325" width="680" height="42" rx="14" fill="#64748b" />
      <rect x="250" y="270" width="480" height="58" rx="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="3" />
      <text x="490" y="305" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1e3a8a">Grande pièce textile / rideau</text>
      <circle cx="500" cy="142" r="30" fill="#e5e7eb" stroke="#020617" strokeWidth="3" />
      <path d="M500 172 L500 255" stroke="#020617" strokeWidth="13" strokeLinecap="round" />
      <path d="M500 205 L405 280" stroke="#020617" strokeWidth="11" strokeLinecap="round" />
      <path d="M500 205 L612 280" stroke="#020617" strokeWidth="11" strokeLinecap="round" />
      <path d="M500 255 L455 340" stroke="#020617" strokeWidth="11" strokeLinecap="round" />
      <path d="M500 255 L560 340" stroke="#020617" strokeWidth="11" strokeLinecap="round" />
      {[
        ["Cou fléchi", 535, 132, 695, 120],
        ["Épaule élevée", 612, 282, 790, 250],
        ["Poignet dévié", 405, 282, 220, 250],
        ["Hauteur table", 730, 350, 865, 385],
        ["Ombres / lux", 390, 105, 220, 120],
      ].map(([label, x1, y1, x2, y2]) => (
        <g key={label}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ef4444" strokeWidth="3" strokeDasharray="7 6" />
          <rect x={x2 - 70} y={y2 - 20} width="140" height="40" rx="20" fill="#fff" stroke="#ef4444" />
          <text x={x2} y={y2 + 5} textAnchor="middle" fontSize="12" fontWeight="900" fill="#991b1b">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function MediaEvidence() {
  const [selectedVideo, setSelectedVideo] = useState(REAL_MEDIA_VIDEOS[0]?.src || "");

  return (
    <div className="qvf-media-evidence">
      <div className="qvf-panel">
        <h2>Photos réelles intégrées au rapport</h2>
        <p>
          Ces images viennent de <b>public/questionnaire-media/photos</b>. Elles servent comme illustrations
          visuelles pour cartographier les segments corporels exposés et enrichir le diagnostic TMS.
        </p>

        <div className="qvf-real-photo-grid">
          {REAL_MEDIA_PHOTOS.map((photo) => (
            <figure className="qvf-real-photo" key={photo.src}>
              <img src={photo.src} alt={photo.title} loading="lazy" />
              <figcaption>
                <b>{photo.title}</b>
                <span>{photo.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="qvf-panel">
        <h2>Vidéos TMS intégrées</h2>
        <p>
          Les vidéos viennent de <b>public/questionnaire-media/videos</b>. Elles peuvent être utilisées
          pour observer les gestes, la posture, la cadence et les écarts prescrit/réel.
        </p>

        <div className="qvf-video-tabs">
          {REAL_MEDIA_VIDEOS.map((video) => (
            <button
              key={video.src}
              type="button"
              className={selectedVideo === video.src ? "active" : ""}
              onClick={() => setSelectedVideo(video.src)}
            >
              {video.title}
            </button>
          ))}
        </div>

        {selectedVideo ? (
          <video className="qvf-real-video" src={selectedVideo} controls preload="metadata" />
        ) : (
          <p>Aucune vidéo trouvée.</p>
        )}

        <div className="qvf-video-list">
          {REAL_MEDIA_VIDEOS.map((video) => (
            <div key={video.src}>
              <b>{video.title}</b>
              <span>{video.note}</span>
              <code>{video.src}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function QuestionnaireVisualImpactSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [view, setView] = useState("360");
  const [scores, setScores] = useState({
    posture: 0,
    manual: 0,
    gap: 0,
    fatigue: 0,
    quality: 0,
    hse: 0,
  });

  const globalScore = useMemo(() => {
    const values = Object.values(scores);
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  }, [scores]);

  const criticalActions = useMemo(() => {
    return QUICK_QUESTIONS
      .filter((q) => (scores[q.id] || 0) >= 60)
      .map((q) => q.action);
  }, [scores]);

  const updateScore = (id, value) => {
    setScores((prev) => ({ ...prev, [id]: Number(value) }));
  };

  const fillDemo = () => {
    setScores({
      posture: 82,
      manual: 74,
      gap: 68,
      fatigue: 61,
      quality: 56,
      hse: 42,
    });
  };

  return (
    <>
      <section className="qvf-shell">
        <div className="qvf-hero">
          <div>
            <div className="qvf-badge">WORKBENCH VISUEL ACTIF</div>
            <h1>Questionnaire BI fonctionnel · TMS · Photos · Vidéos · CAPA</h1>
            <p>
              Module interactif relié au diagnostic ergonomique : score par dimension, schémas,
              supports visuels décoratifs, vidéos et plan d’action. Ce bloc ne duplique pas le rapport, il le pilote.
            </p>
          </div>

          <div className="qvf-score-card">
            <span>Score global actif</span>
            <strong style={{ color: riskColor(globalScore) }}>{globalScore}%</strong>
            <b>{riskLabel(globalScore)}</b>
            <button type="button" onClick={fillDemo}>Remplir démonstration</button>
          </div>
        </div>

        <div className="qvf-nav">
          {[
            ["360", "Vue 360"],
            ["questions", "Questionnaire"],
            ["schemas", "Schémas"],
            ["media", "Médias"],
            ["actions", "Plan action"],
          ].map(([id, label]) => (
            <button key={id} type="button" className={view === id ? "active" : ""} onClick={() => setView(id)}>
              {label}
            </button>
          ))}
        </div>

        <div className="qvf-kpis">
          <Kpi danger label="Risque global" value={`${globalScore}%`} note={riskLabel(globalScore)} />
          <Kpi label="Dimensions" value="6" note="Posture · manutention · écart · fatigue · qualité · HSE" />
          <Kpi label="Photos" value={REAL_MEDIA_PHOTOS.length} note="images réelles intégrées" />
          <Kpi label="Vidéos" value={REAL_MEDIA_VIDEOS.length} note="illustrations vidéo TMS" />
        </div>

        {view === "360" && (
          <div className="qvf-grid">
            <div className="qvf-panel">
              <h2>Scores actifs</h2>
              {QUICK_QUESTIONS.map((q) => (
                <ScoreBar key={q.id} label={q.dim} value={scores[q.id] || 0} />
              ))}
            </div>
            <div className="qvf-panel">
              <h2>Carte corporelle dynamique</h2>
              <BodyMap scores={scores} />
            </div>
            <div className="qvf-panel wide">
              <h2>Poste textile à observer</h2>
              <WorkstationSchema />
            </div>
          </div>
        )}

        {view === "questions" && (
          <div className="qvf-question-list">
            {QUICK_QUESTIONS.map((q) => (
              <div className="qvf-question" key={q.id}>
                <div className="qvf-question-head">
                  <span>{q.dim}</span>
                  <b>{scores[q.id] || 0}%</b>
                </div>
                <p>{q.text}</p>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={scores[q.id] || 0}
                  onChange={(e) => updateScore(q.id, e.target.value)}
                />
                <ScoreBar label={riskLabel(scores[q.id] || 0)} value={scores[q.id] || 0} />
              </div>
            ))}
          </div>
        )}

        {view === "schemas" && (
          <div className="qvf-schema-stack">
            <WorkstationSchema />
            <BodyMap scores={scores} />
          </div>
        )}

        {view === "media" && <MediaEvidence />}

        {view === "actions" && (
          <div className="qvf-panel">
            <h2>Plan d’action généré</h2>
            {criticalActions.length ? (
              <table>
                <thead>
                  <tr>
                    <th>Priorité</th>
                    <th>Action recommandée</th>
                    <th>Illustration attendue</th>
                    <th>Indicateur avant/après</th>
                  </tr>
                </thead>
                <tbody>
                  {criticalActions.map((action, index) => (
                    <tr key={action}>
                      <td><b>P{index + 1}</b></td>
                      <td>{action}</td>
                      <td>Photo décorative + mesure séparée + commentaire terrain</td>
                      <td>Score dimension, défauts, douleur, temps réel</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Aucune action critique. Utilise “Remplir démonstration” ou ajuste les scores du questionnaire.</p>
            )}
          </div>
        )}
      </section>

      <style suppressHydrationWarning>{`
        .qvf-shell{max-width:1220px;margin:24px auto;padding:0 18px 24px}
        .qvf-hero{display:grid;grid-template-columns:1fr 280px;gap:22px;align-items:stretch;border-radius:34px;padding:32px;background:radial-gradient(circle at top left, rgba(239,68,68,.35), transparent 35%),linear-gradient(135deg,#020617,#111827 55%,#334155);color:white;box-shadow:0 30px 90px rgba(15,23,42,.35);border:1px solid rgba(255,255,255,.15)}
        .qvf-badge{display:inline-flex;background:#ef4444;color:white;border-radius:999px;padding:8px 12px;font-size:12px;font-weight:900;letter-spacing:.08em;margin-bottom:14px}
        .qvf-hero h1{margin:0;font-size:42px;line-height:1.05;letter-spacing:-.04em}
        .qvf-hero p{max-width:800px;color:#cbd5e1;font-size:15px;line-height:1.6}
        .qvf-score-card{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);border-radius:26px;padding:20px;display:grid;align-content:center;gap:10px}
        .qvf-score-card span{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#cbd5e1;font-weight:900}
        .qvf-score-card strong{font-size:54px;line-height:1}
        .qvf-score-card b{color:#fff;font-size:18px}
        .qvf-score-card button,.qvf-nav button{border:0;border-radius:999px;padding:11px 14px;background:#fff;color:#111827;font-weight:900;cursor:pointer}
        .qvf-nav{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
        .qvf-nav button{border:1px solid #cbd5e1}
        .qvf-nav button.active{background:#111827;color:#fff;border-color:#111827}
        .qvf-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:18px 0}
        .qvf-kpi{border:1px solid #d1d5db;border-radius:22px;background:#fff;padding:16px;min-height:112px;box-shadow:0 16px 38px rgba(15,23,42,.08)}
        .qvf-kpi.danger{background:#111827;color:white}
        .qvf-kpi span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;opacity:.72;font-weight:900}
        .qvf-kpi strong{display:block;font-size:28px;margin:8px 0}
        .qvf-kpi small{font-size:11px;opacity:.75;line-height:1.35}
        .qvf-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
        .qvf-panel,.qvf-question,.qvf-photo{border:1px solid #d1d5db;border-radius:26px;background:#fff;padding:18px;box-shadow:0 16px 38px rgba(15,23,42,.08)}
        .qvf-panel.wide{grid-column:1 / -1}
        .qvf-panel h2,.qvf-question h2{margin:0 0 14px;color:#020617}
        .qvf-bar{display:grid;grid-template-columns:150px 1fr 48px;gap:10px;align-items:center;margin:10px 0;font-size:12px;font-weight:900}
        .qvf-bar div{height:12px;background:#e5e7eb;border-radius:999px;overflow:hidden}
        .qvf-bar i{display:block;height:100%;border-radius:999px}
        .qvf-svg{width:100%;display:block;border:1px solid #e5e7eb;border-radius:28px;background:#fff;box-shadow:0 16px 42px rgba(15,23,42,.08);margin:14px 0}
        .qvf-question-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
        .qvf-question-head{display:flex;justify-content:space-between;gap:12px;align-items:center}
        .qvf-question-head span,.qvf-question-head b{display:inline-flex;border:1px solid #e5e7eb;background:#f8fafc;border-radius:999px;padding:6px 10px;font-size:12px;font-weight:900;color:#475569}
        .qvf-question p{color:#475569;line-height:1.5;font-size:13px}
        .qvf-question input[type=range]{width:100%;accent-color:#ef4444}
        .qvf-schema-stack{display:grid;gap:16px}
        .qvf-media-evidence{display:grid;gap:16px}
        .qvf-real-photo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:14px}
        .qvf-real-photo{margin:0;border:1px solid #d1d5db;border-radius:22px;overflow:hidden;background:#f8fafc;box-shadow:0 12px 30px rgba(15,23,42,.08)}
        .qvf-real-photo img{width:100%;height:230px;object-fit:cover;display:block;background:#e5e7eb}
        .qvf-real-photo figcaption{display:grid;gap:4px;padding:12px}
        .qvf-real-photo figcaption b{color:#111827;font-size:13px}
        .qvf-real-photo figcaption span{color:#64748b;font-size:12px;font-weight:800}
        .qvf-video-tabs{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}
        .qvf-video-tabs button{border:1px solid #cbd5e1;border-radius:999px;background:#fff;color:#111827;padding:10px 14px;font-weight:900;cursor:pointer}
        .qvf-video-tabs button.active{background:#111827;color:#fff;border-color:#111827}
        .qvf-real-video{width:100%;max-height:520px;border-radius:24px;background:#020617;box-shadow:0 18px 45px rgba(15,23,42,.22)}
        .qvf-video-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
        .qvf-video-list div{border:1px solid #d1d5db;border-radius:18px;padding:12px;background:#f8fafc;display:grid;gap:4px}
        .qvf-video-list b{color:#111827;font-size:13px}
        .qvf-video-list span{color:#64748b;font-size:12px;font-weight:800}
        .qvf-video-list code{font-size:10px;color:#475569;word-break:break-all}
        @media(max-width:900px){.qvf-hero,.qvf-kpis,.qvf-grid,.qvf-question-list,.qvf-real-photo-grid,.qvf-video-list{grid-template-columns:1fr}.qvf-hero h1{font-size:30px}}
      `}</style>
    </>
  );
}



