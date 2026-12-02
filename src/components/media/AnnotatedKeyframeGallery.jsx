function hasNumericValue(value) {
  return Number.isFinite(Number(value));
}

export default function AnnotatedKeyframeGallery({ P, items, emptyText }) {
  const safeItems = Array.isArray(items) ? items : [];
  if (!safeItems.length) {
    return (
      <div style={{ padding: 12, borderRadius: 12, background: `${P.bgSecondary}55`, border: `1px dashed ${P.borderGlow}`, color: P.textSecondary, fontSize: 11 }}>
        {emptyText || "No annotated media yet."}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
      {safeItems.map((item, index) => {
        const imageSrc = item.src || item.image_url || item.image_path || item.imagePath;
        const riskScore = item.linkedRiskScore ?? item.linked_risk_score ?? item.priorityScore ?? item.priority_score;
        const sourceUrl = item.sourceUrl || item.source_url;
        const sourceLabel = item.sourceLabel || item.source_label || "Open source";
        const segmentLabel = item.segmentLabel || item.segment_label || item.segment;

        return (
          <div key={item.id || item.frame_id || index} style={{ padding: 10, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
            {imageSrc ? (
              <div style={{ position: "relative", overflow: "hidden", borderRadius: 10 }}>
                <img
                  src={imageSrc}
                  alt={item.title || item.label || `Capture ${index + 1}`}
                  style={{ width: "100%", height: 132, objectFit: "cover", display: "block" }}
                />
                {hasNumericValue(riskScore) ? (
                  <div
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      padding: "4px 8px",
                      borderRadius: 999,
                      background: "rgba(8, 17, 27, 0.8)",
                      color: P.accentOrange,
                      fontSize: 10,
                      fontWeight: 800,
                    }}
                  >
                    {Math.round(Number(riskScore))}/100
                  </div>
                ) : null}
              </div>
            ) : null}
            <div style={{ fontSize: 11, fontWeight: 800, marginTop: imageSrc ? 8 : 0 }}>
              {item.title || item.label || `Capture ${index + 1}`}
            </div>
            <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary, lineHeight: 1.55 }}>
              {item.note || item.annotation || "Annotated capture"}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
              {segmentLabel ? (
                <span style={{ padding: "4px 8px", borderRadius: 999, fontSize: 10, border: `1px solid ${P.borderGlow}`, color: P.textSecondary }}>
                  {segmentLabel}
                </span>
              ) : null}
              {item.category || item.tag ? (
                <span style={{ padding: "4px 8px", borderRadius: 999, fontSize: 10, border: `1px solid ${P.borderGlow}`, color: P.accentCyan }}>
                  {item.category || item.tag}
                </span>
              ) : null}
            </div>
            {sourceUrl ? (
              <a href={sourceUrl} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, fontSize: 10, color: P.accentTeal }}>
                {sourceLabel}
              </a>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
