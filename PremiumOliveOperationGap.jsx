import React, { useMemo } from "react";
import { Card, EmptyHint, Metric, SmallButton, monoMetricStyle } from "./PremiumOlivePrimitives";
import { IconCompare, IconChecklist, IconRefresh } from "./PremiumOlivePrimitives";
import { layerStyle, scoreColor } from "./PremiumOlivePrimitives";

function toLines(value) {
  if (Array.isArray(value)) return value.map((x) => String(x ?? "")).filter(Boolean).join("\n");
  return String(value || "");
}

function fromLines(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  return lines;
}

function Field({ P, label, children }) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ color: P.muted, fontSize: 12 }}>{label}</div>
      {children}
    </div>
  );
}

export function OperationGapPanel({
  P,
  analysisId,
  operationTask,
  setOperationTask,
  operationGap,
  enterpriseDiagnostic,
  onCompare,
  loading = false,
}) {
  const expected = operationGap?.expected || {};
  const observed = operationGap?.observed || {};
  const deltas = operationGap?.deltas || {};

  const movementsText = useMemo(() => toLines(operationTask?.main_movements), [operationTask?.main_movements]);
  const equipmentText = useMemo(() => toLines(operationTask?.equipment_used), [operationTask?.equipment_used]);

  return (
    <Card
      P={P}
      title="Ã‰cart fiche opÃ©ration vs vidÃ©o (diagnostic complet)"
      subtitle="Cadence â€¢ mouvements â€¢ segments sur-sollicitÃ©s â€¢ explications â€¢ solutions"
      icon={<IconChecklist />}
      style={{ ...layerStyle(P, 1, `${P.amber}20`) }}
      right={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <SmallButton P={P} onClick={onCompare} icon={<IconCompare />} tone="primary" disabled={!analysisId || loading}>
            Comparer
          </SmallButton>
          <SmallButton P={P} onClick={onCompare} icon={<IconRefresh />} disabled={!analysisId || loading}>
            Recalculer
          </SmallButton>
        </div>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 16 }}>
        <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>Fiche opÃ©ration (attendu)</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field P={P} label="Task name">
              <input
                value={operationTask?.task_name || ""}
                onChange={(e) => setOperationTask((prev) => ({ ...(prev || {}), task_name: e.target.value }))}
                style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.card, color: P.ink }}
              />
            </Field>
            <Field P={P} label="Station">
              <input
                value={operationTask?.station || ""}
                onChange={(e) => setOperationTask((prev) => ({ ...(prev || {}), station: e.target.value }))}
                style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.card, color: P.ink }}
              />
            </Field>
            <Field P={P} label="Cycle time (sec)">
              <input
                type="number"
                value={Number(operationTask?.cycle_time_sec || 0)}
                onChange={(e) => setOperationTask((prev) => ({ ...(prev || {}), cycle_time_sec: Number(e.target.value || 0) }))}
                style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.card, color: P.ink }}
              />
            </Field>
            <Field P={P} label="Repetitions / hour">
              <input
                type="number"
                value={Number(operationTask?.repetitions_per_hour || 0)}
                onChange={(e) => setOperationTask((prev) => ({ ...(prev || {}), repetitions_per_hour: Number(e.target.value || 0) }))}
                style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.card, color: P.ink }}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            <Field P={P} label="Main movements (one per line)">
              <textarea
                value={movementsText}
                onChange={(e) => setOperationTask((prev) => ({ ...(prev || {}), main_movements: fromLines(e.target.value) }))}
                rows={5}
                style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.card, color: P.ink, resize: "vertical" }}
              />
            </Field>
            <Field P={P} label="Equipment used (one per line)">
              <textarea
                value={equipmentText}
                onChange={(e) => setOperationTask((prev) => ({ ...(prev || {}), equipment_used: fromLines(e.target.value) }))}
                rows={3}
                style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${P.border}`, background: P.card, color: P.ink, resize: "vertical" }}
              />
            </Field>
          </div>

          <div style={{ marginTop: 10, color: P.muted, fontSize: 12, lineHeight: 1.6 }}>
            Astuce: aprÃ¨s modification, clique sur <strong>Comparer</strong> pour recalculer les Ã©carts sur l&apos;analyse sÃ©lectionnÃ©e.
          </div>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
            <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>RÃ©sultat (vidÃ©o observÃ©e)</div>
            {!analysisId ? (
              <EmptyHint P={P} text="SÃ©lectionne une analyse (History) ou lance un upload." />
            ) : !operationGap ? (
              <EmptyHint P={P} text="Clique sur Comparer pour gÃ©nÃ©rer le rapport d'Ã©carts." />
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                <Metric P={P} label="Risk" value={observed?.risk ?? "-"} accent={getRiskColor(P, observed?.risk || "LOW")} />
                <Metric P={P} label="Duration (sec)" value={observed?.duration_sec ?? "-"} />
                <Metric P={P} label="Frequency / min" value={observed?.frequency_per_min ?? "-"} />
                <Metric P={P} label="Cycle time (sec)" value={observed?.cycle_time_sec ?? "-"} accent={scoreColor(P, Number(observed?.cycle_time_sec || 0))} />
                <Metric P={P} label="Repetitions / hour" value={observed?.repetitions_per_hour ?? "-"} />
                <Metric P={P} label="Hotspots" value={(observed?.hotspots || []).join(", ") || "-"} />
              </div>
            )}
          </div>

          <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
            <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>Ã‰carts clÃ©s</div>
            {!operationGap ? (
              <EmptyHint P={P} text="Aucun Ã©cart calculÃ© pour lâ€™instant." />
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                <Metric P={P} label="Î” cycle time (%)" value={deltas?.cycle_time_delta_pct ?? "-"} accent={scoreColor(P, Math.abs(Number(deltas?.cycle_time_delta_pct || 0)))} />
                <Metric P={P} label="Î” repetitions/hour (%)" value={deltas?.repetitions_per_hour_delta_pct ?? "-"} accent={scoreColor(P, Math.abs(Number(deltas?.repetitions_per_hour_delta_pct || 0)))} />
                <Metric P={P} label="Unexpected hotspots" value={(deltas?.unexpected_hotspots || []).join(", ") || "-"} />
                <Metric P={P} label="Missing expected" value={(deltas?.missing_expected || []).join(", ") || "-"} />
                <div style={{ marginTop: 6, color: P.muted, fontSize: 12 }}>
                  Les Ã©carts sont basÃ©s sur les indicateurs disponibles (frÃ©quence/durÃ©e/heatmap). Pour un Ã©cart â€œframe-by-frameâ€, il faut un modÃ¨le de reconnaissance dâ€™actions.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
        <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>DiffÃ©rences dÃ©taillÃ©es</div>
          {!operationGap?.differences?.length ? (
            <EmptyHint P={P} text="Pas de liste de diffÃ©rences disponible." />
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {operationGap.differences.slice(0, 12).map((d) => (
                <div key={d} style={{ borderRadius: 14, border: `1px solid ${P.border}`, background: P.card, padding: 12, ...monoMetricStyle(P, P.metal) }}>
                  {d}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>Explications possibles</div>
          {!operationGap?.possible_explanations?.length ? (
            <EmptyHint P={P} text="Aucune explication disponible." />
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {operationGap.possible_explanations.slice(0, 12).map((d) => (
                <div key={d} style={{ borderRadius: 14, border: `1px solid ${P.border}`, background: P.card, padding: 12 }}>
                  {d}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
        <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>Solutions recommandÃ©es</div>
          {!operationGap?.recommended_solutions?.length ? (
            <EmptyHint P={P} text="Aucune solution disponible." />
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {operationGap.recommended_solutions.slice(0, 16).map((d) => (
                <div key={d} style={{ borderRadius: 14, border: `1px solid ${P.border}`, background: P.card, padding: 12 }}>
                  {d}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
          <div style={{ fontWeight: 900, color: P.ink, marginBottom: 10 }}>PrioritÃ©s (diagnostic complet)</div>
          {!enterpriseDiagnostic?.priority_actions?.length ? (
            <EmptyHint P={P} text="Clique sur Comparer pour obtenir un diagnostic complet (prioritÃ©s)." />
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {enterpriseDiagnostic.priority_actions.slice(0, 14).map((d) => (
                <div key={d} style={{ borderRadius: 14, border: `1px solid ${P.border}`, background: P.card, padding: 12 }}>
                  {d}
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: 10, color: P.muted, fontSize: 12, lineHeight: 1.6 }}>
            Note: <span style={{ ...monoMetricStyle(P, P.metal) }}>screening</span> ergonomique. Si symptÃ´mes: consulter professionnel de santÃ©.
          </div>
        </div>
      </div>
    </Card>
  );
}

