"use client";

import React, { useRef, useState } from "react";

export default function UploadPreviewPage() {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  function handleFile(file) {
    if (!file) return;
    setFileName(file.name);
    setVideoUrl(URL.createObjectURL(file));
  }

  return (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        padding: 24,
        background: "#1A1022",
        color: "#F5F2F8",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gap: 18 }}>
        <section
          style={{
            padding: 22,
            borderRadius: 24,
            border: "1px solid rgba(166,120,183,0.35)",
            background: "rgba(43,22,54,0.85)",
          }}
        >
          <h1 style={{ margin: 0 }}>Visualisation directe vidéo uploadée</h1>
          <p style={{ color: "#C8B6D6", lineHeight: 1.7 }}>
            Choisis une vidéo depuis ton PC : elle s'affiche immédiatement ici avant l'analyse backend.
          </p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              cursor: "pointer",
              border: "1px solid rgba(131,231,255,0.35)",
              background: "rgba(131,231,255,0.16)",
              color: "#F5F2F8",
              borderRadius: 999,
              padding: "11px 16px",
              fontWeight: 900,
            }}
          >
            Choisir une vidéo
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {fileName ? (
            <div style={{ marginTop: 14, color: "#59D5C6", fontWeight: 800 }}>
              Vidéo sélectionnée : {fileName}
            </div>
          ) : null}
        </section>

        <section
          style={{
            padding: 16,
            borderRadius: 24,
            border: "1px solid rgba(166,120,183,0.35)",
            background: "rgba(26,16,34,0.88)",
          }}
        >
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              muted
              playsInline
              preload="metadata"
              style={{
                width: "100%",
                maxHeight: 620,
                borderRadius: 18,
                background: "#000",
                objectFit: "contain",
              }}
            >
              Votre navigateur ne peut pas lire cette vidéo.
            </video>
          ) : (
            <div
              style={{
                padding: 30,
                borderRadius: 18,
                border: "1px dashed rgba(166,120,183,0.35)",
                color: "#C8B6D6",
                textAlign: "center",
              }}
            >
              Aucune vidéo sélectionnée.
            </div>
          )}
        </section>

        <a href="/" style={{ color: "#83E7FF", fontWeight: 800 }}>
          Retour cockpit
        </a>
      </div>
    </main>
  );
}


