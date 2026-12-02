const coupeVoilePrescritBase = [
  { id: "t1", ordre: 1, phase: "Préparation", nom_sous_tache: "Lire le bon / plan de coupe", temps_prescrit: 8 },
  { id: "t2", ordre: 2, phase: "Préparation", nom_sous_tache: "Vérifier référence / finition / remarques", temps_prescrit: 10 },
  { id: "t3", ordre: 3, phase: "Préparation", nom_sous_tache: "Vérifier disponibilité matière / stock", temps_prescrit: 12 },
  { id: "t4", ordre: 4, phase: "Préparation", nom_sous_tache: "Retirer film plastique du rouleau", temps_prescrit: 9 },
  { id: "t5", ordre: 5, phase: "Préparation", nom_sous_tache: "Positionner le rouleau en bout de table", temps_prescrit: 18 },

  { id: "t6", ordre: 6, phase: "Mise en place matière", nom_sous_tache: "Étaler la longueur utile sur table", temps_prescrit: 22 },
  { id: "t7", ordre: 7, phase: "Contrôle matière", nom_sous_tache: "Contrôler qualité du voile", temps_prescrit: 14 },
  { id: "t8", ordre: 8, phase: "Contrôle matière", nom_sous_tache: "Identifier raccord / centrage motif", temps_prescrit: 16 },

  { id: "t9", ordre: 9, phase: "Calcul / repérage", nom_sous_tache: "Faire le calcul métier", temps_prescrit: 20 },
  { id: "t10", ordre: 10, phase: "Calcul / repérage", nom_sous_tache: "Mesurer la quantité à couper", temps_prescrit: 18 },
  { id: "t11", ordre: 11, phase: "Calcul / repérage", nom_sous_tache: "Repérer le niveau de coupe", temps_prescrit: 11 },
  { id: "t12", ordre: 12, phase: "Calcul / repérage", nom_sous_tache: "Marquer au stylo", temps_prescrit: 9 },
  { id: "t13", ordre: 13, phase: "Calcul / repérage", nom_sous_tache: "Tirer le droit fil", temps_prescrit: 17 },

  { id: "t14", ordre: 14, phase: "Coupe", nom_sous_tache: "Couper la pièce", temps_prescrit: 15 },
  { id: "t15", ordre: 15, phase: "Traçabilité", nom_sous_tache: "Agrafer l’étiquette de coupe", temps_prescrit: 6 },
  { id: "t16", ordre: 16, phase: "Traçabilité", nom_sous_tache: "Encoder / confirmer coupe", temps_prescrit: 8 },

  { id: "t17", ordre: 17, phase: "Finition / évacuation", nom_sous_tache: "Plier la pièce", temps_prescrit: 12 },
  { id: "t18", ordre: 18, phase: "Finition / évacuation", nom_sous_tache: "Évacuer sur chariot", temps_prescrit: 10 },
  { id: "t19", ordre: 19, phase: "Finition / évacuation", nom_sous_tache: "Mettre à jour stock / carte / matricule", temps_prescrit: 7 },
  { id: "t20", ordre: 20, phase: "Finition / évacuation", nom_sous_tache: "Associer bon + pièces + chute tissu", temps_prescrit: 9 },
];

export default coupeVoilePrescritBase;