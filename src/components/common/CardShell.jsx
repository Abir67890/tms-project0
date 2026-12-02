export default function CardShell({ P, title, subtitle, right, children, accent }) {
  return (
    <section
      style={{
        background: `linear-gradient(180deg, ${P.bgCard}, ${P.bgCardHover || P.bgSecondary})`,
        border: `1px solid ${(accent || P.borderGlow)}`,
        borderRadius: 16,
        padding: 16,
        boxShadow: P.shadow,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: P.textPrimary }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 11, color: P.textSecondary, marginTop: 4 }}>{subtitle}</div> : null}
        </div>
        {right || null}
      </div>
      {children}
    </section>
  );
}
