import React, { useMemo, useState } from "react";
import { Card, EmptyHint, Metric, SeverityBadge, SmallButton, monoMetricStyle, scoreColor } from "./PremiumOlivePrimitives";
import { Modal } from "./PremiumOliveCharts";
import { IconBody, IconRefresh, IconSearch } from "./PremiumOlivePrimitives";
import { layerStyle } from "./PremiumOlivePrimitives";

function formatNumber(v, digits = 2) {
  const n = Number(v);
  if (!Number.isFinite(n)) return "-";
  return n.toFixed(digits);
}

function SegmentRow({ P, seg, active, onClick }) {
  const severity = String(seg?.severity || "LOW");
  const exposure = Number(seg?.exposure_index || 0);
  const freq = seg?.estimated_frequency_per_min;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        textAlign: "left",
        border: `1px solid ${active ? P.olive : P.border}`,
        background: active ? `${P.oliveSoft}` : P.paper,
        borderRadius: 16,
        padding: 12,
        cursor: "pointer",
        display: "grid",
        gridTemplateColumns: "1.2fr 0.6fr 0.5fr 0.7fr",
        gap: 10,
        alignItems: "center",
      }}
    >
      <div>
        <div style={{ fontWeight: 900, color: P.ink }}>{seg?.label_fr || seg?.segment}</div>
        <div style={{ color: P.muted, fontSize: 12, marginTop: 4 }}>
          Indice exposition:{" "}
          <span style={{ ...monoMetricStyle(P, scoreColor(P, exposure)), fontWeight: 900 }}>{formatNumber(exposure, 1)}</span>
        </div>
      </div>
      <div style={{ justifySelf: "start" }}>
        <SeverityBadge P={P} risk={severity} />
      </div>
      <div>
        <div style={{ color: P.muted, fontSize: 12 }}>Fréq. estimée</div>
        <div style={{ fontWeight: 900, color: P.ink, ...monoMetricStyle(P, P.electric) }}>{freq == null ? "-" : `${formatNumber(freq, 2)}/min`}</div>
      </div>
      <div>
        <div style={{ color: P.muted, fontSize: 12 }}>Confiance</div>
        <div style={{ fontWeight: 900, color: P.ink, ...monoMetricStyle(P, P.metal) }}>{formatNumber(seg?.confidence_index ?? 0, 0)}/100</div>
      </div>
    </button>
  );
}

