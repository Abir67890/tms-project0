"use client";

function normalizeItem(item, index) {
  const safeItem = item && typeof item === "object" ? item : {};
  const src = safeItem.src || safeItem.image_url || safeItem.image_path || "";
  if (!src) return null;

  return {
    id: safeItem.id || safeItem.frame_id || `evidence-visual-${index}`,
    src,
    title:
      safeItem.title ||
      safeItem.label ||
      safeItem.segment_label ||
      safeItem.segmentLabel ||
      `Evidence ${index + 1}`,
    annotation:
      safeItem.annotation ||
      safeItem.note ||
      safeItem.caption ||
      "Measured visual evidence linked to the active analysis.",
  };
}

export default function ReferenceCarousel({
  items = [],
  title = "Measured visual evidence",
}) {
  const safeItems = Array.isArray(items)
    ? items.map(normalizeItem).filter(Boolean)
    : [];

  if (!safeItems.length) {
    return (
      <div
        style={{
          padding: 12,
          borderRadius: 12,
          border: "1px dashed rgba(255,255,255,0.12)",
          background: "rgba(255,255,255,0.03)",
          color: "var(--desktop-text-secondary)",
          fontSize: 11,
          lineHeight: 1.6,
        }}
      >
        No measured visual evidence is attached to this analysis yet.
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: "#fafafa" }}>
        {title}
      </div>
      <div
        style={{
          display: "grid",
          gridAutoFlow: "column",
          gridAutoColumns: "180px",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 6,
        }}
      >
        {safeItems.map((item) => (
          <div
            key={item.id}
            style={{
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.03)",
              padding: 10,
              display: "grid",
              gap: 8,
              minHeight: 200,
            }}
          >
            <img
              src={item.src}
              alt={item.title}
              style={{
                width: "100%",
                height: 110,
                objectFit: "cover",
                borderRadius: 10,
                background: "rgba(0,0,0,0.18)",
              }}
            />
            <div style={{ fontSize: 12, fontWeight: 800, color: "#fafafa" }}>
              {item.title}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--desktop-text-secondary)",
                lineHeight: 1.5,
              }}
            >
              {item.annotation}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
