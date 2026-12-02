"use client";

import React, { useRef, useState } from "react";
import { useTMSVideo } from "./TMSVideoContext";

function fmtSec(sec) {
  const value = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(value / 60);
  const s = value % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function riskColor(score) {
  const s = Number(score) || 0;
  if (s >= 80) return "#ff5570";
  if (s >= 65) return "#ff8a4c";
  if (s >= 45) return "#ffcc66";
  return "#5dff9a";
}

export default function TMSVideoBridgePanel() {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const {
    videoState,
    hasVideo,
    hasAnalysis,
    setVideoFile,
    setVideoAnalysis,
    uploadAndAnalyzeVideo,
    resetVideoAnalysis,
  } = useTMSVideo();

  async function onVideoFile(file) {
    if (!file) return;
    setBusy(true);

    try {
      await uploadAndAnalyzeVideo(file, {
        operator: "SBM operator",
        station: "Cockpit TMS complet",
        scenario: "shared-between-sections",
      });
    } finally {
      setBusy(false);
    }
  }

  function onJsonFile(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(String(reader.result || "{}"));
        setVideoAnalysis(json);
      } catch (error) {
        alert("JSON analyse vidéo invalide: " + error.message);
      }
    };
    reader.readAsText(file, "utf-8");
  }

  return (
    <section
      style={{
        borderRadius: 28,
        padding: 20,
        border: "1px solid rgba(214,255,64,.28)",
        background:
          "linear-gradient(135deg, rgba(214,255,64,.10), rgba(255,255,255,.055))",
        boxShadow: "0 22px 70px rgba(0,0,0,.28)",
        display: "grid",
        gap: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          alignItems: "flex-start",
        }}
      >
        <div>
          <div
            style={{
              color: "#d6ff40",
              fontSize: 12,
              fontWeight: 950,
              letterSpacing: 0.8,
              textTransform: "uppercase",
            }}
          >
            Connexion inter-sections
          </div>

          <h2 style={{ margin: "6px 0", fontSize: 28 }}>
            Cockpit TMS complet · Dashboard · Vidéo · Diagnostic · Rapports
          </h2>

          <p style={{ margin: 0, opacity: 0.72, lineHeight: 1.6 }}>
            Importe ou analyse une vidéo une seule fois. Les résultats deviennent disponibles
            dans toutes les sections : dashboard, diagnostic, prescrit/réel, rapports, ROI et standards.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            style={{
              border: "1px solid rgba(214,255,64,.55)",
              background: "linear-gradient(135deg,#d6ff40,#86ffb4)",
              color: "#07110f",
              borderRadius: 15,
              padding: "11px 14px",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            {busy ? "Analyse en cours..." : "Insérer vidéo cockpit"}
          </button>

          <label
            style={{
              border: "1px solid rgba(255,255,255,.15)",
              background: "rgba(255,255,255,.075)",
              color: "#f8ffe9",
              borderRadius: 15,
              padding: "11px 14px",
              fontWeight: 900,
              cursor: "pointer",
            }}
          >
            Importer JSON analyse
            <input
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => onJsonFile(e.target.files?.[0])}
            />
          </label>

          {hasVideo ? (
            <button
              type="button"
              onClick={resetVideoAnalysis}
              style={{
                border: "1px solid rgba(255,85,112,.35)",
                background: "rgba(255,85,112,.10)",
                color: "#ff9aac",
                borderRadius: 15,
                padding: "11px 14px",
                fontWeight: 900,
                cursor: "pointer",
              }}
            >
              Réinitialiser
            </button>
          ) : null}

          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            hidden
            onChange={(e) => onVideoFile(e.target.files?.[0])}
          />
        </div>
      </div>

      {hasVideo ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(260px,.7fr) repeat(4,minmax(130px,1fr))",
            gap: 12,
          }}
        >
          <div
            style={{
              borderRadius: 20,
              padding: 12,
              border: "1px solid rgba(255,255,255,.12)",
              background: "rgba(0,0,0,.20)",
            }}
          >
            <div style={{ opacity: 0.6, fontSize: 12 }}>Vidéo active</div>
            <strong>{videoState.videoName || "Vidéo cockpit"}</strong>
            <div style={{ marginTop: 6, opacity: 0.62, fontSize: 12 }}>
              Statut : {videoState.analysisStatus}
            </div>
          </div>

          <MiniKpi label="Durée" value={fmtSec(videoState.kpis.durationSec)} />
          <MiniKpi label="Événements" value={videoState.kpis.detectedEvents} />
          <MiniKpi
            label="Risque TMS"
            value={videoState.kpis.tmsRisk + "/100"}
            color={riskColor(videoState.kpis.tmsRisk)}
          />
          <MiniKpi
            label="Fatigue"
            value={videoState.kpis.fatigueDrift + "/100"}
            color={riskColor(videoState.kpis.fatigueDrift)}
          />
        </div>
      ) : (
        <div
          style={{
            borderRadius: 20,
            padding: 16,
            border: "1px dashed rgba(214,255,64,.30)",
            background: "rgba(0,0,0,.16)",
            opacity: 0.82,
          }}
        >
          Aucune vidéo connectée. Insère une vidéo dans le cockpit pour alimenter toutes les sections.
        </div>
      )}

      {videoState.videoUrl ? (
        <video
          src={videoState.videoUrl}
          controls
          style={{
            width: "100%",
            maxHeight: 360,
            borderRadius: 22,
            border: "1px solid rgba(255,255,255,.12)",
            background: "#000",
          }}
        />
      ) : null}

      {hasAnalysis ? (
        <div
          style={{
            borderRadius: 20,
            padding: 14,
            border: "1px solid rgba(93,255,154,.25)",
            background: "rgba(93,255,154,.08)",
            color: "#dfffe9",
          }}
        >
          Analyse connectée : les données sont maintenant disponibles dans toutes les sections.
        </div>
      ) : null}
    </section>
  );
}

function MiniKpi({ label, value, color = "#d6ff40" }) {
  return (
    <div
      style={{
        borderRadius: 20,
        padding: 12,
        border: "1px solid rgba(255,255,255,.12)",
        background: "rgba(0,0,0,.20)",
      }}
    >
      <div style={{ opacity: 0.62, fontSize: 12 }}>{label}</div>
      <strong style={{ color, fontSize: 22 }}>{value}</strong>
    </div>
  );
}
