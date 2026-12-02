import dynamic from "next/dynamic";

const QualityErgonomicsSBM = dynamic(
  () => import("../../src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM"),
  { ssr: false }
);

export default function QualityErgonomicsSBMPage() {
  return <QualityErgonomicsSBM />;
}
