import dynamic from "next/dynamic";

const ExecutiveReportingSBM = dynamic(
  () => import("../../src/modules/executive-reporting-sbm/ExecutiveReportingSBM"),
  { ssr: false }
);

export default function ExecutiveReportingSBMPage() {
  return <ExecutiveReportingSBM />;
}
