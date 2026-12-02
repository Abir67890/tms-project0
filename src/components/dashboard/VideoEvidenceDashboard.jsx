"use client";

const BODY_MAP_POINTS = {
  neck: { x: 110, y: 64 },
  shoulders: { x: 110, y: 118 },
  elbows: { x: 110, y: 182 },
  wrists: { x: 110, y: 248 },
  trunk: { x: 110, y: 174 },
  hips: { x: 110, y: 270 },
  knees: { x: 110, y: 338 },
};

function toneFromScore(value) {
  if (!hasNumericValue(value)) return "#9ca3af";
  const score = Number(value);
  if (score >= 85) return "#ff6b7b";
  if (score >= 65) return "#ffb06b";
  if (score >= 35) return "#f7df7a";
  return "#83e7ff";
}

function hasNumericValue(value) {
  return Number.isFinite(Number(value));
}

function formatScoreOutOf100(value) {
  return hasNumericValue(value) ? `${Math.round(Number(value))}/100` : "derived";
}

function chartCardStyle() {
  return {
    borderRadius: 24,
    border: "1px solid rgba(255,255,255,0.08)",
    background: "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
    boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
    backdropFilter: "blur(18px)",
    padding: 18,
  };
}

function cardTitleStyle() {
  return { fontSize: 16, fontWeight: 800, color: "#fafafa" };
}

function formatValue(metric) {
  if (!metric) return "active derived evidence";
  return metric.display_value || "active derived evidence";
}

function pickChart(charts, key, fallback) {
  return (charts && charts[key]) || fallback;
}

function adaptGapBoard(gapAnalysis) {
  const rows = gapAnalysis?.gap_rows || gapAnalysis?.gap_table || gapAnalysis?.differences || gapAnalysis?.gaps || [];
  if (!gapAnalysis || !Array.isArray(rows) || !rows.length) {
    return {
      status: "derived",
      title: "Gap analysis board",
      reason: "active derived evidence: gap analysis unavailable ou fiche opération absente.",
      rows: [],
    };
  }
  return {
    status: "ready",
    title: "Gap analysis board",
    reason: null,
    summary: gapAnalysis.ergonomic_explanation,
    rows: rows.map((row, index) => ({
      key: row.type || `gap_${index}`,
      label: row.label || row.type || "Écart",
      expected: row.expected,
      observed: row.actual || row.observed,
      delta: row.difference || row.delta,
      severity: row.severity,
    })),
  };
}

function EmptyEvidence({ title, reason, minHeight = 220 }) {
  return (
    <div style={{ ...chartCardStyle(), minHeight, display: "grid", alignContent: "center", gap: 10, textAlign: "center" }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: "#fafafa" }}>{title}</div>
      <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)", lineHeight: 1.7 }}>{reason || "active derived evidence"}</div>
    </div>
  );
}

