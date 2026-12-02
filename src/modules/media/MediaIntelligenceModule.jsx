"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import { useMemo } from "react";

import AnnotatedKeyframeGallery from "../../components/media/AnnotatedKeyframeGallery";
import CardShell from "../../components/common/CardShell";

function normalizeDashboardFrames(frameGallery) {
  const frames = Array.isArray(frameGallery?.frames) ? frameGallery.frames : [];
  return frames.map((frame) => ({
    id: frame.frame_id,
    title: frame.title || frame.segment_label || "Frame critique",
    annotation: frame.annotation,
    segment_label: frame.segment_label,
    segment: frame.segment,
    image_url: frame.image_url,
    image_path: frame.image_path,
    linked_risk_score: frame.local_score,
    category: frame.risk_level || frame.severity,
    note: frame.annotation,
    source_label: frame.timestamp,
  }));
}

export default function MediaIntelligenceModule({ P, mediaBundle, screening, analysis, dashboardBundle }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const referenceItems = Array.isArray(mediaBundle?.reference_media)
    ? mediaBundle.reference_media
    : [];
  const captureItems = useMemo(() => {
    if (Array.isArray(mediaBundle?.captures) && mediaBundle.captures.length) {
      return mediaBundle.captures;
    }
    return normalizeDashboardFrames(dashboardBundle?.frame_gallery);
  }, [dashboardBundle, mediaBundle]);

  return (
    <CardShell
      P={P}
      title="Measured visual evidence gallery"
      subtitle="Only visuals linked to the uploaded evidence are displayed here"
      accent={P.accentOrange}
    >
      <div style={{ display: "grid", gap: 14 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8, color: P.textPrimary }}>Linked evidence visuals</div>
          <AnnotatedKeyframeGallery P={P} items={referenceItems} emptyText="No measured evidence visual is attached to this analysis yet." />
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8, color: P.textPrimary }}>Captures et annotations de l'analyse</div>
          <AnnotatedKeyframeGallery P={P} items={captureItems} emptyText="Aucune capture extraite automatiquement pour cette analyse." />
        </div>
      </div>
    </CardShell>
  );
}

