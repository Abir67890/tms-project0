import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, Metric, SmallButton, monoMetricStyle } from "./PremiumOlivePrimitives";
import { IconCopy, IconPlus, IconRefresh, IconClose, IconLayers, IconTarget } from "./PremiumOlivePrimitives";
import { layerStyle } from "./PremiumOlivePrimitives";

export function useLocalStorageState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = window?.localStorage?.getItem(key);
      if (raw == null) return initialValue;
      return JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window?.localStorage?.setItem(key, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [key, state]);

  return [state, setState];
}

function flattenJson(value, path = "$", acc = []) {
  const t = Object.prototype.toString.call(value);
  if (value === null || value === undefined) {
    acc.push({ path, type: "null", value: null });
    return acc;
  }
  if (t === "[object Array]") {
    acc.push({ path, type: "array", value: `len=${value.length}` });
    value.forEach((v, idx) => flattenJson(v, `${path}[${idx}]`, acc));
    return acc;
  }
  if (t === "[object Object]") {
    acc.push({ path, type: "object", value: "" });
    Object.keys(value)
      .sort()
      .forEach((k) => flattenJson(value[k], `${path}.${k}`, acc));
    return acc;
  }
  acc.push({ path, type: typeof value, value });
  return acc;
}

export function DataExplorer({ P, title, data, onToast }) {
  const [query, setQuery] = useState("");
  const flat = useMemo(() => flattenJson(data || {}), [data]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return flat;
    return flat.filter((row) => String(row.path).toLowerCase().includes(q) || String(row.type).toLowerCase().includes(q) || String(row.value).toLowerCase().includes(q));
  }, [flat, query]);

  return (
    <Card P={P} title={title} subtitle="Explore paths, types, and values" icon={<IconLayers />} style={{ ...layerStyle(P, 2, `${P.electric}18`) }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search JSON path/value..." style={{ flex: 1, padding: 12, borderRadius: 14, border: `1px solid ${P.border}`, background: P.paper, color: P.ink }} />
        <SmallButton
          P={P}
          onClick={() => {
            const payload = JSON.stringify(data || {}, null, 2);
            navigator.clipboard
              .writeText(payload)
              .then(() => onToast?.("Full JSON copied", "success"))
              .catch(() => onToast?.("Copy failed", "error"));
          }}
          icon={<IconCopy />}
          tone="primary"
        >
          Copy JSON
        </SmallButton>
      </div>
      <div style={{ maxHeight: 420, overflow: "auto", borderRadius: 18, border: `1px solid ${P.border}`, background: P.paper }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.6fr 1.1fr auto", gap: 10, padding: "10px 12px", color: P.muted, fontSize: 12, borderBottom: `1px solid ${P.border}`, position: "sticky", top: 0, background: P.paper }}>
          <div>Path</div>
          <div>Type</div>
          <div>Value</div>
          <div />
        </div>
        {filtered.slice(0, 800).map((row) => (
          <div key={row.path} style={{ display: "grid", gridTemplateColumns: "1.3fr 0.6fr 1.1fr auto", gap: 10, padding: "10px 12px", borderBottom: `1px solid ${P.border}` }}>
            <div style={{ ...monoMetricStyle(P, P.metal), fontSize: 12 }}>{row.path}</div>
            <div style={{ color: P.muted, fontSize: 12 }}>{row.type}</div>
            <div style={{ color: P.ink, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{String(row.value)}</div>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(String(row.value ?? "")).then(() => onToast?.("Value copied", "success")).catch(() => onToast?.("Copy failed", "error"))}
              style={{ border: `1px solid ${P.border}`, background: P.card, color: P.ink, borderRadius: 10, padding: "6px 10px", cursor: "pointer", fontWeight: 700 }}
            >
              Copy
            </button>
          </div>
        ))}
        {filtered.length > 800 ? <div style={{ padding: 12, color: P.muted, fontSize: 12 }}>Showing first 800 rows.</div> : null}
      </div>
    </Card>
  );
}

export function ImageMeasureModal({ P, open, image, onClose, onSave }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [points, setPoints] = useState([]);

  useEffect(() => {
    if (!open) return;
    setPoints([]);
  }, [open, image?.src]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = image?.src || "";
    img.onload = () => {
      imgRef.current = img;
      const maxW = 860;
      const maxH = 520;
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
  }, [open, image?.src]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const img = imgRef.current;
    if (!canvas || !ctx || !img) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const drawPoint = (p, idx) => {
      ctx.beginPath();
      ctx.fillStyle = idx === 0 ? "rgba(255,215,0,0.95)" : "rgba(0,255,180,0.95)";
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 2;
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    points.forEach(drawPoint);

    if (points.length === 2) {
      ctx.strokeStyle = "rgba(110,123,255,0.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      ctx.lineTo(points[1].x, points[1].y);
      ctx.stroke();
    }
  }, [open, points]);

  if (!open) return null;

  const distance = points.length === 2 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.62)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000, padding: 20 }}>
      <div style={{ width: "min(980px, 100%)", background: P.card, border: `1px solid ${P.border}`, borderRadius: 22, padding: 16, boxShadow: P.shadow }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div>
            <div style={{ fontWeight: 900, color: P.ink, fontSize: 16 }}>Image measurement</div>
            <div style={{ color: P.muted, fontSize: 12, marginTop: 4 }}>Click two points to measure (pixels).</div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <SmallButton P={P} onClick={() => setPoints([])} icon={<IconRefresh />}>
              Reset
            </SmallButton>
            <SmallButton
              P={P}
              onClick={() => {
                if (points.length !== 2) return;
                onSave?.({ src: image?.src, label: image?.label, points, distance_px: Math.round(distance) });
              }}
              disabled={points.length !== 2}
              tone="primary"
              icon={<IconPlus />}
            >
              Save measure
            </SmallButton>
            <SmallButton P={P} onClick={onClose} icon={<IconClose />}>
              Close
            </SmallButton>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: 12, alignItems: "start" }}>
          <div style={{ borderRadius: 16, border: `1px solid ${P.border}`, overflow: "hidden", background: P.paper }}>
            <canvas
              ref={canvasRef}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                setPoints((prev) => (prev.length >= 2 ? [{ x, y }] : [...prev, { x, y }]));
              }}
              style={{ display: "block", width: "100%", height: "auto", cursor: "crosshair" }}
            />
          </div>
          <div style={{ borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper, padding: 12 }}>
            <div style={{ color: P.muted, fontSize: 12, marginBottom: 8 }}>Measurement</div>
            <Metric P={P} label="Points" value={points.length} />
            <Metric P={P} label="Distance (px)" value={points.length === 2 ? Math.round(distance) : "-"} accent={points.length === 2 ? P.electric : P.muted} />
            <div style={{ marginTop: 10, color: P.muted, fontSize: 12, lineHeight: 1.6 }}>Tip: use this to estimate reach distance, tool travel, or work‑zone spread (relative, not calibrated).</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MeasuresPanel({ P, measures = [] }) {
  if (!measures.length) return null;
  return (
    <Card P={P} title="Saved Measures" subtitle="Local measurement log" icon={<IconTarget />} style={{ ...layerStyle(P, 2, `${P.electric}14`), marginTop: 16 }}>
      <div style={{ display: "grid", gap: 10 }}>
        {measures.slice(0, 10).map((m) => (
          <div key={m.id} style={{ padding: 12, borderRadius: 16, border: `1px solid ${P.border}`, background: P.paper }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <div style={{ fontWeight: 900, color: P.ink }}>{m.label || "Image"}</div>
              <div style={{ ...monoMetricStyle(P, P.electric), fontWeight: 900 }}>{m.distance_px}px</div>
            </div>
            <div style={{ marginTop: 6, color: P.muted, fontSize: 12 }}>{m.created_at}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

