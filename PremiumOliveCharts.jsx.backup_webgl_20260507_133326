import React, { useEffect, useRef } from "react";
import { EmptyHint, Metric, SmallButton, scoreColor, getRiskColor } from "./PremiumOlivePrimitives";
import { IconClose } from "./PremiumOlivePrimitives";

export function DonutGauge({ P, value = 0, label = "Score", color }) {
  const radius = 62;
  const c = 2 * Math.PI * radius;
  const v = Math.max(0, Math.min(100, Number(value || 0)));
  const o = c - (v / 100) * c;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width="170" height="170" viewBox="0 0 170 170" aria-label={label} role="img">
        <circle cx="85" cy="85" r={radius} stroke={P.border} strokeWidth="14" fill="none" />
        <circle cx="85" cy="85" r={radius} stroke={color} strokeWidth="14" fill="none" strokeDasharray={c} strokeDashoffset={o} strokeLinecap="round" transform="rotate(-90 85 85)" />
        <text x="85" y="80" textAnchor="middle" fill={P.ink} fontSize="28" fontWeight="bold">
          {v}
        </text>
        <text x="85" y="103" textAnchor="middle" fill={P.muted} fontSize="12">
          {label}
        </text>
      </svg>
    </div>
  );
}

export function MiniBarChart({ P, values = [] }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, minHeight: 80 }}>
      {values.map((v, i) => (
        <div key={i} style={{ width: 16, height: Math.max(8, Math.min(70, Number(v || 0))), borderRadius: 999, background: `linear-gradient(180deg, ${P.royal}, ${P.olive})` }} />
      ))}
    </div>
  );
}

