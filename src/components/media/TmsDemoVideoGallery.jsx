"use client";

import { useEffect, useMemo, useState } from "react";

function getTheme(P = {}) {
  return {
    royal: P.royal || "#A678B7",
    border: P.border || "rgba(166,120,183,0.24)",
    oliveSoft: P.oliveSoft || "rgba(166,120,183,0.14)",
    olive: P.olive || "#EDE6F4",
    muted: P.muted || "#C8B6D6",
    card: P.card || "#2B1636",
    paper: P.paper || "#1A1022",
    shadow: P.shadow || "0 18px 48px rgba(10,4,16,0.34)",
    ink: P.ink || "#F5F2F8",
    electric: P.electric || "#83E7FF",
    warn: P.warn || "#F7C873",
    ok: P.ok || "#59D5C6",
  };
}

function chipStyle(P, active = false) {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 12px",
    borderRadius: 999,
    border: `1px solid ${active ? P.royal : P.border}`,
    background: active ? P.oliveSoft : "rgba(255,255,255,0.04)",
    color: active ? P.olive : P.muted,
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
  };
}

function normalizeItem(item, index) {
  const safeItem = item && typeof item === "object" ? item : {};
  const videoSrc = safeItem.videoSrc || safeItem.sourceUrl || safeItem.src || "";
  if (!videoSrc) return null;

  return {
    id: safeItem.id || `video-evidence-${index}`,
    order: Number.isFinite(Number(safeItem.order)) ? Number(safeItem.order) : index,
    title: safeItem.title || "Measured video evidence",
    subtitle:
      safeItem.subtitle ||
      "This block is linked only to the uploaded video and measured scientific outputs.",
    videoSrc,
    sourceUrl: safeItem.sourceUrl || videoSrc,
    sourceLabel: safeItem.sourceLabel || "Uploaded evidence",
    poster: safeItem.poster || "",
    severityTone: safeItem.severityTone || "Not measured",
    relatedRisk:
      safeItem.relatedRisk === null || safeItem.relatedRisk === undefined
        ? null
        : Number(safeItem.relatedRisk),
    gapDelta: safeItem.gapDelta || null,
    confidence:
      safeItem.confidence === null || safeItem.confidence === undefined
        ? null
        : Number(safeItem.confidence),
    insight:
      safeItem.insight ||
      "The visible metrics are limited to values produced from the current uploaded evidence.",
    focusSegments: Array.isArray(safeItem.focusSegments)
      ? safeItem.focusSegments
      : [],
    riskSignals: Array.isArray(safeItem.riskSignals) ? safeItem.riskSignals : [],
    operationalUse:
      safeItem.operationalUse ||
      "Primary evidence video currently feeding the cockpit.",
  };
}

function formatOutOf100(value) {
  return Number.isFinite(Number(value))
    ? `${Math.round(Number(value))}/100`
    : "Not measured";
}

