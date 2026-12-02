"use client";

import ReportStudioA4SBM from "../../src/modules/report-studio-a4-sbm/ReportStudioA4SBM";
import VideoEvidenceOutsideReportSBM from "../../src/modules/report-studio-a4-sbm/VideoEvidenceOutsideReportSBM";

export default function GlobalReportingSBMPage() {
  return (
    <main style={{ background: "#e5e7eb", minHeight: "100vh", padding: 0 }}>
      <VideoEvidenceOutsideReportSBM />
      <ReportStudioA4SBM />
    </main>
  );
}
