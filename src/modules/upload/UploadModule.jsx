"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import CardShell from "../../components/common/CardShell";

export default function UploadModule({ P, fileName, status }) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <CardShell P={P} title="Upload Module" subtitle="Current upload state and traceability" accent={P.accentCyan}>
      <div style={{ fontSize: 12, color: P.textSecondary, lineHeight: 1.7 }}>
        File: {fileName || "none selected"}
        <br />
        Status: {status || "idle"}
      </div>
    </CardShell>
  );
}

