"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";
import React from "react";

const styles = {
  section: {
    display: "grid",
    gap: 10,
  },
  label: {
    fontSize: 12,
    color: "#55637d",
    fontWeight: 700,
    marginBottom: 6,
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
    color: "#17243d",
  },
  textarea: {
    width: "100%",
    minHeight: 84,
    padding: 10,
    borderRadius: 10,
    border: "1px solid #d7dfeb",
    resize: "vertical",
    fontSize: 13,
    background: "#fff",
    color: "#17243d",
  },
  tsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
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
};

export default function PrescritReelCausesPanel({
  row,
  causeLibrary = [],
  toggleCause,
  updateRow,
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
if (!row) return null;

  const selectedCauses = Array.isArray(row.causes_probables)
    ? row.causes_probables
    : [];

  return (
    <div style={styles.section}>
      <div>
        <div style={styles.label}>Causes probables</div>
        <div style={styles.causesWrap}>
          {causeLibrary.map((cause) => {
            const checked = selectedCauses.includes(cause.id);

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
        <div style={styles.label}>Commentaire ergonomique</div>
        <textarea
          style={styles.textarea}
          value={row.commentaire_ergo || ""}
          onChange={(e) =>
            updateRow(row.id, "commentaire_ergo", e.target.value)
          }
          placeholder="Expliquer ici l’origine de l’écart : posture, matière, variabilité, interruption, calcul, manutention, fatigue..."
        />
      </div>

      <div style={styles.tsGrid}>
        <div>
          <div style={styles.label}>Timestamp début vidéo</div>
          <input
            style={styles.input}
            value={row.video_timestamp_start || ""}
            onChange={(e) =>
              updateRow(row.id, "video_timestamp_start", e.target.value)
            }
            placeholder="00:00:00"
          />
        </div>

        <div>
          <div style={styles.label}>Timestamp fin vidéo</div>
          <input
            style={styles.input}
            value={row.video_timestamp_end || ""}
            onChange={(e) =>
              updateRow(row.id, "video_timestamp_end", e.target.value)
            }
            placeholder="00:00:12"
          />
        </div>
      </div>
    </div>
  );
}
