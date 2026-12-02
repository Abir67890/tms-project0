export function formatPrescritReelExport(meta = {}, tasks = [], totals = {}) {
return {
    meta: {
      poste: meta.poste || "",
      operatrice: meta.operatrice || "",
      commande: meta.commande || "",
      reference_tissu: meta.reference_tissu || "",
      date_observation: meta.date_observation || "",
      observateur: meta.observateur || "",
      nombre_cycles_observes: meta.nombre_cycles_observes || 0,
    },
    totals: {
      totalPrescrit: Number(totals.totalPrescrit || 0),
      totalReel: Number(totals.totalReel || 0),
      ecartGlobal: Number(totals.ecartGlobal || 0),
      performanceGlobale: Number(totals.performanceGlobale || 0),
      interpretation: totals.interpretation || null,
      nombreSousTaches: Number(totals.nombreSousTaches || 0),
      nombreSousTachesCritiques: Number(totals.nombreSousTachesCritiques || 0),
    },
    tasks: tasks.map((task) => ({
      id: task.id,
      ordre: task.ordre,
      phase: task.phase,
      nom_sous_tache: task.nom_sous_tache,
      temps_prescrit: Number(task.temps_prescrit || 0),
      reel_1: Number(task.reel_1 || 0),
      reel_2: Number(task.reel_2 || 0),
      reel_3: Number(task.reel_3 || 0),
      reel_4: Number(task.reel_4 || 0),
      reel_5: Number(task.reel_5 || 0),
      moyenne_reelle: Number(task.moyenne_reelle || 0),
      ecart_sec: Number(task.ecart_sec || 0),
      performance_pct: Number(task.performance_pct || 0),
      niveau_ecart: task.niveau_ecart || "",
      niveau_ecart_label: task.niveau_ecart_label || "",
      causes_probables: Array.isArray(task.causes_probables)
        ? task.causes_probables
        : [],
      commentaire_ergo: task.commentaire_ergo || "",
      video_timestamp_start: task.video_timestamp_start || "",
      video_timestamp_end: task.video_timestamp_end || "",
    })),
  };
}