export function LineChart({ P, values = [], labels = [] }) {
  if (!values.length) return <EmptyHint P={P} text="No trend data." />;

  const width = 420;
  const height = 180;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(1, max - min);

  const points = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * (width - 40) + 20;
      const y = height - ((v - min) / range) * (height - 40) - 20;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-label="Trend chart" role="img">
        <rect x="0" y="0" width={width} height={height} rx="16" fill={P.paper} />
        <polyline fill="none" stroke={P.olive} strokeWidth="3" points={points} strokeLinecap="round" strokeLinejoin="round" />
        {values.map((v, i) => {
          const x = (i / Math.max(1, values.length - 1)) * (width - 40) + 20;
          const y = height - ((v - min) / range) * (height - 40) - 20;
          return <circle key={i} cx={x} cy={y} r="4" fill={P.accent} />;
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", color: P.muted, fontSize: 11, marginTop: 8 }}>
        {labels.map((label, i) => (
          <span key={i}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export function SegmentExposureTable({ P, heatmap = {} }) {
  const rows = [
    ["Neck", heatmap.neck || 0],
    ["Shoulders", heatmap.shoulders || 0],
    ["Elbows", heatmap.elbows || 0],
    ["Wrists", heatmap.wrists || 0],
    ["Trunk", heatmap.trunk || 0],
    ["Hips", heatmap.hips || 0],
    ["Knees", heatmap.knees || 0],
  ];
  return <div style={{ display: "grid", gap: 8 }}>{rows.map(([label, value]) => <Metric P={P} key={label} label={label} value={Number(value).toFixed(1)} accent={scoreColor(P, value)} />)}</div>;
}

export function RadarHeatmap({ P, heatmap = {} }) {
  const vals = [heatmap.neck || 0, heatmap.shoulders || 0, heatmap.elbows || 0, heatmap.wrists || 0, heatmap.trunk || 0, heatmap.hips || 0, heatmap.knees || 0];
  const points = vals
    .map((v, i) => {
      const angle = (Math.PI * 2 * i) / vals.length - Math.PI / 2;
      const r = 25 + Math.min(60, v * 0.6);
      const x = 100 + Math.cos(angle) * r;
      const y = 100 + Math.sin(angle) * r;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width="220" height="220" viewBox="0 0 200 200" aria-label="Heatmap radar" role="img">
      <circle cx="100" cy="100" r="70" fill="none" stroke={P.border} />
      <circle cx="100" cy="100" r="45" fill="none" stroke={P.border} opacity="0.7" />
      <polygon points={points} fill={`${P.olive}22`} stroke={P.olive} strokeWidth="2" />
    </svg>
  );
}

export function RiskMatrix({ P, value }) {
  const map = [
    ["Low", "Moderate", "High"],
    ["Moderate", "High", "Very High"],
    ["High", "Very High", "Critical"],
  ];
  const zone = value >= 80 ? 8 : value >= 50 ? 5 : 1;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
      {map.flatMap((row, r) =>
        row.map((cell, c) => {
          const idx = r * 3 + c;
          const active = idx === zone;
          return (
            <div key={`${r}-${c}`} style={{ padding: 14, borderRadius: 14, textAlign: "center", fontWeight: 700, border: `1px solid ${P.border}`, background: active ? P.olive : P.paper, color: active ? "white" : P.ink }}>
              {cell}
            </div>
          );
        })
      )}
    </div>
  );
}

export function FactorBreakdownChart({ P, values = [] }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {values.map((v, i) => (
        <div key={i}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: P.muted }}>
            <span>{v.label}</span>
            <span>{v.value}</span>
          </div>
          <div style={{ height: 10, background: P.oliveSoft, borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: `${Math.min(100, v.value)}%`, height: "100%", background: scoreColor(P, v.value) }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RealImageGallery({ P, images = [], onOpen }) {
  if (!images.length) return <EmptyHint P={P} text="No workstation images yet." />;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
      {images.map((img, i) => (
        <div key={i} style={{ borderRadius: 28, overflow: "hidden", border: `1px solid ${P.border}`, background: `linear-gradient(180deg, ${P.card}, ${P.paper})`, boxShadow: P.shadow }}>
          <button type="button" onClick={() => onOpen?.(img)} style={{ border: "none", padding: 0, background: "transparent", cursor: "pointer", display: "block", width: "100%" }}>
            <img src={img.src} alt={img.label} style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }} />
          </button>
          <div style={{ padding: 10, color: P.ink, fontSize: 13 }}>
            <div style={{ fontWeight: 800, fontFamily: "var(--premium-display)" }}>{img.label}</div>
            <div style={{ marginTop: 4, fontSize: 11, color: P.muted }}>{img.note || img.annotation || "Reference visual"}</div>
            <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", gap: 8, fontSize: 10, color: P.muted }}>
              <span>{img.segmentLabel || img.segment || "Reference"}</span>
              <span>{img.sourceLabel || "External source"}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BodySchema({ P, heatmap = {}, risk = "LOW", activeSegment = "trunk", onSegmentClick = () => {} }) {
  const zoneColor = (v) => scoreColor(P, Number(v || 0));
  const riskColor = getRiskColor(P, risk);
  const items = [
    { key: "neck", type: "circle", cx: 140, cy: 98, r: 8 },
    { key: "trunk", type: "rect", x: 100, y: 112, w: 80, h: 98, rx: 16 },
    { key: "shoulders_left", segment: "shoulders", type: "rect", x: 48, y: 118, w: 52, h: 15, rx: 7 },
    { key: "shoulders_right", segment: "shoulders", type: "rect", x: 180, y: 118, w: 52, h: 15, rx: 7 },
    { key: "elbows_left", segment: "elbows", type: "circle", cx: 42, cy: 126, r: 10 },
    { key: "elbows_right", segment: "elbows", type: "circle", cx: 238, cy: 126, r: 10 },
    { key: "wrists_left", segment: "wrists", type: "circle", cx: 18, cy: 126, r: 9 },
    { key: "wrists_right", segment: "wrists", type: "circle", cx: 262, cy: 126, r: 9 },
    { key: "hips_left", segment: "hips", type: "circle", cx: 118, cy: 228, r: 11 },
    { key: "hips_right", segment: "hips", type: "circle", cx: 162, cy: 228, r: 11 },
    { key: "knees_left", segment: "knees", type: "rect", x: 114, y: 240, w: 11, h: 82, rx: 7 },
    { key: "knees_right", segment: "knees", type: "rect", x: 155, y: 240, w: 11, h: 82, rx: 7 },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 22, alignItems: "center" }}>
      <div style={{ background: P.paper, borderRadius: 20, padding: 14, display: "flex", justifyContent: "center", border: `1px solid ${P.border}` }}>
        <svg width="280" height="400" viewBox="0 0 280 400" role="img" aria-label="Interactive body map">
          <text x="140" y="22" textAnchor="middle" fill={P.ink} fontSize="15" fontWeight="bold">
            Interactive Segment Body Map
          </text>
          <circle cx="140" cy="58" r="24" fill="#cbd5e1" stroke={P.ink} strokeWidth="1.2" />
          {items.map((it) => {
            const seg = it.segment || it.key;
            const selected = activeSegment === seg;
            const fill = zoneColor(heatmap[seg]);
            const common = { fill, stroke: selected ? riskColor : P.card, strokeWidth: selected ? 3 : 1.2, style: { cursor: "pointer" }, onClick: () => onSegmentClick(seg) };
            if (it.type === "circle") return <circle key={it.key} cx={it.cx} cy={it.cy} r={it.r} {...common} />;
            return <rect key={it.key} x={it.x} y={it.y} width={it.w} height={it.h} rx={it.rx} {...common} />;
          })}
          <text x="140" y="380" textAnchor="middle" fill={riskColor} fontSize="18" fontWeight="bold">
            Risk: {risk}
          </text>
        </svg>
      </div>
      <div>
        <SegmentExposureTable P={P} heatmap={heatmap} />
        <div style={{ marginTop: 12, padding: 14, borderRadius: 16, background: P.paper, border: `1px solid ${P.border}` }}>
          <div style={{ color: P.muted, marginBottom: 6 }}>Active segment</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: P.ink }}>{activeSegment}</div>
          <div style={{ color: scoreColor(P, heatmap?.[activeSegment] || 0), marginTop: 6, fontWeight: 700 }}>{Number(heatmap?.[activeSegment] || 0).toFixed(1)}</div>
        </div>
      </div>
    </div>
  );
}

export function Modal({ P, open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.38)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24 }}>
      <div style={{ width: "min(980px, 100%)", maxHeight: "88vh", overflow: "auto", background: P.card, border: `1px solid ${P.border}`, borderRadius: 28, boxShadow: P.shadow, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, color: P.ink }}>{title}</h3>
            <div style={{ color: P.muted, fontSize: 13, marginTop: 4 }}>Detailed method view and interpretation.</div>
          </div>
          <SmallButton P={P} onClick={onClose} icon={<IconClose />}>
            Close
          </SmallButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FullscreenPanel({ P, open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: P.bg, zIndex: 1100, overflow: "auto", padding: 28 }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, color: P.ink }}>{title}</h2>
            <div style={{ color: P.muted, marginTop: 6 }}>Expanded premium view</div>
          </div>
          <SmallButton P={P} onClick={onClose} icon={<IconClose />}>
            Exit fullscreen
          </SmallButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function DeepTechBackground({ P }) {
  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          background: `
            radial-gradient(circle at 15% 20%, ${P.electric}14, transparent 22%),
            radial-gradient(circle at 82% 18%, ${P.royal}12, transparent 20%),
            radial-gradient(circle at 55% 88%, ${P.amber}08, transparent 16%)
          `,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          opacity: 0.16,
          backgroundImage: `
            linear-gradient(${P.laser} 1px, transparent 1px),
            linear-gradient(90deg, ${P.laser} 1px, transparent 1px)
          `,
          backgroundSize: "38px 38px",
          zIndex: 0,
        }}
      />
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", background: `linear-gradient(180deg, transparent 0%, ${P.fog} 100%)`, zIndex: 0 }} />
    </>
  );
}

export function PulseDot({ color, size = 8 }) {
  return <span style={{ width: size, height: size, borderRadius: "50%", background: color, boxShadow: `0 0 10px ${color}`, display: "inline-block", animation: "pulseDot 1.4s ease-in-out infinite" }} />;
}

export function useCanvasWaves(P) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let frame = 0;
    let raf;

    const waves = [
      { color: P.accentRed || P.danger, amp: 25, freq: 0.05, phase: 0, offset: 58 },
      { color: P.accentOrange || P.amber, amp: 18, freq: 0.07, phase: 1, offset: 70 },
      { color: P.accentYellow || P.warn, amp: 15, freq: 0.09, phase: 2, offset: 82 },
      { color: P.accentCyan || P.electric, amp: 12, freq: 0.06, phase: 3, offset: 54 },
      { color: P.accentGreen || P.ok, amp: 10, freq: 0.08, phase: 4, offset: 64 },
    ];

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      ctx.strokeStyle = `${(P.borderBright || P.olive || "#888")}55`;
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      waves.forEach((w) => {
        ctx.beginPath();
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 4;

        for (let x = 0; x < W; x += 2) {
          const y = w.offset + Math.sin(x * w.freq + w.phase + frame * 0.02) * w.amp + Math.sin(x * w.freq * 2 + w.phase) * (w.amp * 0.4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      frame += 1;
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [P]);
  return canvasRef;
}
