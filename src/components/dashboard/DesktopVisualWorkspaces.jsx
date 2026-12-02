"use client";



async function safeVideoPlay(videoEl, stream) {
  if (!videoEl) return;

  try {
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.autoplay = true;

    if (stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
    }

    if (videoEl.readyState < 1) {
      await new Promise((resolve) => {
        const done = () => {
          videoEl.removeEventListener("loadedmetadata", done);
          resolve();
        };
        videoEl.addEventListener("loadedmetadata", done, { once: true });
      });
    }

    const playPromise = safeVideoPlay(videoEl);

    if (playPromise && typeof playPromise.then === "function") {
      await playPromise;
    }
  } catch (err) {
    const msg = String(err?.message || err || "");

    if (
      err?.name === "AbortError" ||
      msg.includes("interrupted by a new load request") ||
      msg.includes("play() request was interrupted")
    ) {
      console.warn("Safe video play: interrupted play() ignored.");
      return;
    }

    console.error("Safe video play failed:", err);
  }
}
import { useMemo, useRef, useState } from "react";

import PowerBiExportManager from "../powerbi/PowerBiExportManager";

const BI_THEME = {
  bgSecondary: "rgba(14, 20, 28, 0.72)",
  borderGlow: "rgba(131,231,255,0.16)",
  textSecondary: "rgba(223,231,239,0.72)",
  textPrimary: "#f8fbff",
  bgCard: "rgba(8, 13, 20, 0.9)",
  accentAmber: "#ffb06b",
  accentCyan: "#83e7ff",
};

const BODY_POINTS = {
  neck: { x: 110, y: 52, radius: 16 },
  shoulders: { x: 110, y: 102, radius: 26 },
  elbows: { x: 110, y: 162, radius: 20 },
  wrists: { x: 110, y: 212, radius: 18 },
  trunk: { x: 110, y: 150, radius: 34 },
  hips: { x: 110, y: 232, radius: 24 },
  knees: { x: 110, y: 306, radius: 22 },
};

function safeNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function numericOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function hasNumericValue(value) {
  return Number.isFinite(Number(value));
}

function formatScoreOutOf100(value) {
  return hasNumericValue(value) ? `${Math.round(Number(value))}/100` : "derived";
}

function toneFromScore(value) {
  if (!hasNumericValue(value)) return "#9ca3af";
  const score = safeNumber(value, 0);
  if (score >= 85) return "#ff6b7b";
  if (score >= 65) return "#ffb06b";
  if (score >= 40) return "#f7df7a";
  return "#59d5c6";
}

function panelStyle(extra = {}) {
  return {
    borderRadius: 28,
    border: "1px solid rgba(255,255,255,0.08)",
    background: "linear-gradient(180deg, rgba(17,24,33,0.94), rgba(10,14,20,0.90))",
    boxShadow: "0 28px 60px rgba(0,0,0,0.28)",
    backdropFilter: "blur(22px)",
    overflow: "hidden",
    ...extra,
  };
}

function chipStyle(color, transparent = false) {
  return {
    padding: "7px 11px",
    borderRadius: 999,
    border: `1px solid ${transparent ? "rgba(255,255,255,0.12)" : `${color}40`}`,
    background: transparent ? "rgba(255,255,255,0.04)" : `${color}18`,
    color: transparent ? "#f3f7fb" : color,
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  };
}

function openUrl(url) {
  if (!url || typeof window === "undefined") return;
  window.open(url, "_blank", "noopener,noreferrer");
}

function formatValue(value, suffix = "") {
  if (value == null || value === "") return "active derived evidence";
  if (typeof value === "number") {
    return `${Math.round(value * 10) / 10}${suffix}`;
  }
  return `${value}${suffix}`;
}

