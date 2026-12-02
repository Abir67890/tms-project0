"use client";

import { useMemo, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://127.0.0.1:8000";

export default function RTSPMjpegPanel() {
  const [cameraId, setCameraId] = useState("phone_rtsp");
  const [rtspUrl, setRtspUrl] = useState("");
  const [width, setWidth] = useState(960);
  const [height, setHeight] = useState(540);
  const [fps, setFps] = useState(20);
  const [status, setStatus] = useState("inactive");
  const [message, setMessage] = useState("Ajoute une URL RTSP puis démarre le proxy.");
  const [streamVersion, setStreamVersion] = useState(0);
  const [statusData, setStatusData] = useState(null);

  const mjpegUrl = useMemo(() => {
    return `${API_BASE}/api/v1/rtsp/mjpeg/${encodeURIComponent(cameraId)}?v=${streamVersion}`;
  }, [cameraId, streamVersion]);

  async function startProxy() {
    try {
      setStatus("connecting");
      setMessage("Connexion au flux RTSP...");

      const res = await fetch(`${API_BASE}/api/v1/rtsp/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          camera_id: cameraId || "phone_rtsp",
          rtsp_url: rtspUrl,
          width: Number(width),
          height: Number(height),
          fps: Number(fps),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Erreur démarrage RTSP.");
      }

      setStatus("active");
      setStreamVersion(Date.now());
      setMessage("Proxy actif. Le flux MJPEG est disponible dans React.");
      await readStatus();
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  }

  async function stopProxy() {
    try {
      const res = await fetch(`${API_BASE}/api/v1/rtsp/stop/${encodeURIComponent(cameraId)}`, {
        method: "POST",
      });

      const data = await res.json();

      setStatus("inactive");
      setMessage(data.message || "Flux arrêté.");
      setStatusData(null);
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  }

  async function readStatus() {
    try {
      const res = await fetch(`${API_BASE}/api/v1/rtsp/status/${encodeURIComponent(cameraId)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Statut indisponible.");
      }

      setStatusData(data);

      if (data.last_error) {
        setMessage(data.last_error);
      } else if (data.has_frame) {
        setMessage("Flux actif : frame reçue.");
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main style={S.page}>
      <section style={S.hero}>
        <div>
          <p style={S.kicker}>ERGOAI TMS · RTSP → FASTAPI/OPENCV → MJPEG → REACT</p>
          <h1 style={S.title}>Phone / IP Camera RTSP Proxy</h1>
          <p style={S.subtitle}>
            Utilise un téléphone, une caméra IP ou un flux RTSP comme source vidéo pour le cockpit TMS.
            FastAPI/OpenCV lit RTSP, puis React affiche un flux MJPEG HTTP.
          </p>
        </div>

        <div style={S.statusBox}>
          <span>Statut</span>
          <strong style={{ color: status === "active" ? "#22c55e" : status === "error" ? "#ef4444" : "#facc15" }}>
            {status}
          </strong>
        </div>
      </section>

      <section style={S.grid}>
        <div style={S.panel}>
          <h2 style={S.h2}>Configuration caméra</h2>

          <label style={S.label}>Camera ID</label>
          <input
            value={cameraId}
            onChange={(e) => setCameraId(e.target.value)}
            style={S.input}
            placeholder="phone_rtsp"
          />

          <label style={S.label}>RTSP URL</label>
          <input
            value={rtspUrl}
            onChange={(e) => setRtspUrl(e.target.value)}
            style={S.input}
            placeholder="rtsp://user:password@192.168.1.50:554/stream1"
          />

          <div style={S.dimGrid}>
            <div>
              <label style={S.label}>Width</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                style={S.input}
              />
            </div>
            <div>
              <label style={S.label}>Height</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                style={S.input}
              />
            </div>
            <div>
              <label style={S.label}>FPS</label>
              <input
                type="number"
                value={fps}
                onChange={(e) => setFps(e.target.value)}
                style={S.input}
              />
            </div>
          </div>

          <div style={S.actions}>
            <button type="button" onClick={startProxy} style={S.primary}>
              Démarrer RTSP Proxy
            </button>
            <button type="button" onClick={stopProxy} style={S.secondary}>
              Arrêter
            </button>
            <button type="button" onClick={readStatus} style={S.secondary}>
              Vérifier statut
            </button>
          </div>

          <p style={S.message}>{message}</p>

          <div style={S.examples}>
            <strong>Exemples URL :</strong>
            <code>rtsp://192.168.1.50:554/stream1</code>
            <code>rtsp://user:pass@192.168.1.50:554/h264</code>
            <code>rtsp://192.168.1.50:8554/live</code>
          </div>
        </div>

        <div style={S.panel}>
          <h2 style={S.h2}>Flux MJPEG React</h2>

          <div style={S.videoBox}>
            {status === "active" ? (
              <img src={mjpegUrl} alt="RTSP MJPEG Stream" style={S.stream} />
            ) : (
              <div style={S.empty}>
                <strong>En attente du flux</strong>
                <span>Démarre le proxy pour afficher la caméra RTSP ici.</span>
              </div>
            )}

            <span style={S.liveBadge}>
              {status === "active" ? "MJPEG LIVE" : "OFFLINE"}
            </span>
          </div>

          <div style={S.mjpegUrl}>
            <strong>MJPEG URL</strong>
            <code>{mjpegUrl}</code>
          </div>
        </div>

        <div style={S.panel}>
          <h2 style={S.h2}>Statut backend</h2>

          {!statusData && <p style={S.message}>Aucun statut lu.</p>}

          {statusData && (
            <div style={S.statusGrid}>
              <Row label="Camera ID" value={statusData.camera_id} />
              <Row label="Running" value={String(statusData.running)} />
              <Row label="Has frame" value={String(statusData.has_frame)} />
              <Row label="Frame age" value={String(statusData.last_frame_age_seconds ?? "—")} />
              <Row label="Width" value={String(statusData.width)} />
              <Row label="Height" value={String(statusData.height)} />
              <Row label="FPS" value={String(statusData.fps)} />
              <Row label="Last error" value={statusData.last_error || "Aucune"} />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function Row({ label, value }) {
  return (
    <div style={S.row}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    padding: 24,
    background:
      "radial-gradient(circle at 12% 8%, rgba(14,165,233,.18), transparent 30%), linear-gradient(135deg,#020617,#0f172a,#111827)",
    color: "#f8fafc",
    fontFamily: "Inter, system-ui, Segoe UI, sans-serif",
  },
  hero: {
    display: "flex",
    justifyContent: "space-between",
    gap: 24,
    padding: 24,
    borderRadius: 30,
    background: "rgba(15,23,42,.74)",
    border: "1px solid rgba(148,163,184,.22)",
    boxShadow: "0 24px 80px rgba(0,0,0,.32)",
    marginBottom: 18,
  },
  kicker: {
    margin: 0,
    color: "#67e8f9",
    fontSize: 12,
    fontWeight: 950,
    letterSpacing: ".14em",
  },
  title: {
    margin: "8px 0",
    fontSize: "clamp(32px,4vw,56px)",
    lineHeight: 1,
    fontWeight: 950,
  },
  subtitle: {
    margin: 0,
    maxWidth: 980,
    color: "rgba(226,232,240,.72)",
    lineHeight: 1.7,
  },
  statusBox: {
    minWidth: 150,
    padding: 16,
    borderRadius: 22,
    background: "rgba(2,6,23,.42)",
    border: "1px solid rgba(148,163,184,.18)",
    display: "grid",
    gap: 6,
    height: "fit-content",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "380px minmax(0,1fr) 330px",
    gap: 18,
    alignItems: "start",
  },
  panel: {
    padding: 20,
    borderRadius: 28,
    background: "rgba(15,23,42,.74)",
    border: "1px solid rgba(148,163,184,.20)",
    boxShadow: "0 20px 70px rgba(0,0,0,.24)",
  },
  h2: {
    margin: "0 0 16px",
    fontSize: 22,
    fontWeight: 950,
  },
  label: {
    display: "block",
    margin: "12px 0 7px",
    color: "rgba(226,232,240,.78)",
    fontSize: 13,
    fontWeight: 900,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(2,6,23,.46)",
    color: "white",
    outline: "none",
  },
  dimGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: 10,
  },
  actions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 16,
  },
  primary: {
    padding: "12px 15px",
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(135deg,#06b6d4,#2563eb)",
    color: "white",
    fontWeight: 950,
    cursor: "pointer",
  },
  secondary: {
    padding: "12px 15px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(2,6,23,.42)",
    color: "#e2e8f0",
    fontWeight: 900,
    cursor: "pointer",
  },
  message: {
    marginTop: 14,
    padding: 12,
    borderRadius: 16,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
    color: "rgba(226,232,240,.76)",
    lineHeight: 1.6,
  },
  examples: {
    marginTop: 14,
    display: "grid",
    gap: 8,
    padding: 12,
    borderRadius: 16,
    background: "rgba(2,6,23,.34)",
    border: "1px solid rgba(148,163,184,.12)",
  },
  videoBox: {
    position: "relative",
    minHeight: 520,
    borderRadius: 24,
    overflow: "hidden",
    background: "#020617",
    border: "1px solid rgba(148,163,184,.17)",
  },
  stream: {
    width: "100%",
    height: "100%",
    minHeight: 520,
    objectFit: "contain",
    display: "block",
    background: "#000",
  },
  empty: {
    minHeight: 520,
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    color: "rgba(226,232,240,.72)",
  },
  liveBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(239,68,68,.18)",
    border: "1px solid rgba(248,113,113,.42)",
    color: "#fecaca",
    fontSize: 12,
    fontWeight: 950,
    letterSpacing: ".1em",
  },
  mjpegUrl: {
    marginTop: 14,
    display: "grid",
    gap: 8,
    padding: 12,
    borderRadius: 16,
    background: "rgba(2,6,23,.36)",
    border: "1px solid rgba(148,163,184,.12)",
    overflow: "auto",
  },
  statusGrid: {
    display: "grid",
    gap: 10,
  },
  row: {
    display: "grid",
    gap: 4,
    padding: 10,
    borderRadius: 14,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
  },
};
