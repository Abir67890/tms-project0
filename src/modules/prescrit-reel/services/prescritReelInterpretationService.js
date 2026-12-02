export function buildErgonomicInterpretation(task) {
const causes = Array.isArray(task.probableCauses) ? task.probableCauses : [];
  const perf = Number(task.performancePct || 0);
  const gap = Number(task.gapSec || 0);

  let ergonomic = "L'écart observé reste à confirmer par l'analyse de l'activité réelle.";
  let organizational = "Aucune cause organisationnelle dominante n'est clairement isolée.";
  let cognitive = "Aucun facteur cognitif majeur n'est formellement documenté.";
  let summary = "Lecture prudente: signal d'écart sans conclusion définitive.";

  if (perf < 85 && causes.includes("calcul_complexe")) {
    cognitive = "La sous-tâche semble exposée à une charge cognitive accrue liée au calcul et à l'interprétation des consignes.";
  }

  if (causes.includes("attente_interruption") || causes.includes("aide_collegue_necessaire")) {
    organizational = "L'écart paraît influencé par des perturbations organisationnelles, susceptibles de dégrader la continuité opératoire.";
  }

  if (
    causes.includes("rouleau_lourd") ||
    causes.includes("voile_glissant_fin") ||
    causes.includes("probleme_droit_fil")
  ) {
    ergonomic = "Le décalage entre prescrit et réel semble compatible avec une contrainte de matière ou de manutention affectant l'exécution.";
  }

  if (gap > 5) {
    summary = "L'écart temporel devient significatif et mérite une analyse ciblée des sous-tâches contributives.";
  }

  return {
    ergonomic,
    organizational,
    cognitive,
    summary,
  };
}

