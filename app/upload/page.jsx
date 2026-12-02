import CockpitRoutePage from "../CockpitRoutePage";

export default function UploadPage() {
  return (
    <CockpitRoutePage
      title="Upload & Video Evidence Pipeline"
      subtitle="Import vidéo local, relance d’analyse, reprise de session et synchronisation desktop sur le pipeline d’analyse réel."
      initialView="upload"
    />
  );
}

