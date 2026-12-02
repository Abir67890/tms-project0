export const PHASES = [
  "Préparation",
  "Mise en place matière",
  "Contrôle matière",
  "Calcul / repérage",
  "Coupe",
  "Traçabilité",
  "Finition / évacuation",
];

export function normalizePhaseName(value = "") {
const text = String(value || "").trim();
  if (!text) return "Sans phase";

  const found = PHASES.find(
    (phase) => phase.toLowerCase() === text.toLowerCase()
  );

  return found || text;
}

export function mapTaskToPhase(taskName = "") {
const text = String(taskName || "").toLowerCase();

  if (
    text.includes("bon") ||
    text.includes("plan de coupe") ||
    text.includes("référence") ||
    text.includes("stock") ||
    text.includes("film plastique") ||
    text.includes("positionner le rouleau")
  ) {
    return "Préparation";
  }

  if (text.includes("étaler")) {
    return "Mise en place matière";
  }

  if (
    text.includes("contrôler qualité") ||
    text.includes("raccord") ||
    text.includes("centrage motif")
  ) {
    return "Contrôle matière";
  }

  if (
    text.includes("calcul") ||
    text.includes("mesurer") ||
    text.includes("repérer") ||
    text.includes("marquer") ||
    text.includes("droit fil")
  ) {
    return "Calcul / repérage";
  }

  if (text.includes("couper")) {
    return "Coupe";
  }

  if (text.includes("étiquette") || text.includes("encoder")) {
    return "Traçabilité";
  }

  if (
    text.includes("plier") ||
    text.includes("évacuer") ||
    text.includes("mettre à jour") ||
    text.includes("associer bon")
  ) {
    return "Finition / évacuation";
  }

  return "Sans phase";
}

