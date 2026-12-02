import CockpitRoutePage from "../CockpitRoutePage";

export default function BackendPage() {
  return (
    <CockpitRoutePage
      title="Backend Monitor & Platform Health"
      subtitle="Latence, statut backend, traces d’audit, readiness de la plateforme et monitoring des services scientifiques."
      initialView="backend"
    />
  );
}