function formatTimestamp(timestamp) {
  if (timestamp == null || timestamp === "") return "derived";
  if (typeof timestamp === "number") {
    const minutes = Math.floor(timestamp / 60);
    const seconds = Math.floor(timestamp % 60);
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return String(timestamp);
}

function parseTimestamp(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number") return value;
  const raw = String(value).trim();
  if (!raw) return null;
  if (/^\d+(\.\d+)?$/.test(raw)) return Number(raw);
  const parts = raw.split(":").map((item) => Number(item));
  if (parts.some((item) => Number.isNaN(item))) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}

function deriveSummaryFromAnalysis(item) {
  const result = item?.result || {};
  return {
    globalRisk: numericOrNull(result.global_risk_score ?? result.risk_score ?? result.fatigue_index),
    rula: numericOrNull(result.rula_score),
    reba: numericOrNull(result.reba_score),
    ocra: numericOrNull(result.ocra_score),
    fatigue: numericOrNull(result.fatigue_index),
    confidence: numericOrNull(result.confidence_index),
    duration: numericOrNull(result.duration_sec),
  };
}

function PanelShell({ title, subtitle, right, children, minHeight }) {
  return (
    <section style={panelStyle({ minHeight })}>
      <div style={{ padding: "18px 20px 0", display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#f8fbff" }}>{title}</div>
          {subtitle ? <div style={{ marginTop: 6, fontSize: 12, color: "rgba(223,231,239,0.74)", lineHeight: 1.6 }}>{subtitle}</div> : null}
        </div>
        {right || null}
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </section>
  );
}

function MiniKpi({ label, value, helper, tone }) {
  return (
    <div style={panelStyle()}>
      <div style={{ padding: 18 }}>
        <div style={{ fontSize: 11, color: "rgba(223,231,239,0.68)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 800 }}>{label}</div>
        <div style={{ marginTop: 12, fontSize: 34, fontWeight: 900, color: tone || "#f8fbff" }}>{value}</div>
        {helper ? <div style={{ marginTop: 8, fontSize: 11, color: "rgba(223,231,239,0.72)", lineHeight: 1.5 }}>{helper}</div> : null}
      </div>
    </div>
  );
}

function EmptyState({ title, reason, compact = false }) {
  return (
    <div
      style={{
        ...panelStyle(),
        minHeight: compact ? 160 : 240,
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        padding: 22,
      }}
    >
      <div style={{ maxWidth: 420 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#f8fbff" }}>{title}</div>
        <div style={{ marginTop: 10, fontSize: 12, color: "rgba(223,231,239,0.74)", lineHeight: 1.7 }}>{reason || "active derived evidence"}</div>
      </div>
    </div>
  );
}

function ScoreGauge({ value, max = 7, label, subtitle, warningText }) {
  if (!hasNumericValue(value)) {
    return <EmptyState title={label} reason={warningText || subtitle || "active derived evidence"} />;
  }
  const safeValue = Math.max(0, Math.min(max, safeNumber(value, 0)));
  const angle = -110 + (safeValue / max) * 220;
  const radius = 84;
  const cx = 110;
  const cy = 106;
  const segments = [
    { start: -110, end: -40, color: "#59d5c6" },
    { start: -40, end: 15, color: "#f7df7a" },
    { start: 15, end: 70, color: "#ffb06b" },
    { start: 70, end: 110, color: "#ff6b7b" },
  ];
  const polar = (deg, r = radius) => {
    const rad = (Math.PI / 180) * deg;
    return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
  };
  const describeArc = (start, end) => {
    const p1 = polar(start);
    const p2 = polar(end);
    const largeArc = Math.abs(end - start) > 180 ? 1 : 0;
    return `M ${p1.x} ${p1.y} A ${radius} ${radius} 0 ${largeArc} 1 ${p2.x} ${p2.y}`;
  };
  const needle = polar(angle, radius - 18);
  const tone = toneFromScore((safeValue / max) * 100);

  return (
    <PanelShell title={label} subtitle={subtitle} minHeight={316}>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <svg viewBox="0 0 220 150" style={{ width: "100%", maxWidth: 240 }}>
          {segments.map((segment, index) => (
            <path key={index} d={describeArc(segment.start, segment.end)} fill="none" stroke={segment.color} strokeWidth="18" strokeLinecap="round" />
          ))}
          <line x1={cx} y1={cy} x2={needle.x} y2={needle.y} stroke="#e8f1f8" strokeWidth="4" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="10" fill="#f8fbff" />
          <text x="18" y="134" fontSize="11" fill="rgba(223,231,239,0.68)">Lo</text>
          <text x="182" y="134" fontSize="11" fill="rgba(223,231,239,0.68)">High</text>
        </svg>
        <div style={{ marginTop: 6, fontSize: 34, fontWeight: 900, color: tone }}>{safeValue.toFixed(1).replace(".0", "")}</div>
        <div style={{ marginTop: 6, fontSize: 13, color: tone }}>{warningText || `${Math.round((safeValue / max) * 100)} / 100`}</div>
      </div>
    </PanelShell>
  );
}

function LineChart({ points, valueKey = "value", labelKey = "label", title, subtitle, color = "#ffb06b", onPointClick, minHeight = 260 }) {
  const validPoints = Array.isArray(points) ? points.filter((item) => hasNumericValue(item?.[valueKey])) : [];
  if (!validPoints.length) {
    return <EmptyState title={title} reason="active derived evidence: aucune serie temporelle exploitable." compact={minHeight < 220} />;
  }

  const width = 520;
  const height = 190;
  const padding = 24;
  const values = validPoints.map((item) => safeNumber(item?.[valueKey], 0));
  const maxValue = Math.max(...values, 1);
  const step = validPoints.length > 1 ? (width - padding * 2) / (validPoints.length - 1) : 0;
  const chartPoints = validPoints.map((item, index) => {
    const x = padding + step * index;
    const y = height - padding - (safeNumber(item?.[valueKey], 0) / maxValue) * (height - padding * 2);
    return { ...item, x, y };
  });
  const polyline = chartPoints.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <PanelShell title={title} subtitle={subtitle} minHeight={minHeight}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%" }}>
        {[0, 1, 2, 3].map((lineIndex) => {
          const y = padding + ((height - padding * 2) / 3) * lineIndex;
          return <line key={lineIndex} x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />;
        })}
        <polyline fill="none" stroke={color} strokeWidth="3" points={polyline} />
        {chartPoints.map((point, index) => (
          <g key={`${point[labelKey] || index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill={toneFromScore((safeNumber(point?.[valueKey], 0) / maxValue) * 100)}
              style={{ cursor: onPointClick ? "pointer" : "default" }}
              onClick={() => onPointClick?.(point)}
            />
            <text x={point.x} y={height - 6} textAnchor="middle" fill="rgba(223,231,239,0.72)" fontSize="10">
              {point[labelKey] || `P${index + 1}`}
            </text>
          </g>
        ))}
      </svg>
    </PanelShell>
  );
}

function HorizontalBars({ rows, title, subtitle, onRowClick, minHeight = 220, valueFormatter }) {
  const validRows = Array.isArray(rows) ? rows.filter((row) => hasNumericValue(row?.value)) : [];
  if (!validRows.length) {
    return <EmptyState title={title} reason="active derived evidence: aucune distribution exploitable." compact={minHeight < 220} />;
  }
  const maxValue = Math.max(...validRows.map((row) => safeNumber(row.value, 0)), 1);

  return (
    <PanelShell title={title} subtitle={subtitle} minHeight={minHeight}>
      <div style={{ display: "grid", gap: 12 }}>
        {validRows.map((row) => (
          <button
            key={row.key || row.label}
            type="button"
            onClick={() => onRowClick?.(row)}
            style={{ background: "transparent", border: "none", padding: 0, cursor: onRowClick ? "pointer" : "default", textAlign: "left" }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fbff" }}>{row.label}</div>
                {row.helper ? <div style={{ marginTop: 4, fontSize: 11, color: "rgba(223,231,239,0.72)" }}>{row.helper}</div> : null}
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: toneFromScore(row.value) }}>
                {valueFormatter ? valueFormatter(row.value, row) : formatValue(row.value)}
              </div>
            </div>
            <div style={{ marginTop: 8, height: 12, borderRadius: 999, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
              <div style={{ width: `${Math.max(4, (safeNumber(row.value, 0) / maxValue) * 100)}%`, height: "100%", borderRadius: 999, background: toneFromScore(row.value) }} />
            </div>
          </button>
        ))}
      </div>
    </PanelShell>
  );
}

function SeverityDonut({ slices, title, subtitle }) {
  if (!Array.isArray(slices) || !slices.length) {
    return <EmptyState title={title} reason="active derived evidence: repartition indisponible." compact />;
  }
  const parts = slices.reduce(
    (acc, slice) => {
      const start = acc.offset;
      const end = start + safeNumber(slice.percentage, 0);
      acc.parts.push(`${slice.color} ${start}% ${end}%`);
      acc.offset = end;
      return acc;
    },
    { offset: 0, parts: [] }
  );
  const total = slices.reduce((sum, slice) => sum + safeNumber(slice.count, 0), 0);

  return (
    <PanelShell title={title} subtitle={subtitle} minHeight={280}>
      <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 16, alignItems: "center" }}>
        <div style={{ display: "grid", placeItems: "center" }}>
          <div style={{ width: 138, height: 138, borderRadius: "50%", background: `conic-gradient(${parts.parts.join(", ")})`, position: "relative" }}>
            <div style={{ position: "absolute", inset: 28, borderRadius: "50%", background: "rgba(10,14,20,0.94)", display: "grid", placeItems: "center", textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "rgba(223,231,239,0.68)" }}>Buckets</div>
              <div style={{ marginTop: 4, fontSize: 26, fontWeight: 900, color: "#f8fbff" }}>{total}</div>
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {slices.map((slice) => (
            <div key={slice.label} style={{ display: "grid", gridTemplateColumns: "12px 1fr auto", gap: 10, alignItems: "center" }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, background: slice.color }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fbff", textTransform: "capitalize" }}>{slice.label}</div>
                <div style={{ marginTop: 4, fontSize: 11, color: "rgba(223,231,239,0.72)" }}>{slice.count} buckets observés</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: slice.color }}>{slice.percentage}%</div>
            </div>
          ))}
        </div>
      </div>
    </PanelShell>
  );
}

function BodyHeatMapCard({ bodyMap, onSelect }) {
  const segments = Array.isArray(bodyMap?.segments) ? bodyMap.segments : [];
  if (!segments.length) {
    return <EmptyState title="BodyMap" reason={bodyMap?.reason || "segment not visible"} compact />;
  }

  return (
    <PanelShell title="BodyMap" subtitle="Carte segmentaire issue de la heatmap vidéo et du screening.">
      <div style={{ display: "grid", placeItems: "center" }}>
        <svg viewBox="0 0 220 360" style={{ width: "100%", maxWidth: 220 }}>
          <defs>
            <filter id="bodyGlow">
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d="M110 24c-18 0-30 14-30 32 0 11 5 21 14 27-14 10-24 30-25 54l-19 49c-4 12 1 25 11 30 6 3 13 2 18-1l10-6v55l-20 62h20l20-56h2l20 56h20l-20-62v-55l10 6c5 3 12 4 18 1 10-5 15-18 11-30l-19-49c-1-24-11-44-25-54 9-6 14-16 14-27 0-18-12-32-30-32Z" fill="rgba(26, 38, 48, 0.95)" stroke="rgba(255,255,255,0.08)" />
          {segments.map((segment) => {
            const point = BODY_POINTS[segment.segment];
            if (!point) return null;
            const fill = segment.visible ? toneFromScore(segment.score) : "rgba(255,255,255,0.16)";
            return (
              <g key={segment.segment} filter="url(#bodyGlow)">
                <circle cx={point.x} cy={point.y} r={point.radius} fill={fill} opacity={0.9} />
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
        {segments.slice(0, 4).map((segment) => (
          <button
            key={segment.segment}
            type="button"
            onClick={() => onSelect?.(segment.segment)}
            style={{ background: "transparent", border: "none", padding: 0, cursor: onSelect ? "pointer" : "default", textAlign: "left" }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#f8fbff" }}>{segment.label}</div>
                <div style={{ marginTop: 4, fontSize: 11, color: "rgba(223,231,239,0.72)" }}>{segment.visible ? segment.severity : segment.reason}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: toneFromScore(segment.score) }}>{segment.visible ? formatScoreOutOf100(segment.score) : "derived"}</div>
            </div>
          </button>
        ))}
      </div>
    </PanelShell>
  );
}

function FrameGallery({ frames, title, subtitle, onFrameClick }) {
  if (!Array.isArray(frames) || !frames.length) {
    return <EmptyState title={title} reason="active derived evidence: aucune capture critique stockee." compact />;
  }

  return (
    <PanelShell title={title} subtitle={subtitle} minHeight={250}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        {frames.slice(0, 6).map((frame) => (
          <button
            key={frame.frame_id || `${frame.segment}-${frame.timestamp}`}
            type="button"
            onClick={() => onFrameClick?.(frame)}
            style={{ background: "transparent", border: "none", padding: 0, cursor: onFrameClick ? "pointer" : "default", textAlign: "left" }}
          >
            <div style={{ ...panelStyle({ borderRadius: 22, background: "linear-gradient(180deg, rgba(23,30,40,0.95), rgba(9,14,20,0.92))" }) }}>
              {frame.image_url ? (
                <img src={frame.image_url} alt={frame.title || "frame critique"} style={{ width: "100%", height: 124, objectFit: "cover", display: "block" }} />
              ) : (
                <div style={{ height: 124, display: "grid", placeItems: "center", color: "rgba(223,231,239,0.66)", fontSize: 12 }}>
                  Capture non accessible
                </div>
              )}
              <div style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <strong style={{ fontSize: 12, color: "#f8fbff" }}>{frame.segment_label || frame.title}</strong>
                  <span style={{ fontSize: 10, color: hasNumericValue(frame.local_score) ? toneFromScore(frame.local_score) : "#9ca3af" }}>
                    {hasNumericValue(frame.local_score) ? Math.round(Number(frame.local_score)) : "derived"}
                  </span>
                </div>
                <div style={{ marginTop: 6, fontSize: 11, color: "rgba(223,231,239,0.72)", lineHeight: 1.5 }}>{frame.annotation || "Frame critique reliee a la timeline."}</div>
                <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", gap: 8, fontSize: 10, color: "rgba(223,231,239,0.62)" }}>
                  <span>{formatTimestamp(frame.timestamp)}</span>
                  <span>{frame.confidence != null ? `${Math.round(frame.confidence)}%` : "confidence derived"}</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </PanelShell>
  );
}

function RadarFiveDChart({ dimensions }) {
  if (!Array.isArray(dimensions) || !dimensions.length) {
    return <EmptyState title="5D Multidimensional Analysis Module" reason="active derived evidence: dimensions 5D indisponibles." />;
  }
  const width = 420;
  const height = 320;
  const cx = width / 2;
  const cy = height / 2 + 10;
  const radius = 110;
  const angleStep = (Math.PI * 2) / dimensions.length;
  const polygonPoints = dimensions
    .map((dimension, index) => {
      const angle = -Math.PI / 2 + angleStep * index;
      const score = safeNumber(dimension.score, 0) / 100;
      return `${cx + Math.cos(angle) * radius * score},${cy + Math.sin(angle) * radius * score}`;
    })
    .join(" ");

  return (
    <PanelShell title="5D Multidimensional Analysis Module" subtitle="Synthese biomecanique, temporelle, organisationnelle, psychosociale et economique.">
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", maxWidth: 460 }}>
        {[0.25, 0.5, 0.75, 1].map((level) => {
          const ring = dimensions
            .map((_, index) => {
              const angle = -Math.PI / 2 + angleStep * index;
              return `${cx + Math.cos(angle) * radius * level},${cy + Math.sin(angle) * radius * level}`;
            })
            .join(" ");
          return <polygon key={level} points={ring} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />;
        })}
        {dimensions.map((dimension, index) => {
          const angle = -Math.PI / 2 + angleStep * index;
          const x = cx + Math.cos(angle) * radius;
          const y = cy + Math.sin(angle) * radius;
          return (
            <g key={dimension.key}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              <text x={cx + Math.cos(angle) * (radius + 26)} y={cy + Math.sin(angle) * (radius + 26)} textAnchor="middle" fill="#f8fbff" fontSize="11">
                {dimension.title.replace("Dimension ", "").replace(" - ", " ").slice(0, 18)}
              </text>
            </g>
          );
        })}
        <polygon points={polygonPoints} fill="rgba(131,231,255,0.20)" stroke="#83e7ff" strokeWidth="3" />
      </svg>
    </PanelShell>
  );
}

function StationHeatGrid({ historyItems }) {
  const cells = useMemo(() => {
    const grouped = new Map();
    (historyItems || []).forEach((item) => {
      const key = item?.station || item?.scenario || "poste-non-renseigne";
      const current = grouped.get(key) || { key, count: 0, scores: [], latest: item?.created_at || item?.createdAt };
      current.count += 1;
      current.scores.push(deriveSummaryFromAnalysis(item).globalRisk);
      current.latest = item?.created_at || item?.createdAt || current.latest;
      grouped.set(key, current);
    });
    return Array.from(grouped.values()).map((entry) => ({
      ...entry,
      average: entry.scores.length ? entry.scores.reduce((sum, value) => sum + value, 0) / entry.scores.length : null,
    }));
  }, [historyItems]);

  if (!cells.length) {
    return <EmptyState title="Multi-Dimensional TMS Risk Map" reason="active derived evidence: aucune analyse historisee pour construire une carte site/poste." />;
  }

  return (
    <PanelShell
      title="Multi-Dimensional TMS Risk Map"
      subtitle="Lecture agrégée par station réelle. Si le plan 3D d’usine n’existe pas, le cockpit affiche une matrice thermique par poste au lieu d’inventer une implantation."
      minHeight={420}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14 }}>
        {cells.map((cell) => (
          <div key={cell.key} style={{ ...panelStyle({ borderRadius: 22, background: "linear-gradient(180deg, rgba(245,248,252,0.94), rgba(234,238,243,0.92))", color: "#0c141c" }) }}>
            <div style={{ padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{cell.key}</div>
              <div style={{ marginTop: 10, height: 120, borderRadius: 18, background: "linear-gradient(180deg, rgba(13,20,28,0.12), rgba(13,20,28,0.05))", display: "grid", placeItems: "center", position: "relative", overflow: "hidden" }}>
                <div style={{ width: 76, height: 76, borderRadius: "50%", background: `${toneFromScore(cell.average)}c7`, boxShadow: `0 0 28px ${toneFromScore(cell.average)}` }} />
              </div>
              <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11 }}>
                <span style={{ color: "#4b5563" }}>Risque moyen</span>
                <strong style={{ color: toneFromScore(cell.average) }}>{hasNumericValue(cell.average) ? `${Math.round(cell.average)}/100` : "derived"}</strong>
              </div>
              <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#4b5563" }}>
                <span>Analyses</span>
                <strong style={{ color: "#0c141c" }}>{cell.count}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </PanelShell>
  );
}

export function DiagnosisRealtimeWorkspace({
  analysis,
  bundle,
  dashboard,
  videoSrc,
  uploadState,
  onPickVideo,
  onOpenCockpit,
  onRouteChange,
}) {
  const playerRef = useRef(null);
  const [selectedFrame, setSelectedFrame] = useState(null);
  const gate = dashboard?.evidence_gate || {};
  const eligible = Boolean(gate.eligible);
  const segments = Array.isArray(dashboard?.segments)
    ? dashboard.segments.filter((item) => item.visible && hasNumericValue(item?.value)).sort((a, b) => safeNumber(b.value, 0) - safeNumber(a.value, 0))
    : [];
  const timelinePoints = Array.isArray(dashboard?.charts?.phase_timeline?.points)
    ? dashboard.charts.phase_timeline.points.filter((item) => hasNumericValue(item?.value))
    : [];
  const frames = dashboard?.frame_gallery?.frames || dashboard?.frames || [];
  const rulaScore = eligible ? numericOrNull(bundle?.summary?.rula_score) : null;
  const rebaScore = eligible ? numericOrNull(bundle?.summary?.reba_score) : null;
  const summary = bundle?.summary || {};
  const videoLabel = analysis?.filename || uploadState?.file?.name || "video-non-renseignée";

  const handleTimelineClick = (point) => {
    const seconds = parseTimestamp(point?.timestamp);
    if (seconds == null || !playerRef.current) return;
    playerRef.current.currentTime = seconds;
    playerRef.current.play().catch(() => undefined);
  };

  const handleFrameClick = (frame) => {
    setSelectedFrame(frame);
    handleTimelineClick(frame);
    if (frame?.segment) {
      onRouteChange?.("media");
    }
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14 }}>
        <MiniKpi label="Frames analysées" value={eligible ? formatValue(summary.frames ?? summary.total_frames ?? dashboard?.kpis?.[0]?.value) : "active derived evidence"} helper={eligible ? "Provenance vidéo" : gate.reasons?.[0]} tone="#83e7ff" />
        <MiniKpi label="Risque global" value={eligible ? formatScoreOutOf100(summary.global_risk_score) : "active derived evidence"} helper={eligible ? summary.risk_band || "video" : gate.reasons?.[1]} tone={hasNumericValue(summary.global_risk_score) ? toneFromScore(summary.global_risk_score) : "#9ca3af"} />
        <MiniKpi label="Confiance" value={eligible && hasNumericValue(summary.confidence_index) ? `${Math.round(Number(summary.confidence_index))}%` : "confidence too low"} helper={eligible ? "Qualité du signal" : gate.reasons?.[0]} tone="#59d5c6" />
        <MiniKpi label="Micro-pauses" value={dashboard?.kpis?.find((item) => item.key === "micro_pauses_detected")?.display_value || "active derived evidence"} helper="Issues de la timeline vidéo" tone="#ffb06b" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.45fr 0.82fr", gap: 18 }}>
        <PanelShell
          title="Module de diagnostic biomécanique IA"
          subtitle="Vue desktop active de l’analyse vidéo. Le player affiche la vraie vidéo uploadée ; les overlays détaillés n’apparaissent que si le backend renvoie une preuve biomécanique exploitable."
          right={
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={onPickVideo} style={chipStyle("#83e7ff")}>Importer une vidéo</button>
              <button type="button" onClick={onOpenCockpit} style={chipStyle("#ffffff", true)}>Cockpit expert</button>
            </div>
          }
        >
          <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", background: "#020508" }}>
            {videoSrc ? (
              <video ref={playerRef} src={videoSrc} controls style={{ width: "100%", display: "block", minHeight: 540, background: "#000", objectFit: "cover" }} />
            ) : (
              <div style={{ minHeight: 540, display: "grid", placeItems: "center", color: "rgba(223,231,239,0.74)" }}>Aucune vidéo encore chargée.</div>
            )}

            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(180deg, rgba(2,8,12,0.18), transparent 20%, transparent 74%, rgba(2,8,12,0.34))" }} />

            <div style={{ position: "absolute", top: 16, left: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={chipStyle(eligible ? "#59d5c6" : "#ffb06b")}>{eligible ? "Analyse vidéo active" : "Evidence gating"}</span>
              <span style={chipStyle("#ffffff", true)}>{analysis?.operator || "opérateur non renseigné"}</span>
              <span style={chipStyle("#ffffff", true)}>{analysis?.station || "station non renseignée"}</span>
            </div>

            <div style={{ position: "absolute", top: 16, right: 16, display: "grid", gap: 8, maxWidth: 240 }}>
              {segments.slice(0, 3).map((segment) => (
                <div key={segment.segment} style={{ padding: "10px 12px", borderRadius: 16, border: `1px solid ${toneFromScore(segment.value)}55`, background: "rgba(6,10,15,0.72)", color: "#f8fbff", backdropFilter: "blur(12px)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 800 }}>{segment.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 900, color: toneFromScore(segment.value) }}>{formatScoreOutOf100(segment.value)}</span>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 10, color: "rgba(223,231,239,0.72)" }}>{segment.severity}</div>
                </div>
              ))}
            </div>

            {!eligible ? (
              <div style={{ position: "absolute", left: 20, bottom: 18, maxWidth: 380, padding: "16px 18px", borderRadius: 18, background: "rgba(9,14,20,0.84)", border: "1px solid rgba(255,176,107,0.28)", backdropFilter: "blur(14px)" }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#ffb06b" }}>Overlay biomécanique détaillé indisponible</div>
                <div style={{ marginTop: 8, fontSize: 12, color: "rgba(223,231,239,0.76)", lineHeight: 1.7 }}>
                  {(gate.reasons || []).join(" ") || "Le backend ne renvoie pas de keypoints / tracking stables. Le cockpit affiche la vraie vidéo, mais refuse de dessiner un faux squelette."}
                </div>
              </div>
            ) : null}

            <div style={{ position: "absolute", right: 16, bottom: 16, padding: "10px 12px", borderRadius: 14, background: "rgba(9,14,20,0.74)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(14px)", fontSize: 11, color: "rgba(223,231,239,0.74)" }}>
              {videoLabel}
            </div>
          </div>
        </PanelShell>

        <div style={{ display: "grid", gridTemplateRows: "auto auto 1fr", gap: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <BodyHeatMapCard bodyMap={dashboard?.body_map} onSelect={() => onRouteChange?.("screening")} />
            <ScoreGauge
              value={eligible && hasNumericValue(rulaScore) ? rulaScore : eligible && hasNumericValue(rebaScore) ? Math.min(7, (rebaScore / 12) * 7) : null}
              label={eligible && hasNumericValue(rulaScore) ? "RULA Score" : "Risk Gauge"}
              subtitle={eligible && rulaScore > 0 ? "Score observé dans l’analyse" : "Aucun score articulaire fiable"}
              warningText={eligible && hasNumericValue(rulaScore) ? `${Math.round(rulaScore)} ${summary.risk_band || ""}` : "active derived evidence"}
            />
          </div>

          <LineChart
            title="Fatigue Drift"
            subtitle="Buckets temporels réels issus de la timeline vidéo. Au clic, le player se place au timestamp demandé."
            points={timelinePoints}
            labelKey="label"
            valueKey="value"
            onPointClick={handleTimelineClick}
            minHeight={260}
          />

          <FrameGallery
            title="Top frames à risque"
            subtitle={selectedFrame ? `Sélection : ${selectedFrame.segment_label || selectedFrame.segment}` : "Les captures sont reliées aux segments critiques et à la timeline."}
            frames={frames}
            onFrameClick={handleFrameClick}
          />
        </div>
      </div>
    </div>
  );
}

export function PrescribedVsRealWorkbench({ gapAnalysis, topSegments }) {
  const expected = gapAnalysis?.expected || {};
  const observed = gapAnalysis?.observed || {};
  const delta = gapAnalysis?.delta || {};
  const rows = [
    {
      key: "cycle",
      label: "Temps de cycle",
      expected: expected.cycle_time_sec ? `${expected.cycle_time_sec} s` : "derived",
      observed: observed.cycle_time_sec ? `${observed.cycle_time_sec} s` : "derived",
      delta: delta.cycle_time_sec != null ? `${delta.cycle_time_sec} s` : "derived",
    },
    {
      key: "cadence",
      label: "Cadence",
      expected: expected.cadence_per_min ? `${expected.cadence_per_min}/min` : "derived",
      observed: observed.cadence_per_min ? `${observed.cadence_per_min}/min` : "derived",
      delta: delta.cadence_per_min != null ? `${delta.cadence_per_min}/min` : "derived",
    },
    {
      key: "posture",
      label: "Posture",
      expected: expected.prescribed_posture || expected.posture || "derived",
      observed: observed.observed_posture || "derived",
      delta: delta.posture?.changed ? "écart observé" : "stable",
    },
    {
      key: "reach",
      label: "Zone d’atteinte",
      expected: expected.reach_envelope || "derived",
      observed: observed.reach_envelope || "derived",
      delta: delta.reach_envelope?.changed ? "écart observé" : "stable",
    },
  ];

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <PanelShell title="Travail prescrit" subtitle="Ce que la fiche opératoire décrit réellement pour le poste.">
          <div style={{ display: "grid", gap: 12 }}>
            {rows.map((row) => (
              <div key={row.key} style={{ paddingBottom: 10, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize: 12, color: "rgba(223,231,239,0.68)" }}>{row.label}</div>
                <div style={{ marginTop: 6, fontSize: 14, fontWeight: 800, color: "#f8fbff" }}>{row.expected}</div>
              </div>
            ))}
          </div>
        </PanelShell>
        <PanelShell title="Travail réel observé" subtitle="Ce que la vidéo et les calculs montrent réellement.">
          <div style={{ display: "grid", gap: 12 }}>
            {rows.map((row) => (
              <div key={row.key} style={{ paddingBottom: 10, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize: 12, color: "rgba(223,231,239,0.68)" }}>{row.label}</div>
                <div style={{ marginTop: 6, fontSize: 14, fontWeight: 800, color: "#f8fbff" }}>{row.observed}</div>
                <div style={{ marginTop: 4, fontSize: 11, color: toneFromScore(gapAnalysis?.deviation_score) }}>Delta: {row.delta}</div>
              </div>
            ))}
          </div>
        </PanelShell>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 18 }}>
        <PanelShell title="Tableau d’écart" subtitle="Vue structurée des écarts, de leur sévérité et de leur effet ergonomique probable.">
          <div style={{ display: "grid", gap: 12 }}>
            {(gapAnalysis?.differences || rows.map((row) => `${row.label}: ${row.delta}`)).slice(0, 6).map((item, index) => (
              <div key={`${item}-${index}`} style={{ padding: 14, borderRadius: 18, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong style={{ color: "#f8fbff", fontSize: 13 }}>Écart {index + 1}</strong>
                  <span style={{ color: toneFromScore(gapAnalysis?.deviation_score), fontSize: 12, fontWeight: 800 }}>{gapAnalysis?.deviation_severity || "à confirmer"}</span>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "rgba(223,231,239,0.76)", lineHeight: 1.7 }}>{item}</div>
              </div>
            ))}
          </div>
        </PanelShell>

        <div style={{ display: "grid", gap: 18 }}>
          <PanelShell title="Interprétation ergonomique" subtitle="Lecture terrain, qualité, production et contraintes organisationnelles.">
            <div style={{ display: "grid", gap: 10 }}>
              {[gapAnalysis?.ergonomic_explanation, gapAnalysis?.work_psychology_explanation, gapAnalysis?.production_explanation, gapAnalysis?.quality_explanation]
                .filter(Boolean)
                .map((item, index) => (
                  <div key={index} style={{ fontSize: 12, color: "rgba(223,231,239,0.76)", lineHeight: 1.7 }}>{item}</div>
                ))}
            </div>
          </PanelShell>
          <HorizontalBars
            title="Segments les plus impactés"
            subtitle="Priorités prévention qui ressortent de l’analyse segmentaire actuelle."
            rows={(topSegments || []).slice(0, 4).map((segment) => ({
              label: segment.label_fr || segment.segment,
              value: numericOrNull(segment.segment_score ?? segment.score),
              helper: segment.probable_tms_disorder || segment.probable_disorder,
            }))}
            valueFormatter={(value) => `${Math.round(value)}/100`}
          />
        </div>
      </div>
    </div>
  );
}



