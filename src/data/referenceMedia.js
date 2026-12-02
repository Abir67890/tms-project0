const SEGMENT_LABELS = {
  neck: "Cou",
  shoulders: "Epaules",
  elbows: "Coudes",
  wrists: "Poignets",
  trunk: "Tronc",
  hips: "Hanches",
  knees: "Genoux",
  "full-body": "Corps entier",
};

export const REFERENCE_MEDIA_LIBRARY = [
  {
    id: "anatomy-immersive-reference",
    title: "Reference anatomique immersive",
    label: "Reference anatomique immersive",
    category: "immersive-anatomy",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 82,
    src: "/reference-media/anatomy-immersive-reference.jpg",
    sourceUrl: "/reference-media/anatomy-immersive-reference.jpg",
    originalSourcePath: "C:/Users/Hp/Downloads/9504157c7e39d76727f53a43aaf9ee57.jpg",
    sourceLabel: "Reference utilisateur integree",
    note: "Reference visuelle immersive pour inspirer la body map dynamique, les couches segmentaires et les overlays anatomiques du cockpit.",
    annotation: "Utilisee comme base de style pour les vues segmentaires interactives et l'imagerie biomecanique premium.",
    tags: ["anatomie", "immersive", "segments", "interactive"],
  },
  {
    id: "dashboard-glass-reference",
    title: "Reference dashboard glass premium",
    label: "Reference dashboard glass premium",
    category: "dashboard-reference",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 58,
    src: "/reference-media/dashboard-premium-reference.jpg",
    sourceUrl: "/reference-media/dashboard-premium-reference.jpg",
    originalSourcePath: "C:/Users/Hp/Downloads/567d961d270a9d120cea6c6880b03bb6.jpg",
    sourceLabel: "Reference utilisateur integree",
    note: "Moodboard pour les surfaces grises, le verre depoli, les contours doux et la lecture executive haut de gamme.",
    annotation: "Base visuelle pour le dashboard principal et les surfaces glassmorphism sobres.",
    tags: ["dashboard", "glass", "premium", "ui"],
  },
  {
    id: "neutral-palette-reference",
    title: "Palette neutre systeme",
    label: "Palette neutre systeme",
    category: "palette-reference",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 42,
    src: "/reference-media/palette-neutral-reference.jpg",
    sourceUrl: "/reference-media/palette-neutral-reference.jpg",
    originalSourcePath: "C:/Users/Hp/Downloads/db9bde0418b0a12cc0da51c23e47aae3.jpg",
    sourceLabel: "Reference utilisateur integree",
    note: "Nuancier principal du produit: gris clairs, gris profonds et noirs AAA, avec accents froids reserves aux signaux analytiques.",
    annotation: "Pilote la palette generale light/dark du cockpit et la lisibilite des tableaux.",
    tags: ["palette", "gris", "accessibilite", "systeme"],
  },
  {
    id: "body-overview",
    title: "Carte anatomique corps entier",
    label: "Carte anatomique corps entier",
    category: "bodymap",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 46,
    src: "/reference-media/anatomy-immersive-reference.jpg",
    sourceUrl: "/reference-media/anatomy-immersive-reference.jpg",
    originalSourcePath: "C:/Users/Hp/Downloads/9504157c7e39d76727f53a43aaf9ee57.jpg",
    sourceLabel: "Reference utilisateur integree",
    note: "Reference anatomique globale immersive pour relier la body map aux segments prioritaires de prevention et aux couches biomecaniques du cockpit.",
    annotation: "Lecture segmentaire prudente du depistage TMS probable avec support anatomique premium.",
    tags: ["body-map", "anatomie", "segments"],
  },
  {
    id: "workstation-ergonomics",
    title: "Facteurs ergonomiques du poste",
    label: "Facteurs ergonomiques du poste",
    category: "workstation",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 58,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Ergonomic%20factors%20workstation.svg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ergonomic_factors_workstation.svg",
    sourceLabel: "Wikimedia Commons",
    note: "Schema credible pour reach, angle poignet-avant-bras, appuis et implantation du poste.",
    annotation: "Support visuel pour la comparaison prescrit vs reel.",
    tags: ["poste", "ergonomie", "reach"],
  },
  {
    id: "neck-reference",
    title: "Reference anatomique cou et tete",
    label: "Reference anatomique cou et tete",
    category: "segment-reference",
    segment: "neck",
    segmentLabel: SEGMENT_LABELS.neck,
    score: 72,
    src: "/reference-media/tms-manifestation.jpg",
    sourceUrl: "/reference-media/tms-manifestation.jpg",
    originalSourcePath: "C:/Users/Hp/Downloads/kkokl07f_nature-et-manifestation-des-tms.jpg",
    sourceLabel: "Image utilisateur integree au cockpit",
    note: "Visuel de synthese sur la nature et la manifestation des TMS pour relier le cou, les epaules et les membres superieurs a une lecture prevention.",
    annotation: "Reference prioritaire pour commenter contraintes cervicales, segments proximaux et signes d'alerte a surveiller.",
    tags: ["cou", "cervical", "manifestation-tms"],
  },
  {
    id: "shoulder-reference",
    title: "Schema anatomique epaule",
    label: "Schema anatomique epaule",
    category: "segment-reference",
    segment: "shoulders",
    segmentLabel: SEGMENT_LABELS.shoulders,
    score: 78,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Shoulder%20anatomy.svg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Shoulder_anatomy.svg",
    sourceLabel: "Wikimedia Commons",
    note: "Schema utile pour l'elevation d'epaule, la portee et les amplitudes de bras.",
    annotation: "Lien direct avec reach envelope et charge proximale.",
    tags: ["epaules", "reach", "bras"],
  },
  {
    id: "elbow-reference",
    title: "Schema articulation du coude",
    label: "Schema articulation du coude",
    category: "segment-reference",
    segment: "elbows",
    segmentLabel: SEGMENT_LABELS.elbows,
    score: 70,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/202107%20Anterior%20view%20of%20the%20elbow%20joint.svg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:202107_Anterior_view_of_the_elbow_joint.svg",
    sourceLabel: "Wikimedia Commons",
    note: "Reference credible pour flexion-extension repetitive, traction courte et appuis locaux.",
    annotation: "A utiliser pour expliquer le profil d'exposition du coude.",
    tags: ["coudes", "articulation", "repetition"],
  },
  {
    id: "wrist-reference",
    title: "Reference poignet",
    label: "Reference poignet",
    category: "segment-reference",
    segment: "wrists",
    segmentLabel: SEGMENT_LABELS.wrists,
    score: 86,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Wrist.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Wrist.jpg",
    sourceLabel: "Wikimedia Commons",
    note: "Repere visuel pour deviation du poignet, precision fine et exposition distale.",
    annotation: "Lecture prudente de la charge biomecanique observee au poignet.",
    tags: ["poignets", "precision", "distal"],
  },
  {
    id: "trunk-reference",
    title: "Reference colonne lombaire",
    label: "Reference colonne lombaire",
    category: "segment-reference",
    segment: "trunk",
    segmentLabel: SEGMENT_LABELS.trunk,
    score: 80,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Blausen%200618%20LumbarSpine.png",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Blausen_0618_LumbarSpine.png",
    sourceLabel: "Wikimedia Commons",
    note: "Schema pour la flexion du tronc, la stabilite lombaire et les compensations posturales.",
    annotation: "Reference pour expliquer la derive de fatigue et le maintien statique.",
    tags: ["tronc", "lombaire", "flexion"],
  },
  {
    id: "hips-reference",
    title: "Reference bassin et hanches",
    label: "Reference bassin et hanches",
    category: "segment-reference",
    segment: "hips",
    segmentLabel: SEGMENT_LABELS.hips,
    score: 61,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/202201%20Superior%20view%20of%20male%20pelvis.svg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:202201_Superior_view_of_male_pelvis.svg",
    sourceLabel: "Wikimedia Commons",
    note: "Support visuel pour commenter appuis asymetriques, bassin et transferts de charge.",
    annotation: "Relie posture de soutien et contraintes de stabilite.",
    tags: ["hanches", "bassin", "appuis"],
  },
  {
    id: "knees-reference",
    title: "Schema anatomique genou",
    label: "Schema anatomique genou",
    category: "segment-reference",
    segment: "knees",
    segmentLabel: SEGMENT_LABELS.knees,
    score: 63,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Knee%20anatomy.svg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Knee_anatomy.svg",
    sourceLabel: "Wikimedia Commons",
    note: "Reference pour flexion maintenue, transitions de cycle et station debout prolongee.",
    annotation: "Lecture prevention pour le soutien postural des membres inferieurs.",
    tags: ["genoux", "soutien", "station-debout"],
  },
  {
    id: "factory-context",
    title: "Photo de contexte atelier",
    label: "Photo de contexte atelier",
    category: "workstation",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 54,
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Factory%20workers%20%284951753946%29.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Factory_workers_(4951753946).jpg",
    sourceLabel: "Wikimedia Commons",
    note: "Vue de contexte industriel pour relier cadence, implantation et organisation reelle du poste.",
    annotation: "Aide a situer l'analyse dans un environnement de production credible.",
    tags: ["atelier", "production", "contexte"],
  },
  {
    id: "visuel-diagnostic",
    title: "Visuel diagnostic vidéo",
    label: "Visuel diagnostic vidéo",
    category: "reference-visual",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 60,
    src: "/reference-media/visuel-diagnostic.png",
    sourceUrl: "/reference-media/visuel-diagnostic.png",
    sourceLabel: "Reference utilisateur",
    note: "Référence UI pour le module Diagnostic vidéo (tms-diagnosis).",
    annotation: "Upload + player + overlay squelette/heatmap + badges RULA/REBA.",
    tags: ["visuel", "diagnostic", "tms-diagnosis"],
  },
  {
    id: "visuel-comparaison",
    title: "Visuel comparaison avant/après",
    label: "Visuel comparaison avant/après",
    category: "reference-visual",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 60,
    src: "/reference-media/visuel-comparaison.png",
    sourceUrl: "/reference-media/visuel-comparaison.png",
    sourceLabel: "Reference utilisateur",
    note: "Référence UI pour la vue split avant/après (gap_engine).",
    annotation: "Deux players synchronisés, tableau des écarts, delta bars, KPI réduction de risque.",
    tags: ["visuel", "comparison", "avant-apres"],
  },
  {
    id: "visuel-bi",
    title: "Visuel BI & reporting",
    label: "Visuel BI & reporting",
    category: "reference-visual",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 60,
    src: "/reference-media/visuel-bi.png",
    sourceUrl: "/reference-media/visuel-bi.png",
    sourceLabel: "Reference utilisateur",
    note: "Référence UI pour le tableau de bord agrégé (Power BI + exports).",
    annotation: "Carte site/ateliers, top postes à risque, tables fact/dim, export PDF/HTML.",
    tags: ["visuel", "powerbi", "reporting"],
  },
  {
    id: "visuel-5d",
    title: "Visuel synthèse 5D",
    label: "Visuel synthèse 5D",
    category: "reference-visual",
    segment: "full-body",
    segmentLabel: SEGMENT_LABELS["full-body"],
    score: 60,
    src: "/reference-media/visuel-5d.png",
    sourceUrl: "/reference-media/visuel-5d.png",
    sourceLabel: "Reference utilisateur",
    note: "Référence UI pour la synthèse multidimensionnelle 5D.",
    annotation: "Radar 5D biomécanique/fatigue/psychosocial/organisation/ROI, timeline fatigue, fiabilité.",
    tags: ["visuel", "5d", "psychosocial"],
  },
];

