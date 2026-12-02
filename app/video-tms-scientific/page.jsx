"use client";

import dynamic from "next/dynamic";

const MMPoseScientificMotionEngine = dynamic(
  () => import("../../src/modules/video-tms/MMPoseScientificMotionEngine"),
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
        Chargement du moteur scientifique MMPose...
      </main>
    ),
  }
);

export default function Page() {
  return <MMPoseScientificMotionEngine />;
}
