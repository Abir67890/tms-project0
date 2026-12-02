import { clampScore } from "../../utils/scoreHelpers";

export default function DeltaBarChart({ P, items }) {
  const safeItems = Array.isArray(items) ? items : [];
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {safeItems.map((item) => {
        const numeric = Number(item?.value);
        const hasValue = item?.value !== null && item?.value !== undefined && item?.value !== "" && Number.isFinite(numeric);
        const value = hasValue ? Math.abs(numeric) : 0;
        const width = `${clampScore(value)}%`;
        return (
          <div key={item.label} style={{ display: "grid", gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
              <span style={{ color: P.textSecondary }}>{item.label}</span>
              <span style={{ color: hasValue ? P.textPrimary : P.textMuted, fontWeight: 700 }}>{hasValue ? item.value : "derived"}</span>
            </div>
            {item?.helper ? <div style={{ fontSize: 10, color: P.textMuted }}>{item.helper}</div> : null}
            <div style={{ height: 10, borderRadius: 999, background: `${P.bgSecondary}88`, overflow: "hidden" }}>
              <div style={{ width, height: "100%", background: hasValue ? item.color || P.accentPurple : `${P.textMuted}44` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