function SegmentDetail({ P, seg }) {
  const possible = Array.isArray(seg?.possible_tms) ? seg.possible_tms : [];
  const actions = Array.isArray(seg?.recommended_actions) ? seg.recommended_actions : [];

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <div style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
          <div style={{ color: P.muted, fontSize: 12 }}>Gravité</div>
          <div style={{ marginTop: 8 }}>
            <SeverityBadge P={P} risk={String(seg?.severity || "LOW")} />
          </div>
        </div>
        <div style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
          <div style={{ color: P.muted, fontSize: 12 }}>Indice exposition</div>
          <div style={{ fontSize: 28, fontWeight: 900, marginTop: 8, ...monoMetricStyle(P, scoreColor(P, Number(seg?.exposure_index || 0))) }}>{formatNumber(seg?.exposure_index, 1)}</div>
        </div>
        <div style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
          <div style={{ color: P.muted, fontSize: 12 }}>Fréquence estimée</div>
          <div style={{ fontSize: 20, fontWeight: 900, marginTop: 10, ...monoMetricStyle(P, P.electric) }}>
            {seg?.estimated_frequency_per_min == null ? "-" : `${formatNumber(seg.estimated_frequency_per_min, 2)}/min`}
          </div>
          <div style={{ marginTop: 8, color: P.muted, fontSize: 12 }}>Approximation basée sur heatmap + fréquence globale.</div>
        </div>
      </div>

      <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
        <div style={{ fontWeight: 900, color: P.ink }}>TMS possibles (screening)</div>
        {possible.length ? (
          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            {possible.slice(0, 6).map((t, idx) => (
              <div key={idx} style={{ borderRadius: 14, border: `1px solid ${P.border}`, background: P.card, padding: 12 }}>
                <div style={{ fontWeight: 900, color: P.ink }}>{t?.label || "Trouble possible"}</div>
                {t?.why ? <div style={{ marginTop: 6, color: P.muted, fontSize: 12 }}>Pourquoi: {t.why}</div> : null}
                {t?.symptoms ? <div style={{ marginTop: 6, color: P.muted, fontSize: 12 }}>Symptômes typiques: {t.symptoms}</div> : null}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginTop: 10, color: P.muted }}>Aucune hypothèse proposée (données insuffisantes ou exposition faible).</div>
        )}
        <div style={{ marginTop: 10, color: P.muted, fontSize: 12 }}>
          Attention: ce module n'est pas un diagnostic médical. Si symptômes: consulter médecin du travail / professionnel de santé.
        </div>
      </div>

      <div style={{ borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper, padding: 14 }}>
        <div style={{ fontWeight: 900, color: P.ink }}>Solutions & actions correctives</div>
        {actions.length ? (
          <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
            {actions.slice(0, 10).map((a) => (
              <div key={a} style={{ borderRadius: 14, border: `1px solid ${P.border}`, background: P.card, padding: 12 }}>
                {a}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginTop: 10, color: P.muted }}>Aucune action proposée.</div>
        )}
      </div>
    </div>
  );
}

export function SegmentDiagnosticPanel({ P, diagnostic, onRefresh, activeSegment, onSelectSegment }) {
  const [openSeg, setOpenSeg] = useState(null);
  const segments = useMemo(() => (Array.isArray(diagnostic?.segments) ? diagnostic.segments : []), [diagnostic]);

  return (
    <Card
      P={P}
      title="Diagnostic TMS par segment (screening)"
      subtitle="Gravité + fréquence estimée + hypothèses + solutions"
      icon={<IconBody />}
      style={{ ...layerStyle(P, 1, `${P.electric}20`) }}
      right={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <SmallButton P={P} onClick={onRefresh} icon={<IconRefresh />}>
            Rafraîchir
          </SmallButton>
        </div>
      }
    >
      {!segments.length ? (
        <EmptyHint P={P} text="Pas de diagnostic segmentaire disponible (lancez une analyse vidéo ou chargez un historique)." />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.6fr 0.5fr 0.7fr", gap: 10, color: P.muted, fontSize: 12, padding: "0 6px" }}>
            <div>Segment</div>
            <div>Gravité</div>
            <div>Fréq.</div>
            <div>Confiance</div>
          </div>
          {segments.map((seg) => (
            <SegmentRow
              key={seg.segment}
              P={P}
              seg={seg}
              active={String(activeSegment || "") === String(seg.segment)}
              onClick={() => {
                onSelectSegment?.(seg.segment);
                setOpenSeg(seg);
              }}
            />
          ))}
        </div>
      )}

      <Modal P={P} open={!!openSeg} title={`Diagnostic: ${openSeg?.label_fr || openSeg?.segment || ""}`} onClose={() => setOpenSeg(null)}>
        {openSeg ? <SegmentDetail P={P} seg={openSeg} /> : null}
      </Modal>
    </Card>
  );
}

export function DiagnosticSummaryMini({ P, diagnostic }) {
  const top = Array.isArray(diagnostic?.top_segments) ? diagnostic.top_segments : [];
  if (!top.length) return null;
  return (
    <Card P={P} title="Top segments" subtitle="Hotspots prioritaires" icon={<IconSearch />} style={{ ...layerStyle(P, 2, `${P.amber}18`) }}>
      <div style={{ display: "grid", gap: 10 }}>
        {top.slice(0, 3).map((seg) => (
          <div key={seg.segment} style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <div style={{ fontWeight: 900 }}>{seg?.label_fr || seg.segment}</div>
              <SeverityBadge P={P} risk={String(seg?.severity || "LOW")} />
            </div>
            <div style={{ marginTop: 8 }}>
              <Metric P={P} label="Indice" value={formatNumber(seg?.exposure_index, 1)} accent={scoreColor(P, Number(seg?.exposure_index || 0))} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