export default function TmsDemoVideoGallery({ P, items = [] }) {
  const T = getTheme(P);
  const providedItems = Array.isArray(items) ? items : [];

  const safeItems = useMemo(
    () =>
      providedItems
        .filter(Boolean)
        .map(normalizeItem)
        .filter(Boolean)
        .sort((left, right) => Number(left.order || 0) - Number(right.order || 0)),
    [providedItems]
  );

  const [activeId, setActiveId] = useState(() => safeItems[0]?.id || "");
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    if (!safeItems.length) {
      setActiveId("");
      return;
    }
    if (!safeItems.find((item) => item.id === activeId)) {
      setActiveId(safeItems[0].id);
    }
  }, [activeId, safeItems]);

  const activeItem = useMemo(
    () => safeItems.find((item) => item.id === activeId) || safeItems[0] || null,
    [activeId, safeItems]
  );

  if (!activeItem) {
    return (
      <div
        style={{
          padding: 22,
          borderRadius: 24,
          border: `1px dashed ${T.border}`,
          background: `linear-gradient(180deg, ${T.card}, ${T.paper})`,
          color: T.muted,
          lineHeight: 1.7,
        }}
      >
        No analyzed video evidence is available yet. Upload a video and run the scientific analysis to unlock this section.
      </div>
    );
  }

  const activeVideoSrc = activeItem.videoSrc;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: 18,
      }}
    >
      <div
        style={{
          borderRadius: 40,
          overflow: "hidden",
          border: `1px solid ${T.border}`,
          background: `linear-gradient(180deg, ${T.card}, ${T.paper})`,
          boxShadow: T.shadow,
          minHeight: 700,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 82% 18%, rgba(255,255,255,0.12), transparent 20%), radial-gradient(circle at 18% 80%, rgba(131,231,255,0.14), transparent 24%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            padding: 22,
            display: "grid",
            gap: 18,
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "flex-start",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: T.muted,
                }}
              >
                Measured video evidence
              </div>

              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  fontFamily: "var(--premium-display)",
                  color: T.ink,
                  marginTop: 8,
                  lineHeight: 1.05,
                }}
              >
                {activeItem.title}
              </div>

              <div
                style={{
                  marginTop: 10,
                  maxWidth: 600,
                  color: T.muted,
                  lineHeight: 1.6,
                }}
              >
                {activeItem.subtitle}
              </div>
            </div>

            <div style={{ ...chipStyle(T, true), cursor: "default" }}>
              {activeItem.severityTone}
            </div>
          </div>

          <div
            style={{
              borderRadius: 28,
              overflow: "hidden",
              border: `1px solid ${T.border}`,
              background: "#100512",
              minHeight: 390,
              position: "relative",
            }}
          >
            <video
              key={activeVideoSrc}
              src={activeVideoSrc}
              poster={activeItem.poster || undefined}
              controls
              muted
              playsInline
              preload="metadata"
              style={{
                width: "100%",
                height: 430,
                objectFit: "cover",
                display: "block",
                background: "#0a0a0a",
              }}
              onLoadedMetadata={() => {
                setVideoError("");
              }}
              onCanPlay={() => {
                setVideoError("");
              }}
              onError={(event) => {
                const failedSrc = event.currentTarget.currentSrc || activeVideoSrc;
                setVideoError(`Video could not be loaded: ${failedSrc}`);
              }}
            >
              Your browser cannot play this video.
            </video>

            {videoError ? (
              <div
                style={{
                  padding: 14,
                  color: "#ffb4b4",
                  background: "rgba(127,29,29,0.24)",
                  borderTop: `1px solid ${T.border}`,
                  fontSize: 12,
                  lineHeight: 1.6,
                }}
              >
                {videoError}
              </div>
            ) : null}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
            }}
          >
            <div
              style={{
                padding: 16,
                borderRadius: 26,
                border: `1px solid ${T.border}`,
                background: T.paper,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: T.muted,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                Linked risk
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: 28,
                  fontWeight: 800,
                  color: T.electric,
                }}
              >
                {formatOutOf100(activeItem.relatedRisk)}
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: T.muted }}>
                Derived only from measured segments extracted from this video.
              </div>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 26,
                border: `1px solid ${T.border}`,
                background: T.paper,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: T.muted,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                Prescribed / real delta
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: 28,
                  fontWeight: 800,
                  color: T.warn,
                }}
              >
                {activeItem.gapDelta || "Not measured"}
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: T.muted }}>
                Visible only when the operation sheet is linked to the same analysis.
              </div>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 26,
                border: `1px solid ${T.border}`,
                background: T.paper,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: T.muted,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                Confidence
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: 28,
                  fontWeight: 800,
                  color: T.ok,
                }}
              >
                {formatOutOf100(activeItem.confidence)}
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: T.muted }}>
                Confidence stays empty until the pipeline returns a measured index.
              </div>
            </div>
          </div>

          <div
            style={{
              padding: 18,
              borderRadius: 26,
              border: `1px solid ${T.border}`,
              background: T.paper,
              display: "grid",
              gap: 12,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, color: T.ink }}>
              Evidence reading
            </div>
            <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.7 }}>
              {activeItem.insight}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {activeItem.focusSegments.length ? (
                activeItem.focusSegments.map((segment) => (
                  <span key={segment} style={chipStyle(T, false)}>
                    {segment}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: 11, color: T.muted }}>
                  No segment was measured yet for this evidence block.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {safeItems.length > 1 ? (
        <div
          style={{
            borderRadius: 32,
            border: `1px solid ${T.border}`,
            background: `linear-gradient(180deg, ${T.card}, ${T.paper})`,
            boxShadow: T.shadow,
            padding: 20,
            display: "grid",
            gap: 12,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 800, color: T.ink }}>
            Linked measured videos
          </div>
          {safeItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              style={{
                textAlign: "left",
                padding: 14,
                borderRadius: 18,
                border: `1px solid ${
                  item.id === activeItem.id ? T.royal : T.border
                }`,
                background:
                  item.id === activeItem.id
                    ? T.oliveSoft
                    : "rgba(255,255,255,0.04)",
                color: T.ink,
                cursor: "pointer",
                display: "grid",
                gap: 6,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800 }}>{item.title}</div>
              <div style={{ fontSize: 11, color: T.muted, lineHeight: 1.5 }}>
                {item.subtitle}
              </div>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
