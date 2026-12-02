"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";

import React, { useMemo, useState } from "react";
import coupeVoilePrescritBase from "../data/coupeVoilePrescritBase";
import causeLibrary, { getCauseLabel } from "../data/causeLibrary";
import {
  buildEmptyObservationRow,
  computeGlobalMetrics,
  enrichTask,
  toNumber,
} from "../services/prescritReelCalculator";
import {
  buildCauseDistribution,
  buildPhaseSummaries,
  buildTopGapTasks,
} from "../services/prescritReelAggregations";

const styles = {
  page: {
    padding: 24,
    background: "#f4f7fb",
    minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
    color: "#17243d",
    fontFamily: "Inter, Arial, sans-serif",
  },
  header: {
    marginBottom: 20,
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: "#1a2e5e",
  },
  subtitle: {
    marginTop: 6,
    color: "#5b6b88",
    fontSize: 14,
    lineHeight: 1.6,
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
    marginBottom: 20,
  },
  card: {
    background: "#ffffff",
    border: "1px solid #dde3ed",
    borderRadius: 16,
    boxShadow: "0 8px 24px rgba(15,23,42,0.06)",
    overflow: "hidden",
    marginBottom: 18,
  },
  cardHeader: {
    padding: "14px 16px",
    borderBottom: "1px solid #e6edf6",
    background: "#f8fbff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: "#1a2e5e",
  },
  cardBody: {
    padding: 16,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d7dfeb",
    outline: "none",
    fontSize: 14,
    background: "#fff",
  },
  label: {
    display: "block",
    marginBottom: 6,
    fontSize: 12,
    color: "#55637d",
    fontWeight: 600,
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
  },
  summaryCard: {
    background: "#fff",
    border: "1px solid #dde3ed",
    borderRadius: 14,
    padding: 16,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 800,
    color: "#1a2e5e",
    marginTop: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  toolbar: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  button: {
    border: "none",
    borderRadius: 10,
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
    background: "#1e5fa8",
    color: "#fff",
  },
  buttonSecondary: {
    border: "1px solid #c8d3e4",
    borderRadius: 10,
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
    background: "#fff",
    color: "#1a2e5e",
  },
  tableWrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 1400,
  },
  th: {
    textAlign: "left",
    padding: "10px 8px",
    borderBottom: "1px solid #dbe4f0",
    background: "#f7f9fc",
    color: "#31425f",
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  td: {
    padding: "10px 8px",
    borderBottom: "1px solid #eef2f7",
    verticalAlign: "top",
    fontSize: 13,
  },
  badge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    color: "#fff",
  },
  textarea: {
    width: "100%",
    minHeight: 72,
    padding: 10,
    borderRadius: 10,
    border: "1px solid #d7dfeb",
    resize: "vertical",
    fontSize: 13,
  },
  causesWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 8,
  },
  checkItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fafcff",
    border: "1px solid #e4ebf5",
    borderRadius: 10,
    padding: "8px 10px",
    fontSize: 13,
  },
  sectionGrid: {
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: 18,
  },
  simpleList: {
    margin: 0,
    paddingLeft: 18,
    color: "#334155",
    lineHeight: 1.8,
    fontSize: 14,
  },
  heatRow: {
    display: "grid",
    gridTemplateColumns: "200px 1fr 120px 120px 120px",
    gap: 10,
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #eef2f7",
  },
  heatBarTrack: {
    width: "100%",
    height: 12,
    background: "#e9eef6",
    borderRadius: 999,
    overflow: "hidden",
  },
  smallMuted: {
    fontSize: 12,
    color: "#64748b",
  },
};

function getBadgeStyle(color) {
  return {
    ...styles.badge,
    background: color || "#64748b",
  };
}

function buildInitialRows() {
  return coupeVoilePrescritBase.map((task) =>
    buildEmptyObservationRow({
      id: task.id,
      ordre: task.ordre,
      phase: task.phase,
      nom_sous_tache: task.nom_sous_tache,
      temps_prescrit: task.temps_prescrit,
    })
  );
}