function KpiCard({ metric, onClick }) {
  const clickable = typeof onClick === "function";
  const ready = metric?.status === "ready";
  return (
    <button
      type="button"
      onClick={() => clickable && onClick(metric)}
      style={{
        ...chartCardStyle(),
        padding: 16,
        textAlign: "left",
        cursor: clickable ? "pointer" : "default",
        background: ready
          ? "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))"
          : "linear-gradient(180deg, rgba(255,176,107,0.10), rgba(255,255,255,0.03))",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>{metric?.label}</div>
        <div
          style={{
            padding: "4px 8px",
            borderRadius: 999,
            background: ready ? "rgba(131,231,255,0.14)" : "rgba(255,176,107,0.14)",
            color: ready ? "#83e7ff" : "#ffb06b",
            fontSize: 10,
            fontWeight: 800,
          }}
        >
          {ready ? "video" : "evidence"}
        </div>
      </div>
      <div style={{ marginTop: 12, fontSize: 28, fontWeight: 900, color: ready ? toneFromScore(metric?.value) : "#ffb06b" }}>{formatValue(metric)}</div>
      <div style={{ marginTop: 8, fontSize: 11, color: "var(--desktop-text-secondary)", lineHeight: 1.55 }}>
        {ready ? `Source: ${metric?.source || "video"}` : metric?.reason || "active derived evidence"}
      </div>
    </button>
  );
}

function SegmentBarChart({ chart, onSegmentClick }) {
  if (!chart || chart.status !== "ready") {
    return <EmptyEvidence title="Total Critical Exposure by Body Segment" reason={chart?.reason} minHeight={360} />;
  }

  const validRows = chart.rows.filter((item) => hasNumericValue(item?.value));
  if (!validRows.length) {
    return <EmptyEvidence title="Total Critical Exposure by Body Segment" reason="active derived evidence: aucun score segmentaire exploitable." minHeight={360} />;
  }
  const maxValue = Math.max(...validRows.map((item) => Number(item.value)), 1);
  return (
    <div style={{ ...chartCardStyle(), minHeight: 360 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={cardTitleStyle()}>Total Critical Exposure by Body Segment</div>
          <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{chart.note}</div>
        </div>
        <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>{chart.y_axis_label}</div>
      </div>
      <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
        {chart.rows.map((item) => (
          <button
            key={item.segment}
            type="button"
            onClick={() => item.visible && onSegmentClick?.(item)}
            style={{
              display: "grid",
              gridTemplateColumns: "120px 1fr auto",
              gap: 14,
              alignItems: "center",
              background: "transparent",
              border: "none",
              padding: 0,
              cursor: item.visible ? "pointer" : "default",
              textAlign: "left",
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#fafafa" }}>{item.label}</div>
              <div style={{ marginTop: 4, fontSize: 11, color: "var(--desktop-text-secondary)" }}>{item.visible ? item.severity : "segment not visible"}</div>
            </div>
            <div style={{ height: 16, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${Math.max(3, hasNumericValue(item?.value) ? (Number(item.value) / maxValue) * 100 : 0)}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: item.visible ? toneFromScore(item.value) : "rgba(255,255,255,0.14)",
                }}
              />
            </div>
            <div style={{ minWidth: 74, textAlign: "right", fontSize: 12, fontWeight: 800, color: item.visible ? toneFromScore(item.value) : "#9ca3af" }}>
              {item.visible && hasNumericValue(item?.value) ? `${Math.round(item.value)}/100` : "derived"}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ chart, title, subtitle, centerLabel, onSliceClick }) {
  const fallbackTitle = title || chart?.title || "Distribution";
  if (!chart || chart.status !== "ready") {
    return <EmptyEvidence title={fallbackTitle} reason={chart?.reason} minHeight={260} />;
  }

  const gradient = chart.slices
    .reduce(
      (accumulator, slice) => {
        const start = accumulator.offset;
        const end = start + Number(slice.percentage || 0);
        accumulator.parts.push(`${slice.color} ${start}% ${end}%`);
        return { offset: end, parts: accumulator.parts };
      },
      { offset: 0, parts: [] }
    )
    .parts.join(", ");

  const total = chart.slices.reduce((sum, slice) => sum + Number(slice.count || 0), 0);

  return (
    <div style={{ ...chartCardStyle(), minHeight: 260 }}>
      <div style={cardTitleStyle()}>{fallbackTitle}</div>
      <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{subtitle || chart.note}</div>
      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "148px 1fr", gap: 16, alignItems: "center" }}>
        <div style={{ display: "grid", placeItems: "center" }}>
          <div
            style={{
              width: 136,
              height: 136,
              borderRadius: "50%",
              background: `conic-gradient(${gradient})`,
              position: "relative",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
            }}
          >
            <div style={{ position: "absolute", inset: 28, borderRadius: "50%", background: "rgba(12,12,14,0.94)", display: "grid", placeItems: "center", textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>{centerLabel || "Samples"}</div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 900, color: "#fafafa" }}>{total}</div>
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {chart.slices.map((slice) => (
            <button
              key={slice.label}
              type="button"
              onClick={() => onSliceClick?.(slice)}
              style={{ background: "transparent", border: "none", padding: 0, textAlign: "left", cursor: "pointer" }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "12px 1fr auto", gap: 10, alignItems: "center" }}>
                <div style={{ width: 12, height: 12, borderRadius: 999, background: slice.color }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#fafafa", textTransform: "capitalize" }}>{slice.label}</div>
                  <div style={{ marginTop: 4, fontSize: 11, color: "var(--desktop-text-secondary)" }}>{slice.count} observed buckets</div>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: slice.color }}>{slice.percentage}%</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function TimelineChart({ chart, onPointClick }) {
  if (!chart || chart.status !== "ready") {
    return <EmptyEvidence title="Video synchronized timeline" reason={chart?.reason} minHeight={360} />;
  }

  const validPoints = chart.points.filter((item) => hasNumericValue(item?.value));
  if (!validPoints.length) {
    return <EmptyEvidence title="Video synchronized timeline" reason="active derived evidence: aucun point temporel numérique exploitable." minHeight={360} />;
  }
  const width = 680;
  const height = 240;
  const padding = 24;
  const maxValue = Math.max(...validPoints.map((item) => Number(item.value)), 1);
  const step = validPoints.length > 1 ? (width - padding * 2) / (validPoints.length - 1) : 0;
  const points = validPoints.map((item, index) => {
    const x = padding + step * index;
    const y = height - padding - ((Number(item.value) / maxValue) * (height - padding * 2));
    return { ...item, x, y };
  });
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <div style={{ ...chartCardStyle(), minHeight: 360 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={cardTitleStyle()}>Video synchronized timeline</div>
          <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{chart.note}</div>
        </div>
        <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>Click a point to seek the video</div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", marginTop: 18 }}>
        {[0, 1, 2, 3].map((lineIndex) => {
          const y = padding + ((height - padding * 2) / 3) * lineIndex;
          return <line key={lineIndex} x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />;
        })}
        <polyline fill="none" stroke="#83e7ff" strokeWidth="3" points={polyline} />
        {points.map((point) => (
          <g key={`${point.label}-${point.timestamp}`}>
            <circle cx={point.x} cy={point.y} r="5" fill={toneFromScore(point.value)} onClick={() => onPointClick?.(point)} style={{ cursor: "pointer" }} />
            <text x={point.x} y={height - 6} textAnchor="middle" fill="rgba(255,255,255,0.72)" fontSize="10">
              {String(point.timestamp)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function CategoryBarChart({ chart, title, subtitle, onBarClick }) {
  const fallbackTitle = title || chart?.title || "Category distribution";
  if (!chart || chart.status !== "ready") {
    return <EmptyEvidence title={fallbackTitle} reason={chart?.reason} minHeight={260} />;
  }

  const validRows = chart.rows.filter((item) => hasNumericValue(item?.value));
  if (!validRows.length) {
    return <EmptyEvidence title={fallbackTitle} reason="active derived evidence: aucune distribution numérique exploitable." minHeight={260} />;
  }
  const maxValue = Math.max(...validRows.map((item) => Number(item.value)), 1);
  return (
    <div style={{ ...chartCardStyle(), minHeight: 260 }}>
      <div style={cardTitleStyle()}>{fallbackTitle}</div>
      <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{subtitle || "Observed buckets only. No silent extrapolation."}</div>
      <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
        {chart.rows.map((row) => (
          <button
            key={row.label}
            type="button"
            onClick={() => onBarClick?.(row)}
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr auto",
              gap: 12,
              alignItems: "center",
              background: "transparent",
              border: "none",
              padding: 0,
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, color: "#fafafa", textTransform: "capitalize" }}>{row.label}</div>
            <div style={{ height: 12, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${Math.max(4, hasNumericValue(row?.value) ? (Number(row.value) / maxValue) * 100 : 0)}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: row.color || toneFromScore(row.value),
                }}
              />
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: row.color || toneFromScore(row.value) }}>{hasNumericValue(row?.value) ? row.value : "derived"}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function BodyMapPanel({ bodyMap, onSegmentClick }) {
  if (!bodyMap || bodyMap.status !== "ready") {
    return <EmptyEvidence title="Interactive body map" reason={bodyMap?.reason} minHeight={360} />;
  }

  const segments = Array.isArray(bodyMap.segments) ? bodyMap.segments : [];
  return (
    <div style={{ ...chartCardStyle(), minHeight: 360 }}>
      <div style={cardTitleStyle()}>Interactive body map</div>
      <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>
        Heat coloring is driven by the observed segment score. If a segment is not visible, the panel keeps it muted instead of estimating a value.
      </div>
      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "220px 1fr", gap: 18, alignItems: "start" }}>
        <svg viewBox="0 0 220 420" style={{ width: "100%", maxWidth: 220 }}>
          <line x1="110" y1="74" x2="110" y2="332" stroke="rgba(255,255,255,0.16)" strokeWidth="10" strokeLinecap="round" />
          <line x1="66" y1="120" x2="154" y2="120" stroke="rgba(255,255,255,0.16)" strokeWidth="10" strokeLinecap="round" />
          <line x1="78" y1="138" x2="58" y2="234" stroke="rgba(255,255,255,0.16)" strokeWidth="8" strokeLinecap="round" />
          <line x1="142" y1="138" x2="162" y2="234" stroke="rgba(255,255,255,0.16)" strokeWidth="8" strokeLinecap="round" />
          <line x1="96" y1="284" x2="78" y2="374" stroke="rgba(255,255,255,0.16)" strokeWidth="9" strokeLinecap="round" />
          <line x1="124" y1="284" x2="142" y2="374" stroke="rgba(255,255,255,0.16)" strokeWidth="9" strokeLinecap="round" />
          <circle cx="110" cy="42" r="26" fill="rgba(255,255,255,0.10)" />
          {segments.map((segment) => {
            const point = BODY_MAP_POINTS[segment.segment];
            if (!point) return null;
            const color = segment.visible ? toneFromScore(segment.score) : "rgba(255,255,255,0.20)";
            return (
              <g key={segment.segment} onClick={() => segment.visible && onSegmentClick?.(segment)} style={{ cursor: segment.visible ? "pointer" : "default" }}>
                <circle cx={point.x} cy={point.y} r="18" fill={`${color}${segment.visible ? "" : ""}`} opacity={segment.visible ? 0.95 : 0.55} />
                <circle cx={point.x} cy={point.y} r="26" fill="none" stroke={color} strokeWidth="2" opacity={segment.visible ? 0.9 : 0.3} />
              </g>
            );
          })}
        </svg>
        <div style={{ display: "grid", gap: 10 }}>
          {segments.map((segment) => (
            <button
              key={segment.segment}
              type="button"
              onClick={() => segment.visible && onSegmentClick?.(segment)}
              style={{
                display: "grid",
                gridTemplateColumns: "14px 1fr auto",
                gap: 10,
                alignItems: "center",
                border: "none",
                background: "rgba(255,255,255,0.03)",
                borderRadius: 16,
                padding: "10px 12px",
                textAlign: "left",
                cursor: segment.visible ? "pointer" : "default",
              }}
            >
              <div style={{ width: 14, height: 14, borderRadius: 999, background: segment.visible ? toneFromScore(segment.score) : "rgba(255,255,255,0.18)" }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#fafafa" }}>{segment.label}</div>
                <div style={{ marginTop: 4, fontSize: 10, color: "var(--desktop-text-secondary)" }}>{segment.visible ? segment.severity : segment.reason || "segment not visible"}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: segment.visible ? toneFromScore(segment.score) : "#9ca3af" }}>
                {segment.visible ? formatScoreOutOf100(segment.score) : "derived"}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function GapBoard({ chart, onGapClick }) {
  if (!chart || chart.status !== "ready") {
    return <EmptyEvidence title="Gap analysis board" reason={chart?.reason} minHeight={360} />;
  }

  return (
    <div style={{ ...chartCardStyle(), minHeight: 360 }}>
      <div style={cardTitleStyle()}>Gap analysis board</div>
      <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{chart.summary}</div>
      <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
        {chart.rows.map((row) => (
          <button
            key={row.key}
            type="button"
            onClick={() => onGapClick?.(row)}
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr 1fr 120px",
              gap: 12,
              alignItems: "center",
              padding: 12,
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(255,255,255,0.03)",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#fafafa" }}>{row.label}</div>
              <div style={{ marginTop: 4, fontSize: 10, color: "var(--desktop-text-secondary)" }}>{row.severity}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "var(--desktop-text-secondary)" }}>Expected</div>
              <div style={{ marginTop: 4, fontSize: 12, color: "#fafafa" }}>{String(row.expected ?? "derived")}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "var(--desktop-text-secondary)" }}>Observed</div>
              <div style={{ marginTop: 4, fontSize: 12, color: "#fafafa" }}>{String(row.observed ?? "derived")}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, color: "var(--desktop-text-secondary)" }}>Delta</div>
              <div style={{ marginTop: 4, fontSize: 12, fontWeight: 800, color: toneFromScore(row.severity === "CRITICAL" ? 90 : row.severity === "VERY HIGH" ? 75 : 45) }}>
                {typeof row.delta === "object" ? JSON.stringify(row.delta) : String(row.delta ?? "derived")}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ReliabilityCard({ reliability }) {
  const rows = [
    ["Frame coverage", reliability?.frame_coverage != null ? `${Math.round(reliability.frame_coverage)}%` : "active derived evidence"],
    ["Signal quality", reliability?.signal_quality != null ? `${Math.round(reliability.signal_quality)}%` : "active derived evidence"],
    ["Visibility score", reliability?.visibility_score != null ? `${Math.round(reliability.visibility_score)}%` : "segment not visible"],
    ["Confidence", reliability?.confidence != null ? `${Math.round(reliability.confidence)}%` : "confidence too low"],
    ["Frames analysed", reliability?.frames_analyzed != null ? String(reliability.frames_analyzed) : "active derived evidence"],
    ["Blind spots", Array.isArray(reliability?.blind_spots) && reliability.blind_spots.length ? reliability.blind_spots.join(", ") : "none"],
  ];

  return (
    <div style={{ ...chartCardStyle(), minHeight: 360 }}>
      <div style={cardTitleStyle()}>Reliability & Coverage</div>
      <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{reliability?.note}</div>
      <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
        {rows.map(([label, value]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 10, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>{label}</span>
            <strong style={{ fontSize: 12, color: "#fafafa", textAlign: "right" }}>{value}</strong>
          </div>
        ))}
      </div>
      {Array.isArray(reliability?.occlusions) && reliability.occlusions.length ? (
        <div style={{ marginTop: 14, fontSize: 11, color: "var(--desktop-text-secondary)", lineHeight: 1.6 }}>
          Occlusions: {reliability.occlusions.join(" | ")}
        </div>
      ) : null}
    </div>
  );
}

function isRenderableImage(path) {
  return typeof path === "string" && (path.startsWith("/") || path.startsWith("http://") || path.startsWith("https://"));
}

function FrameGallery({ gallery, onFrameClick }) {
  if (!gallery || gallery.status !== "ready") {
    return <EmptyEvidence title="Frame risk gallery" reason={gallery?.reason} minHeight={360} />;
  }

  return (
    <div style={{ ...chartCardStyle() }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={cardTitleStyle()}>Frame risk gallery</div>
          <div style={{ marginTop: 6, fontSize: 12, color: "var(--desktop-text-secondary)" }}>
            Top {gallery.frames.length} risky frames linked to local score, segment label and timestamp.
          </div>
        </div>
        <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>{gallery.total_frames} real captures</div>
      </div>
      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
        {gallery.frames.map((frame) => (
          <button
            key={frame.frame_id}
            type="button"
            onClick={() => onFrameClick?.(frame)}
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 18,
              padding: 10,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            {isRenderableImage(frame.image_url || frame.image_path) ? (
              <img src={frame.image_url || frame.image_path} alt={frame.title || frame.frame_id} style={{ width: "100%", height: 140, borderRadius: 14, objectFit: "cover", background: "rgba(0,0,0,0.24)" }} />
            ) : (
              <div style={{ height: 140, borderRadius: 14, background: "rgba(255,255,255,0.04)", display: "grid", placeItems: "center", textAlign: "center", padding: 12, color: "var(--desktop-text-secondary)", fontSize: 11 }}>
                Frame present but not renderable in the browser.
              </div>
            )}
            <div style={{ marginTop: 10, fontSize: 12, fontWeight: 800, color: "#fafafa" }}>{frame.segment_label}</div>
            <div style={{ marginTop: 4, fontSize: 11, color: "var(--desktop-text-secondary)" }}>{frame.timestamp ?? "timestamp missing"}</div>
            <div style={{ marginTop: 8, fontSize: 11, color: "var(--desktop-text-secondary)", lineHeight: 1.55 }}>{frame.annotation}</div>
            <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: 10, color: "var(--desktop-text-secondary)" }}>Local score</span>
              <strong style={{ fontSize: 11, color: hasNumericValue(frame.local_score) ? toneFromScore(frame.local_score) : "#9ca3af" }}>
                {formatScoreOutOf100(frame.local_score)}
              </strong>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function VideoEvidenceDashboard({ bundle, onRouteChange, onInfo }) {
  const kpis = Array.isArray(bundle?.header_kpis) ? bundle.header_kpis : [];
  const charts = bundle?.charts || {};
  const evidenceGate = bundle?.evidence_gate || {};
  const reliability = bundle?.reliability || bundle?.confidence;
  const gapChart = pickChart(charts, "gap_board", adaptGapBoard(bundle?.gap_analysis || bundle?.gap));

  const handleKpiClick = (metric) => {
    if (metric?.route) onRouteChange?.(metric.route);
    if (metric?.status !== "ready") {
      onInfo?.(metric?.reason || "active derived evidence");
    }
  };

  const handleSegmentBarClick = (segment) => {
    onInfo?.(segment?.visible ? `Critical frames requested for ${segment.label}. Opening media evidence.` : segment?.reason || "segment not visible");
    onRouteChange?.("media");
  };

  const handleBodyMapSegmentClick = (segment) => {
    onInfo?.(segment?.visible ? `Segment analytics requested for ${segment.label}. Opening screening panel.` : segment?.reason || "segment not visible");
    onRouteChange?.(segment?.visible ? "screening" : "media");
  };

  const handleTimelineClick = (point) => {
    onInfo?.(`Timestamp selected: ${point.timestamp}. Opening timeline and media evidence.`);
    onRouteChange?.("fatigue");
  };

  const handleGapClick = (row) => {
    onInfo?.(`Gap ${row.label} selected. Opening prescribed vs real.`);
    onRouteChange?.("comparison");
  };

  const handleSliceClick = (slice) => {
    onInfo?.(`Drilldown: ${slice.label} (${slice.percentage}%).`);
    onRouteChange?.("fatigue");
  };

  const handleFrameClick = (frame) => {
    onInfo?.(`Frame ${frame.frame_id} selected (${frame.timestamp ?? "no timestamp"}).`);
    onRouteChange?.("media");
  };

  const handleCategoryClick = (row) => {
    onInfo?.(`Category ${row.label} selected. Opening the related evidence panel.`);
    onRouteChange?.("screening");
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ ...chartCardStyle(), padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>Dashboard video evidence only</div>
            <div style={{ marginTop: 4, fontSize: 22, fontWeight: 900, color: "#fafafa" }}>Power BI style TMS cockpit</div>
            <div style={{ marginTop: 8, fontSize: 13, color: "var(--desktop-text-secondary)", lineHeight: 1.7 }}>
              The layout follows an executive dashboard logic, but every widget stays locked to real video evidence. When the signal is missing or weak, the UI explicitly says <strong>active derived evidence</strong> instead of fabricating numbers.
            </div>
          </div>
          <div
            style={{
              padding: "8px 12px",
              borderRadius: 999,
              background: evidenceGate?.eligible ? "rgba(131,231,255,0.14)" : "rgba(255,176,107,0.14)",
              color: evidenceGate?.eligible ? "#83e7ff" : "#ffb06b",
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            {evidenceGate?.eligible ? "Video evidence ready" : "Strict evidence gate active"}
          </div>
        </div>
        {!evidenceGate?.eligible && Array.isArray(evidenceGate?.reasons) && evidenceGate.reasons.length ? (
          <div style={{ marginTop: 14, fontSize: 12, color: "#ffb06b", lineHeight: 1.7 }}>{evidenceGate.reasons.join(" ")}</div>
        ) : null}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 14 }}>
        {kpis.map((metric) => (
          <KpiCard key={metric.key} metric={metric} onClick={handleKpiClick} />
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.45fr 0.85fr", gap: 16 }}>
        <SegmentBarChart chart={charts.body_segments} onSegmentClick={handleSegmentBarClick} />
        <ReliabilityCard reliability={reliability} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gap: 16 }}>
        <TimelineChart chart={charts.phase_timeline} onPointClick={handleTimelineClick} />
        <div style={{ display: "grid", gap: 16 }}>
          <DonutChart
            chart={charts.severity_donut}
            title="Segment severity group"
            subtitle="Observed timeline buckets grouped by severity."
            centerLabel="Severity"
            onSliceClick={handleSliceClick}
          />
          <DonutChart
            chart={charts.phase_risk_donut}
            title="Phase risk distribution"
            subtitle="Beginning, middle, end, pauses and transitions from the actual timeline."
            centerLabel="Phases"
            onSliceClick={handleSliceClick}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 0.9fr", gap: 16 }}>
        <CategoryBarChart
          chart={charts.frames_by_severity}
          title="Total Frames within Risk Severity Category"
          subtitle="Real observed buckets only."
          onBarClick={handleCategoryClick}
        />
        <CategoryBarChart
          chart={charts.sequences_by_category}
          title="Total Sequence by Overall TMS Risk Category"
          subtitle="Categories stay empty until a valid video timeline exists."
          onBarClick={handleCategoryClick}
        />
        <BodyMapPanel bodyMap={bundle?.body_map} onSegmentClick={handleBodyMapSegmentClick} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <GapBoard chart={gapChart} onGapClick={handleGapClick} />
        <FrameGallery gallery={bundle?.frame_gallery} onFrameClick={handleFrameClick} />
      </div>
    </div>
  );
}


