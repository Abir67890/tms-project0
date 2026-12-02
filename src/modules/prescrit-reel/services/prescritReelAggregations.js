function toNumber(value) {
const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function round2(value) {
return Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;
}

export function groupTasksByPhase(tasks = []) {
return tasks.reduce((acc, task) => {
    const phase = task.phase || "Sans phase";
    if (!acc[phase]) {
      acc[phase] = [];
    }
    acc[phase].push(task);
    return acc;
  }, {});
}

export function buildPhaseSummaries(tasks = []) {
const grouped = groupTasksByPhase(tasks);

  return Object.entries(grouped).map(([phase, phaseTasks]) => {
    const prescribedTotal = round2(
      phaseTasks.reduce((sum, task) => sum + toNumber(task.temps_prescrit), 0)
    );

    const realTotal = round2(
      phaseTasks.reduce((sum, task) => sum + toNumber(task.moyenne_reelle), 0)
    );

    const gapTotal = round2(realTotal - prescribedTotal);
    const performancePct =
      prescribedTotal > 0 && realTotal > 0
        ? round2((prescribedTotal / realTotal) * 100)
        : 0;

    return {
      phase,
      prescribedTotal,
      realTotal,
      gapTotal,
      performancePct,
      taskCount: phaseTasks.length,
    };
  });
}

export function buildTopGapTasks(tasks = [], limit = 5) {
return [...tasks]
    .sort((a, b) => toNumber(b.ecart_sec) - toNumber(a.ecart_sec))
    .slice(0, limit);
}

export function buildCauseDistribution(tasks = []) {
const counts = {};

  tasks.forEach((task) => {
    const causes = Array.isArray(task.causes_probables)
      ? task.causes_probables
      : [];

    causes.forEach((cause) => {
      counts[cause] = (counts[cause] || 0) + 1;
    });
  });

  return Object.entries(counts)
    .map(([cause, count]) => ({ cause, count }))
    .sort((a, b) => b.count - a.count);
}

