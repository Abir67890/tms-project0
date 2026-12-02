import { useMemo, useState } from "react";

import EvidenceBadge from "../common/EvidenceBadge";
import { segmentTone } from "../../utils/riskHelpers";

const SEGMENT_ORDER = ["neck", "shoulders", "elbows", "wrists", "trunk", "hips", "knees"];

const HOTSPOT_MAP = {
  neck: [{ top: "13%", left: "49%" }],
  shoulders: [
    { top: "24%", left: "32%" },
    { top: "24%", left: "66%" },
  ],
  elbows: [
    { top: "42%", left: "27%" },
    { top: "42%", left: "71%" },
  ],
  wrists: [
    { top: "64%", left: "22%" },
    { top: "64%", left: "76%" },
  ],
  trunk: [{ top: "49%", left: "49%" }],
  hips: [
    { top: "71%", left: "42%" },
    { top: "71%", left: "57%" },
  ],
  knees: [
    { top: "87%", left: "43%" },
    { top: "87%", left: "57%" },
  ],
};

function resolveSegmentEntry(screening, segment) {
  return screening?.by_segment?.[segment] || screening?.segments?.find((entry) => entry.segment === segment) || {};
}

function hasSegmentEvidence(item) {
  return Boolean(
    item &&
      (
        item.segment_score != null ||
        item.exposure_index != null ||
        item.confidence_index != null ||
        item.probable_tms_disorder ||
        item.probable_disorder
      )
  );
}

function formatScore(item) {
  if (!hasSegmentEvidence(item)) return "not measured";
  const value = item.segment_score ?? item.exposure_index;
  return value == null ? "not measured" : `${Math.round(value)}/100`;
}

function resolveSegmentVisualScore(item) {
  const value = item?.segment_score ?? item?.exposure_index;
  return Number.isFinite(Number(value)) ? Number(value) : null;
}

