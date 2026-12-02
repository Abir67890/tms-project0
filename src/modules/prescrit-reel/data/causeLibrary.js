const causeLibrary = [
  { id: "defaut_matiere", label: "Défaut matière", category: "Matière" },
  { id: "rouleau_lourd", label: "Rouleau lourd", category: "Manutention" },
  { id: "manque_place_table", label: "Manque de place sur table", category: "Espace" },
  { id: "difficulte_raccord", label: "Difficulté de raccord", category: "Qualité / Motif" },
  { id: "calcul_complexe", label: "Calcul complexe", category: "Charge cognitive" },
  { id: "voile_glissant_fin", label: "Voile glissant / fin", category: "Matière" },
  { id: "probleme_droit_fil", label: "Problème de droit fil", category: "Méthode" },
  { id: "etiquette_bon_difficile", label: "Étiquette ou bon difficile à gérer", category: "Information" },
  { id: "attente_interruption", label: "Attente / interruption", category: "Organisation" },
  { id: "deplacement_inutile", label: "Déplacement inutile", category: "Flux" },
  { id: "recontrole_qualite", label: "Recontrôle qualité", category: "Qualité" },
  { id: "fatigue_ralentissement", label: "Fatigue / ralentissement", category: "Fatigue" },
  { id: "aide_collegue_necessaire", label: "Aide collègue nécessaire", category: "Organisation" },
  { id: "encombrement_chariot", label: "Encombrement chariot", category: "Flux" },
  { id: "variabilite_commande", label: "Variabilité commande", category: "Variabilité" },
  { id: "rupture_stock", label: "Rupture / manque matière", category: "Approvisionnement" },
  { id: "erreur_reperage", label: "Erreur de repérage", category: "Méthode" },
  { id: "mauvaise_visibilite", label: "Mauvaise visibilité", category: "Environnement" },
  { id: "posture_contrainante", label: "Posture contraignante", category: "Ergonomie" },
  { id: "micro_arrets", label: "Micro-arrêts répétés", category: "Organisation" },
  { id: "autre", label: "Autre", category: "Libre" },
];

export const PROBABLE_CAUSES = causeLibrary;

export default causeLibrary;

export function findCauseById(causeId) {
return causeLibrary.find((cause) => cause.id === causeId) || null;
}

export function getCauseLabel(causeId) {
const cause = findCauseById(causeId);
  return cause ? cause.label : causeId;
}

export function groupCausesByCategory() {
return causeLibrary.reduce((acc, cause) => {
    if (!acc[cause.category]) {
      acc[cause.category] = [];
    }
    acc[cause.category].push(cause);
    return acc;
  }, {});
}