export default function PrescritReelPage() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [meta, setMeta] = useState({
    poste: "Coupe voile sur table",
    operatrice: "",
    commande: "",
    reference_tissu: "",
    date_observation: "",
    observateur: "",
    nombre_cycles_observes: 5,
  });

  const [rows, setRows] = useState(buildInitialRows);

  function updateMeta(key, value) {
    setMeta((prev) => ({ ...prev, [key]: value }));
  }

  function updateRow(rowId, field, value) {
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row))
    );
  }

  function toggleCause(rowId, causeId) {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const current = Array.isArray(row.causes_probables)
          ? row.causes_probables
          : [];
        const exists = current.includes(causeId);

        return {
          ...row,
          causes_probables: exists
            ? current.filter((id) => id !== causeId)
            : [...current, causeId],
        };
      })
    );
  }

  function resetFromBase() {
    setRows(buildInitialRows());
  }

  function addEmptyRow() {
    setRows((prev) => [
      ...prev,
      buildEmptyObservationRow({
        ordre: prev.length + 1,
        phase: "Nouvelle phase",
      }),
    ]);
  }

  const enrichedTasks = useMemo(() => rows.map(enrichTask), [rows]);

  const globalMetrics = useMemo(
    () => computeGlobalMetrics(rows),
    [rows]
  );

  const phaseSummaries = useMemo(
    () => buildPhaseSummaries(enrichedTasks),
    [enrichedTasks]
  );

  const topGapTasks = useMemo(
    () => buildTopGapTasks(enrichedTasks, 5),
    [enrichedTasks]
  );

  const causeDistribution = useMemo(
    () => buildCauseDistribution(enrichedTasks),
    [enrichedTasks]
  );

  const maxGap = useMemo(() => {
    const max = Math.max(...enrichedTasks.map((task) => toNumber(task.ecart_sec)), 0);
    return max > 0 ? max : 1;
  }, [enrichedTasks]);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Module Prescrit vs Réel</h1>
        <div style={styles.subtitle}>
          Référentiel prescrit, saisie des cycles réels, calcul automatique des écarts,
          interprétation ergonomique et visualisation structurée des sous-tâches critiques.
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitle}>Contexte d’observation</div>
        </div>
        <div style={styles.cardBody}>
          <div style={styles.metaGrid}>
            <div>
              <label style={styles.label}>Poste</label>
              <input
                style={styles.input}
                value={meta.poste}
                onChange={(e) => updateMeta("poste", e.target.value)}
              />
            </div>
            <div>
              <label style={styles.label}>Opératrice</label>
              <input
                style={styles.input}
                value={meta.operatrice}
                onChange={(e) => updateMeta("operatrice", e.target.value)}
              />
            </div>
            <div>
              <label style={styles.label}>Commande</label>
              <input
                style={styles.input}
                value={meta.commande}
                onChange={(e) => updateMeta("commande", e.target.value)}
              />
            </div>
            <div>
              <label style={styles.label}>Référence tissu</label>
              <input
                style={styles.input}
                value={meta.reference_tissu}
                onChange={(e) => updateMeta("reference_tissu", e.target.value)}
              />
            </div>
            <div>
              <label style={styles.label}>Date</label>
              <input
                type="date"
                style={styles.input}
                value={meta.date_observation}
                onChange={(e) => updateMeta("date_observation", e.target.value)}
              />
            </div>
            <div>
              <label style={styles.label}>Observateur</label>
              <input
                style={styles.input}
                value={meta.observateur}
                onChange={(e) => updateMeta("observateur", e.target.value)}
              />
            </div>
            <div>
              <label style={styles.label}>Nombre de cycles observés</label>
              <input
                type="number"
                style={styles.input}
                value={meta.nombre_cycles_observes}
                onChange={(e) =>
                  updateMeta("nombre_cycles_observes", e.target.value)
                }
              />
            </div>
          </div>
        </div>
      </div>

      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Temps prescrit global</div>
          <div style={styles.summaryValue}>
            {globalMetrics.totals.totalPrescrit.toFixed(2)} s
          </div>
        </div>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Temps réel global moyen</div>
          <div style={styles.summaryValue}>
            {globalMetrics.totals.totalReel.toFixed(2)} s
          </div>
        </div>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Écart global</div>
          <div style={styles.summaryValue}>
            {globalMetrics.totals.ecartGlobal.toFixed(2)} s
          </div>
        </div>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Performance globale</div>
          <div style={styles.summaryValue}>
            {globalMetrics.totals.performanceGlobale.toFixed(2)} %
          </div>
          <div style={{ marginTop: 8 }}>
            <span
              style={getBadgeStyle(
                globalMetrics.totals.interpretation.color || "#1e5fa8"
              )}
            >
              {globalMetrics.totals.interpretation.label}
            </span>
          </div>
        </div>
      </div>

      <div style={{ height: 18 }} />

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitle}>Grille analytique des sous-tâches</div>
          <div style={styles.toolbar}>
            <button style={styles.button} onClick={addEmptyRow}>
              Ajouter une sous-tâche
            </button>
            <button style={styles.buttonSecondary} onClick={resetFromBase}>
              Recharger base prescrit
            </button>
          </div>
        </div>
        <div style={styles.cardBody}>
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Ordre</th>
                  <th style={styles.th}>Phase</th>
                  <th style={styles.th}>Sous-tâche</th>
                  <th style={styles.th}>Prescrit (s)</th>
                  <th style={styles.th}>Réel 1</th>
                  <th style={styles.th}>Réel 2</th>
                  <th style={styles.th}>Réel 3</th>
                  <th style={styles.th}>Réel 4</th>
                  <th style={styles.th}>Réel 5</th>
                  <th style={styles.th}>Moyenne réelle</th>
                  <th style={styles.th}>Écart (s)</th>
                  <th style={styles.th}>Performance (%)</th>
                  <th style={styles.th}>Niveau d’écart</th>
                </tr>
              </thead>
              <tbody>
                {enrichedTasks.map((row) => (
                  <React.Fragment key={row.id}>
                    <tr>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.ordre}
                          onChange={(e) =>
                            updateRow(row.id, "ordre", e.target.value)
                          }
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          value={row.phase}
                          onChange={(e) =>
                            updateRow(row.id, "phase", e.target.value)
                          }
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          value={row.nom_sous_tache}
                          onChange={(e) =>
                            updateRow(row.id, "nom_sous_tache", e.target.value)
                          }
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.temps_prescrit}
                          onChange={(e) =>
                            updateRow(row.id, "temps_prescrit", e.target.value)
                          }
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.reel_1}
                          onChange={(e) => updateRow(row.id, "reel_1", e.target.value)}
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.reel_2}
                          onChange={(e) => updateRow(row.id, "reel_2", e.target.value)}
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.reel_3}
                          onChange={(e) => updateRow(row.id, "reel_3", e.target.value)}
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.reel_4}
                          onChange={(e) => updateRow(row.id, "reel_4", e.target.value)}
                        />
                      </td>
                      <td style={styles.td}>
                        <input
                          style={styles.input}
                          type="number"
                          value={row.reel_5}
                          onChange={(e) => updateRow(row.id, "reel_5", e.target.value)}
                        />
                      </td>
                      <td style={styles.td}>{row.moyenne_reelle.toFixed(2)}</td>
                      <td style={styles.td}>{row.ecart_sec.toFixed(2)}</td>
                      <td style={styles.td}>{row.performance_pct.toFixed(2)} %</td>
                      <td style={styles.td}>
                        <span style={getBadgeStyle(row.severityColor)}>
                          {row.niveau_ecart_label}
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td style={styles.td} colSpan={13}>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 16,
                          }}
                        >
                          <div>
                            <div style={{ ...styles.label, marginBottom: 8 }}>
                              Causes probables
                            </div>
                            <div style={styles.causesWrap}>
                              {causeLibrary.map((cause) => {
                                const checked = row.causes_probables.includes(cause.id);
                                return (
                                  <label key={cause.id} style={styles.checkItem}>
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleCause(row.id, cause.id)}
                                    />
                                    <span>{cause.label}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <div style={{ ...styles.label, marginBottom: 8 }}>
                              Commentaire ergonomique
                            </div>
                            <textarea
                              style={styles.textarea}
                              value={row.commentaire_ergo}
                              onChange={(e) =>
                                updateRow(row.id, "commentaire_ergo", e.target.value)
                              }
                              placeholder="Expliquer ici pourquoi l’écart existe : posture, variabilité, matière, interruption, difficulté de calcul, manutention, fatigue…"
                            />

                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 10,
                                marginTop: 10,
                              }}
                            >
                              <div>
                                <label style={styles.label}>Timestamp début vidéo</label>
                                <input
                                  style={styles.input}
                                  value={row.video_timestamp_start}
                                  onChange={(e) =>
                                    updateRow(
                                      row.id,
                                      "video_timestamp_start",
                                      e.target.value
                                    )
                                  }
                                  placeholder="00:00:00"
                                />
                              </div>
                              <div>
                                <label style={styles.label}>Timestamp fin vidéo</label>
                                <input
                                  style={styles.input}
                                  value={row.video_timestamp_end}
                                  onChange={(e) =>
                                    updateRow(
                                      row.id,
                                      "video_timestamp_end",
                                      e.target.value
                                    )
                                  }
                                  placeholder="00:00:12"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div style={styles.sectionGrid}>
        <div>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Top 5 sous-tâches les plus coûteuses</div>
            </div>
            <div style={styles.cardBody}>
              <ol style={styles.simpleList}>
                {topGapTasks.map((task) => (
                  <li key={task.id}>
                    <strong>{task.nom_sous_tache}</strong> — phase : {task.phase} — écart :
                    {" "}{task.ecart_sec.toFixed(2)} s — performance :
                    {" "}{task.performance_pct.toFixed(2)} %
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Synthèse par phase</div>
            </div>
            <div style={styles.cardBody}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ ...styles.table, minWidth: 700 }}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Phase</th>
                      <th style={styles.th}>Nb tâches</th>
                      <th style={styles.th}>Prescrit</th>
                      <th style={styles.th}>Réel</th>
                      <th style={styles.th}>Écart</th>
                      <th style={styles.th}>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {phaseSummaries.map((phase) => (
                      <tr key={phase.phase}>
                        <td style={styles.td}>{phase.phase}</td>
                        <td style={styles.td}>{phase.taskCount}</td>
                        <td style={styles.td}>{phase.prescribedTotal.toFixed(2)} s</td>
                        <td style={styles.td}>{phase.realTotal.toFixed(2)} s</td>
                        <td style={styles.td}>{phase.gapTotal.toFixed(2)} s</td>
                        <td style={styles.td}>{phase.performancePct.toFixed(2)} %</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Répartition des causes probables</div>
            </div>
            <div style={styles.cardBody}>
              {causeDistribution.length === 0 ? (
                <div style={styles.smallMuted}>
                  Aucune cause cochée pour le moment.
                </div>
              ) : (
                <ol style={styles.simpleList}>
                  {causeDistribution.map((item) => (
                    <li key={item.cause}>
                      <strong>{getCauseLabel(item.cause)}</strong> — {item.count}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Carte thermique des écarts critiques</div>
            </div>
            <div style={styles.cardBody}>
              {enrichedTasks.map((task) => {
                const width = `${Math.max(
                  4,
                  (toNumber(task.ecart_sec) / maxGap) * 100
                )}%`;

                return (
                  <div key={task.id} style={styles.heatRow}>
                    <div>{task.nom_sous_tache}</div>
                    <div style={styles.heatBarTrack}>
                      <div
                        style={{
                          width,
                          height: "100%",
                          background: task.severityColor || "#1e5fa8",
                          borderRadius: 999,
                        }}
                      />
                    </div>
                    <div>{task.ecart_sec.toFixed(2)} s</div>
                    <div>{task.performance_pct.toFixed(2)} %</div>
                    <div>
                      <span style={getBadgeStyle(task.severityColor)}>
                        {task.niveau_ecart_label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

