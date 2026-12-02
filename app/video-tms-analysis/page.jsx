"use client";

import dynamic from "next/dynamic";

const VideoTMSUploadAnalyzer = dynamic(
  () => import("../../src/modules/video-tms/VideoTMSUploadAnalyzer"),
  {
    ssr: false,
    loading: () => (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#05070B",
          color: "#EEF5FF",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        Chargement analyse vidéo TMS...
      </main>
    ),
  }
);

export default function VideoTMSAnalysisPage() {
  return <VideoTMSUploadAnalyzer />;
}
