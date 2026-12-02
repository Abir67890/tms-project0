"use client";

import React from "react";
import Link from "next/link";

export default function YoloMMPoseEntry() {
  return (
    <section
      style={{
        width: "100%",
        margin: "24px 0",
        padding: "28px",
        borderRadius: "30px",
        background:
          "radial-gradient(circle at 12% 20%, rgba(103,232,249,0.24), transparent 34%), radial-gradient(circle at 88% 10%, rgba(168,85,247,0.22), transparent 34%), linear-gradient(135deg, rgba(15,23,42,0.96), rgba(2,6,23,0.98))",
        border: "1px solid rgba(255,255,255,0.16)",
        boxShadow: "0 28px 90px rgba(0,0,0,0.36)",
        color: "#eaf6ff",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          opacity: 0.35,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)",
          gap: "22px",
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 12px",
              borderRadius: "999px",
              background: "rgba(103,232,249,0.12)",
              border: "1px solid rgba(103,232,249,0.26)",
              color: "#a5f3fc",
              fontSize: "12px",
              fontWeight: 900,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: "14px",
            }}
          >
            ◎ Nouveau module IA · YOLO + MMPose
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: "clamp(28px, 4vw, 54px)",
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            Vision IA TMS : détection objets + posture scientifique
          </h2>

          <p
            style={{
              margin: "16px 0 0",
              maxWidth: "850px",
              color: "#cbd5e1",
              fontSize: "16px",
              lineHeight: 1.75,
            }}
          >
            YOLO détecte l’opérateur, les objets, les outils et le contexte du poste.
            MMPose / RTMPose extrait les articulations pour mesurer l’inclinaison
            du tronc, les angles, les asymétries et générer un score TMS exploitable.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "18px",
            }}
          >
            {[
              "Détection opérateur",
              "Objets & outils",
              "Keypoints corporels",
              "Angles biomécaniques",
              "Score TMS",
              "Rapport ergonomique",
            ].map((item) => (
              <span
                key={item}
                style={{
                  padding: "8px 11px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  color: "#dbeafe",
                  fontSize: "13px",
                  fontWeight: 700,
                }}
              >
                {item}
              </span>
            ))}
          </div>

          <Link
            href="/ai-vision-tms"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: "22px",
              padding: "14px 20px",
              borderRadius: "18px",
              textDecoration: "none",
              background: "linear-gradient(135deg, #67e8f9, #a78bfa)",
              color: "#020617",
              fontWeight: 950,
              boxShadow: "0 18px 50px rgba(103,232,249,0.22)",
            }}
          >
            Ouvrir YOLO + MMPose →
          </Link>
        </div>

        <div
          style={{
            display: "grid",
            gap: "14px",
          }}
        >
          <div
            style={{
              padding: "18px",
              borderRadius: "24px",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={{ color: "#93c5fd", fontSize: "12px", fontWeight: 900 }}>
              PIPELINE
            </div>
            <div style={{ marginTop: "10px", fontSize: "22px", fontWeight: 950 }}>
              Frame → YOLO → MMPose → TMS Score
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "10px",
            }}
          >
            <MiniMetric label="YOLO" value="Objets" />
            <MiniMetric label="MMPose" value="17+ pts" />
            <MiniMetric label="TMS" value="0-100" />
          </div>

          <div
            style={{
              padding: "16px",
              borderRadius: "22px",
              background: "rgba(103,232,249,0.08)",
              border: "1px solid rgba(103,232,249,0.18)",
              color: "#cffafe",
              lineHeight: 1.6,
              fontSize: "14px",
            }}
          >
            Utilisation recommandée : image ou frame vidéo du poste réel, puis analyse
            des angles et interprétation ergonomique dans le contexte SBM textile.
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div
      style={{
        padding: "14px",
        borderRadius: "20px",
        background: "rgba(15,23,42,0.78)",
        border: "1px solid rgba(255,255,255,0.10)",
        textAlign: "center",
      }}
    >
      <div style={{ color: "#94a3b8", fontSize: "11px", fontWeight: 900 }}>
        {label}
      </div>
      <div style={{ marginTop: "6px", fontSize: "18px", fontWeight: 950 }}>
        {value}
      </div>
    </div>
  );
}
