"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import InteractiveBodyMap from "../../components/bodymap/InteractiveBodyMap";
import SegmentDiagnosticPanel from "../../components/bodymap/SegmentDiagnosticPanel";
import CardShell from "../../components/common/CardShell";
import ReferenceCarousel from "../../components/common/ReferenceCarousel";

export default function TmsDiagnosticModule({
  P,
  screening,
  activeSegment,
  setActiveSegment,
  evidenceItems = [],
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <CardShell
      P={P}
      title="Advanced TMS Probable Screening"
      subtitle="Safe wording for probable screening, estimated risk, and prevention priorities"
      accent={P.accentRed}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 14 }}>
        <InteractiveBodyMap P={P} screening={screening} activeSegment={activeSegment} onSelect={setActiveSegment} />
        <SegmentDiagnosticPanel
          P={P}
          segment={activeSegment}
          data={screening?.by_segment?.[activeSegment] || screening?.segments?.find((entry) => entry.segment === activeSegment)}
        />
      </div>
      <div style={{ marginTop: 16 }}>
        <ReferenceCarousel items={evidenceItems} title="Linked measured visuals" />
      </div>
    </CardShell>
  );
}

