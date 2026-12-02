"use client";
import React, { useMemo, useState } from "react";
import { LIGHT, scoreColor, layerStyle } from "../theme/ergonomics";
import { Card, KPI, Metric, IconChart, IconShield, IconFile } from "../ui/core";

export function PreventionROIModule({ P = LIGHT }) {
  const [inputs, setInputs] = useState({ monthlyAbsenceDays: 18, dailyCostTnd: 85, interventionCostTnd: 4500, expectedReductionPercent: 28, productivityGainPercent: 6, monthlyProductionValueTnd: 42000 });
  const roi = useMemo(() => { const absenceCost = inputs.monthlyAbsenceDays * inputs.dailyCostTnd; const reductionSaving = absenceCost * inputs.expectedReductionPercent / 100; const productivityGain = inputs.monthlyProductionValueTnd * inputs.productivityGainPercent / 100; const monthlySaving = reductionSaving + productivityGain; const annualSaving = monthlySaving * 12; const roiPercent = inputs.interventionCostTnd ? Math.round(((annualSaving - inputs.interventionCostTnd) / inputs.interventionCostTnd) * 100) : 0; return { absenceCost, reductionSaving, productivityGain, monthlySaving, annualSaving, roiPercent, paybackMonths: monthlySaving ? inputs.interventionCostTnd / monthlySaving : 0 }; }, [inputs]);
  return <Card P={P} title="ROI Prévention TMS" subtitle="Absentéisme, productivité et retour sur prévention" icon={<IconChart />} style={{ ...layerStyle(P, 1, `${P.amber}24`) }}><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}><KPI P={P} title="Économie mensuelle" value={`${Math.round(roi.monthlySaving)} TND`} color={P.ok} /><KPI P={P} title="Économie annuelle" value={`${Math.round(roi.annualSaving)} TND`} color={P.electric} /><KPI P={P} title="ROI annuel" value={`${roi.roiPercent}%`} color={roi.roiPercent >= 0 ? P.ok : P.danger} /><KPI P={P} title="Payback" value={`${roi.paybackMonths.toFixed(1)} mois`} color={P.warn} /></div></Card>;
}

export function ComplianceAndStandardsModule({ P = LIGHT }) {
  const standards = [["ISO 11226", 68], ["ISO 11228", 54], ["RULA / REBA", 82], ["OCRA", 76]];
  return <Card P={P} title="Conformité ergonomique & standards" icon={<IconShield />}>{standards.map(([name, score]) => <Metric key={name} P={P} label={name} value={`${score}/100`} accent={scoreColor(P, score)} />)}</Card>;
}

export function ExecutiveSynthesisModule({ P = LIGHT, questionnaireScore = 0, roiPercent = 0 }) {
  return <Card P={P} title="Synthèse exécutive ergonomie / TMS" icon={<IconFile />}><div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}><KPI P={P} title="Score questionnaire" value={`${questionnaireScore}/100`} color={scoreColor(P, questionnaireScore)} /><KPI P={P} title="ROI prévention" value={`${roiPercent}%`} color={roiPercent >= 0 ? P.ok : P.danger} /><KPI P={P} title="Priorités" value="4" color={P.warn} /><KPI P={P} title="Décision" value="Agir" color={P.electric} /></div></Card>;
}