function getHeatmap(analysis) {
  const candidate = analysis?.result || analysis || {};
  return candidate?.heatmap && typeof candidate.heatmap === "object" ? candidate.heatmap : {};
}

function getPrioritySegments({ analysis, screening }) {
  if (Array.isArray(screening?.global_priority_zones) && screening.global_priority_zones.length) {
    return screening.global_priority_zones.map(String);
  }

  const heatmap = getHeatmap(analysis);
  return Object.entries(heatmap)
    .sort((left, right) => Number(right?.[1] || 0) - Number(left?.[1] || 0))
    .map(([segment]) => segment)
    .slice(0, 4);
}

export function buildFocusedReferenceGallery({ analysis, screening, limit = 10 } = {}) {
  const prioritySegments = getPrioritySegments({ analysis, screening });
  const heatmap = getHeatmap(analysis);

  return REFERENCE_MEDIA_LIBRARY.map((item) => {
    const isPrioritySegment = prioritySegments.includes(item.segment);
    const priorityIndex = isPrioritySegment ? prioritySegments.indexOf(item.segment) : 99;
    const linkedRiskScore =
      item.segment && item.segment !== "full-body" ? Math.round(Number(heatmap?.[item.segment] || item.score || 0)) : item.score;

    return {
      ...item,
      linkedRiskScore,
      priorityScore:
        item.category === "immersive-anatomy"
          ? 120
          : item.category === "dashboard-reference"
            ? 108
            : item.category === "palette-reference"
              ? 102
              : item.segment === "full-body"
                ? 40
                : isPrioritySegment
                  ? 100 - priorityIndex * 12
                  : 10,
      note: isPrioritySegment ? `${item.note} Segment prioritaire actuel: ${item.segmentLabel}.` : item.note,
    };
  })
    .sort((left, right) => right.priorityScore - left.priorityScore || right.linkedRiskScore - left.linkedRiskScore)
    .slice(0, limit);
}

