export function interpretPerformance(perf) {
const value = Number(perf) || 0;

  if (value >= 95 && value <= 105) {
    return {
      code: "conforme",
      label: "Conforme au prescrit",
      severity: "low",
    };
  }

  if (value >= 85) {
    return {
      code: "leger_ecart",
      label: "Légèrement en dessous du prescrit",
      severity: "moderate",
    };
  }

  if (value >= 70) {
    return {
      code: "ecart_modere",
      label: "Écart modéré",
      severity: "significant",
    };
  }

  if (value >= 50) {
    return {
      code: "ecart_important",
      label: "Écart important",
      severity: "high",
    };
  }

  return {
    code: "ecart_tres_important",
    label: "Écart très important",
    severity: "critical",
  };
}

