import dynamic from "next/dynamic";

const PremiumGlobalReportSBM = dynamic(
  () => import("../../src/modules/premium-global-report-sbm/PremiumGlobalReportSBM"),
  { ssr: false }
);

export default function PremiumGlobalReportSBMPage() {
  return <PremiumGlobalReportSBM />;
}
