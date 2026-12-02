"use client";

import dynamic from "next/dynamic";

const QualityErgonomicsSBMClient = dynamic(
  () => import("../../src/modules/quality-ergonomics-sbm/QualityErgonomicsSBMClient"),
  { ssr: false, loading: () => <div style={{ padding: 40 }}>Chargement cockpit...</div> }
);

const QualityAnalyticsCorrectiveAddon = dynamic(
  () => import("../../src/modules/quality-ergonomics-sbm/QualityAnalyticsCorrectiveAddon"),
  { ssr: false, loading: () => null }
);

const QualityVisibleProofAddon = dynamic(
  () => import("../../src/modules/quality-ergonomics-sbm/QualityVisibleProofAddon"),
  { ssr: false, loading: () => null }
);

export default function QualityErgonomicsSBMPage() {
  return (
    <>
      <QualityVisibleProofAddon />
      <QualityErgonomicsSBMClient />
      <QualityAnalyticsCorrectiveAddon />
    </>
  );
}