const WEIGHTS = {
  length: 28,
  upper: 14,
  lower: 14,
  digit: 16,
  symbol: 16,
  diversity: 12,
};

export function evaluatePasswordStrength(password) {
  const value = String(password || "");
  const checks = {
    length: value.length >= 10,
    upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value),
    digit: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  };

  const diversityCount = Object.values(checks).filter(Boolean).length;
  const baseScore = Object.entries(checks).reduce((total, [key, passed]) => total + (passed ? WEIGHTS[key] : 0), 0);
  const diversityBonus = diversityCount >= 4 ? WEIGHTS.diversity : diversityCount >= 3 ? WEIGHTS.diversity * 0.6 : 0;
  const score = Math.max(0, Math.min(100, Math.round(baseScore + diversityBonus)));

  let label = "Faible";
  let tone = "#ff6b7b";
  if (score >= 80) {
    label = "Tres robuste";
    tone = "#59d5c6";
  } else if (score >= 62) {
    label = "Robuste";
    tone = "#83e7ff";
  } else if (score >= 42) {
    label = "Correct";
    tone = "#f4ce73";
  }

  const hints = [
    checks.length ? null : "Utiliser au moins 10 caracteres.",
    checks.upper ? null : "Ajouter une majuscule.",
    checks.lower ? null : "Ajouter une minuscule.",
    checks.digit ? null : "Ajouter un chiffre.",
    checks.symbol ? null : "Ajouter un caractere special.",
  ].filter(Boolean);

  return {
    score,
    label,
    tone,
    checks,
    hints,
    feedback: hints,
  };
}
