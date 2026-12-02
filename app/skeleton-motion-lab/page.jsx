"use client";

import dynamic from "next/dynamic";

const SkeletonMotionLab = dynamic(
  () => import("../../src/modules/skeleton-motion-lab/SkeletonMotionLab"),
  {
    ssr: false,
    loading: () => (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#05070b",
          color: "#eef5ff",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        Chargement du laboratoire squelette analytique...
      </main>
    ),
  }
);

export default function Page() {
  return <SkeletonMotionLab />;
}
