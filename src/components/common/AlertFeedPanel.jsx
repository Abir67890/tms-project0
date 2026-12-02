const threshold = 70;

function severityTone(P, severity) {
  if (severity === "critical") return P.accentRed;
  if (severity === "high") return P.accentOrange;
  if (severity === "medium") return P.accentYellow;
  return P.accentCyan;
}

export default function AlertFeedPanel({ P, alertsBundle }) {
  const alerts = Array.isArray(alertsBundle?.alerts) ? alertsBundle.alerts : [];
  const counts = alertsBundle?.counts || {};

  if (!alertsBundle) {
    return (
      <div style={{ padding: 12, borderRadius: 14, border: `1px dashed ${P.borderGlow}`, background: `${P.bgSecondary}55`, color: P.textSecondary, fontSize: 11 }}>
        Les alertes prevention apparaitront ici apres calcul du bundle 5D.
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
        {[
          ["Critiques", counts.critical || 0, P.accentRed],
          ["High", counts.high || 0, P.accentOrange],
          ["Medium", counts.medium || 0, P.accentYellow],
          ["Open", alertsBundle?.open_count || 0, P.accentCyan],
        ].map(([label, value, tone]) => (
          <div key={label} style={{ padding: 10, borderRadius: 12, background: `${P.bgSecondary}66`, border: `1px solid ${P.borderGlow}` }}>
            <div style={{ fontSize: 10, color: P.textSecondary }}>{label}</div>
            <div style={{ marginTop: 6, fontSize: 22, fontWeight: 900, color: tone }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {alerts.slice(0, 6).map((alert) => {
          const tone = severityTone(P, alert?.severity);
          return (
            <div key={alert?.id} style={{ padding: 12, borderRadius: 14, border: `1px solid ${tone}55`, background: `${P.bgSecondary}88` }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: P.textPrimary }}>{alert?.title}</div>
                <div style={{ padding: "4px 8px", borderRadius: 999, background: `${tone}1A`, color: tone, fontSize: 10, fontWeight: 800, textTransform: "uppercase" }}>
                  {alert?.severity || "info"}
                </div>
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: P.textSecondary, lineHeight: 1.55 }}>{alert?.narrative}</div>
              <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8, fontSize: 10 }}>
                <div>
                  <div style={{ color: P.textSecondary }}>Dimension</div>
                  <div style={{ color: P.textPrimary, fontWeight: 700 }}>{alert?.dimension}</div>
                </div>
                <div>
                  <div style={{ color: P.textSecondary }}>Segment</div>
                  <div style={{ color: P.textPrimary, fontWeight: 700 }}>{alert?.segment || "multi"}</div>
                </div>
                <div>
                  <div style={{ color: P.textSecondary }}>Current</div>
                  <div style={{ color: P.textPrimary, fontWeight: 700 }}>{String(alert?.current_value ?? "derived")}</div>
                </div>
                <div>
                  <div style={{ color: P.textSecondary }}>Threshold</div>
                  <div style={{ color: P.textPrimary, fontWeight: 700 }}>{String(alert?.threshold ?? "derived")}</div>
                </div>
              </div>
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${P.borderGlow}`, fontSize: 11, color: P.textPrimary }}>
                <strong>Action:</strong> {alert?.recommended_action}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


