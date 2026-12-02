"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import { useMemo } from "react";

import CardShell from "../../components/common/CardShell";
import PowerBiExportManager from "../../components/powerbi/PowerBiExportManager";
import { buildPowerBiPreview } from "../../utils/powerBiPreview";
import ReferenceCarousel from "../../components/common/ReferenceCarousel";

export default function PowerBiModule({ P, exportBundle, analysisId, suite, observed, mediaBundle, operatorName, stationMode, scenarioMode }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const previewBundle = useMemo(
    () =>
      buildPowerBiPreview({
        analysisId,
        suite,
        observed,
        mediaBundle,
        operatorName,
        stationMode,
        scenarioMode,
      }),
    [analysisId, mediaBundle, observed, operatorName, scenarioMode, stationMode, suite]
  );

  const effectiveBundle = exportBundle || previewBundle;

  return (
    <CardShell
      P={P}
      title="Power BI Export Layer"
      subtitle="Tables analytiques 5D, previsualisation data mart, alertes et specifications dashboard"
      accent={P.accentTeal}
    >
      <PowerBiExportManager P={P} exportBundle={effectiveBundle} analysisId={analysisId} />
      <div style={{ marginTop: 16 }}>
        <ReferenceCarousel
          items={mediaBundle?.reference_media || mediaBundle?.captures || []}
          title="Measured visuals linked to the data mart"
        />
      </div>
    </CardShell>
  );
}

