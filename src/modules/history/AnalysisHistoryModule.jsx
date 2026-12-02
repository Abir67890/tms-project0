"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import CardShell from "../../components/common/CardShell";

export default function AnalysisHistoryModule({ P, history }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const items = Array.isArray(history) ? history.slice(0, 8) : [];
  return (
    <CardShell P={P} title="Analysis History" subtitle="Recent sessions and evolution anchors" accent={P.accentPurple}>
      <div style={{ display: "grid", gap: 8 }}>
        {items.map((item) => (
          <div key={item.id} style={{ padding: 10, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
            <div style={{ fontSize: 12, fontWeight: 800 }}>{item.id}</div>
            <div style={{ marginTop: 4, fontSize: 11, color: P.textSecondary }}>
              {item.operator} · {item.station} · {item.date}
            </div>
          </div>
        ))}
      </div>
    </CardShell>
  );
}