function FloatingMetric({ title, value, helper, color, side = "left" }) {
  return (
    <div
      style={{
        position: "absolute",
        [side]: 18,
        padding: "12px 14px",
        borderRadius: 18,
        border: `1px solid ${color}44`,
        background: "linear-gradient(180deg, rgba(9,16,24,0.86), rgba(17,26,34,0.72))",
        backdropFilter: "blur(16px)",
        boxShadow: `0 20px 42px ${color}18`,
        minWidth: 148,
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.62)", fontWeight: 800 }}>{title}</div>
      <div style={{ marginTop: 8, fontSize: 24, fontWeight: 900, color }}>{value}</div>
      {helper ? <div style={{ marginTop: 6, fontSize: 11, color: "rgba(255,255,255,0.72)", lineHeight: 1.4 }}>{helper}</div> : null}
    </div>
  );
}

export default function InteractiveBodyMap({ P, screening, activeSegment, onSelect }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  const segments = useMemo(
    () =>
      SEGMENT_ORDER.map((segment) => {
        const item = resolveSegmentEntry(screening, segment);
        const visible = hasSegmentEvidence(item);
        return {
          segment,
          item,
          visible,
          color: visible ? segmentTone(P, resolveSegmentVisualScore(item) ?? 0) : `${P.textMuted}88`,
        };
      }),
    [P, screening]
  );

  const focusSegment = hoveredSegment || activeSegment || "trunk";
  const focusEntry = segments.find((entry) => entry.segment === focusSegment) || segments[0] || { item: {}, color: P.accentCyan };
  const focusItem = focusEntry.item || {};

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 28,
          border: `1px solid ${P.borderGlow}`,
          background: "linear-gradient(180deg, rgba(7,12,18,0.98), rgba(12,19,28,0.92))",
          boxShadow: `${P.shadow}, 0 0 40px rgba(131,231,255,0.12)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 20% 22%, rgba(131,231,255,0.18), transparent 18%), radial-gradient(circle at 78% 16%, rgba(255,107,123,0.12), transparent 22%), linear-gradient(180deg, rgba(255,255,255,0.04), transparent 32%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", padding: 18, display: "grid", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.58)", fontWeight: 800 }}>
                Dynamic anatomy map
              </div>
              <div style={{ marginTop: 8, fontSize: 24, fontWeight: 900, color: "#f8fbff", fontFamily: "var(--premium-display)" }}>
                Body segments luminous view
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,0.68)", lineHeight: 1.6 }}>
                Clique sur une zone ou survole un segment pour faire ressortir les points de vigilance, le score et la confiance.
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end", alignItems: "center" }}>
              <EvidenceBadge P={P} status={focusEntry.visible ? "measured" : "unavailable"} label={focusItem.label_fr || focusSegment} />
              <EvidenceBadge P={P} status={focusEntry.visible ? "documented" : "unavailable"} label={focusEntry.visible ? "segment visible" : "not measured"} />
            </div>
          </div>

          <div
            style={{
              position: "relative",
              minHeight: 580,
              borderRadius: 24,
              overflow: "hidden",
              border: `1px solid rgba(255,255,255,0.08)`,
              background:
                "radial-gradient(circle at 50% 14%, rgba(255,255,255,0.08), transparent 16%), radial-gradient(circle at 18% 80%, rgba(131,231,255,0.10), transparent 22%), linear-gradient(180deg, #04080c 0%, #0a1118 100%)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "linear-gradient(rgba(131,231,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(131,231,255,0.07) 1px, transparent 1px)",
                backgroundSize: "34px 34px",
                opacity: 0.55,
                pointerEvents: "none",
              }}
            />

            <img
              src="/reference-media/anatomy-immersive-reference.jpg"
              alt="Reference anatomique immersive"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.92,
                filter: "saturate(1.08) contrast(1.05)",
                animation: "anatomyFloat 8s ease-in-out infinite",
              }}
            />

            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(2,6,10,0.10), rgba(2,6,10,0.24)), radial-gradient(circle at 50% 46%, rgba(131,231,255,0.10), transparent 26%)",
                pointerEvents: "none",
              }}
            />

            <FloatingMetric
              title="Score segmentaire"
              value={formatScore(focusItem)}
              helper={focusEntry.visible ? focusItem.severity || "Surveillance" : "Segment non mesurable avec fiabilite suffisante"}
              color={focusEntry.color}
              side="left"
            />
            <FloatingMetric
              title="Confiance"
              value={focusEntry.visible && focusItem.confidence_index != null ? `${Math.round(focusItem.confidence_index)}/100` : "not measured"}
              helper={focusEntry.visible ? focusItem.urgency_level || "Lecture probabiliste" : "No measured confidence is available for this segment yet."}
              color="#89ecff"
              side="right"
            />

            <div
              style={{
                position: "absolute",
                left: 18,
                right: 18,
                bottom: 18,
                padding: "14px 16px",
                borderRadius: 20,
                border: `1px solid ${focusEntry.color}30`,
                background: "linear-gradient(180deg, rgba(7,15,20,0.76), rgba(7,15,20,0.56))",
                backdropFilter: "blur(14px)",
                boxShadow: `0 18px 32px ${focusEntry.color}16`,
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.54)", fontWeight: 800 }}>
                Hypothese biomecanique
              </div>
              <div style={{ marginTop: 8, color: "#f7fbff", fontSize: 13, lineHeight: 1.65 }}>
                {focusEntry.visible
                  ? focusItem.task_related_explanation || "Selectionne un segment pour afficher l'explication biomecanique et la logique preventive."
                  : "Aucune lecture biomecanique robuste pour ce segment avec les preuves actuellement disponibles."}
              </div>
            </div>

            {segments.map(({ segment, item, color, visible }) =>
              (HOTSPOT_MAP[segment] || []).map((point, index) => {
                const active = focusSegment === segment;
                return (
                  <button
                    key={`${segment}-${index}`}
                    type="button"
                    onClick={() => onSelect?.(segment)}
                    onMouseEnter={() => setHoveredSegment(segment)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    style={{
                      position: "absolute",
                      top: point.top,
                      left: point.left,
                      transform: "translate(-50%, -50%)",
                      width: active ? 28 : 22,
                      height: active ? 28 : 22,
                      borderRadius: "50%",
                      border: `2px solid ${active ? "#ffffff" : color}`,
                      background: visible ? `radial-gradient(circle, ${color} 0%, ${color}66 40%, rgba(255,255,255,0.08) 100%)` : "radial-gradient(circle, rgba(148,163,184,0.45) 0%, rgba(148,163,184,0.16) 46%, rgba(255,255,255,0.04) 100%)",
                      boxShadow: visible ? (active ? `0 0 0 8px ${color}16, 0 0 34px ${color}` : `0 0 18px ${color}88`) : "none",
                      cursor: "pointer",
                      zIndex: 3,
                      animation: visible ? (active ? "anatomyGlow 2.2s ease-in-out infinite" : "pulseDot 1.6s ease-in-out infinite") : "none",
                      opacity: visible ? 1 : 0.55,
                    }}
                    aria-label={item.label_fr || segment}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
        {segments.map(({ segment, item, color, visible }) => {
          const active = activeSegment === segment;
          return (
            <button
              key={segment}
              type="button"
              onClick={() => onSelect?.(segment)}
              onMouseEnter={() => setHoveredSegment(segment)}
              onMouseLeave={() => setHoveredSegment(null)}
              style={{
                textAlign: "left",
                padding: "12px 14px",
                borderRadius: 18,
                border: `1px solid ${active ? color : P.borderGlow}`,
                background: active && visible ? `linear-gradient(180deg, ${color}18, rgba(255,255,255,0.04))` : `${P.bgSecondary}66`,
                color: P.textPrimary,
                cursor: "pointer",
                boxShadow: active && visible ? `0 18px 30px ${color}18` : "none",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                <span style={{ fontWeight: 800 }}>{item.label_fr || segment}</span>
                <span style={{ color: visible ? color : P.textMuted, fontWeight: 900 }}>{visible ? formatScore(item) : "not measured"}</span>
              </div>
              <div style={{ marginTop: 6, fontSize: 10, color: P.textSecondary, lineHeight: 1.5 }}>
                {visible ? item.urgency_level || item.severity || "Monitoring" : "Not measured"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

