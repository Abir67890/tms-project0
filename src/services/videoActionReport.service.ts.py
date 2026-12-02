export async function uploadVideoForActionReport(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    "http://127.0.0.1:8000/analysis/video-to-action-report",
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Erreur pendant l'analyse vidéo");
  }

  return response.json();
}