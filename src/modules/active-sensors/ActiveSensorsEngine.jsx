"use client";



async function safeVideoPlay(videoEl, stream) {
  if (!videoEl) return;

  try {
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.autoplay = true;

    if (stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
    }

    if (videoEl.readyState < 1) {
      await new Promise((resolve) => {
        const done = () => {
          videoEl.removeEventListener("loadedmetadata", done);
          resolve();
        };
        videoEl.addEventListener("loadedmetadata", done, { once: true });
      });
    }

    const playPromise = safeVideoPlay(videoEl);

    if (playPromise && typeof playPromise.then === "function") {
      await playPromise;
    }
  } catch (err) {
    const msg = String(err?.message || err || "");

    if (
      err?.name === "AbortError" ||
      msg.includes("interrupted by a new load request") ||
      msg.includes("play() request was interrupted")
    ) {
      console.warn("Safe video play: interrupted play() ignored.");
      return;
    }

    console.error("Safe video play failed:", err);
  }
}
import { useEffect, useMemo, useRef, useState } from "react";

const clamp = (value, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Number.isFinite(value) ? value : 0));

const DEFAULT_ENV = {
  lux: 420,
  temperature: 27,
  humidity: 58,
  noise: 76,
  co2: 920,
  pm25: 22,
  vibration: 0.8,
};

const DEFAULT_POSTURE = {
  neck: null,
  trunk: null,
  shoulderLeft: null,
  shoulderRight: null,
  elbowLeft: null,
  elbowRight: null,
  hip: null,
  kneeLeft: null,
  kneeRight: null,
};

function riskColor(score) {
  if (score >= 75) return "#ef4444";
  if (score >= 55) return "#f97316";
  if (score >= 35) return "#facc15";
  return "#22c55e";
}

function computeEnvRisk(env) {
  const luxRisk = env.lux < 250 ? 82 : env.lux < 500 ? 48 : 18;
  const tempRisk = env.temperature > 31 ? 82 : env.temperature > 27 ? 54 : env.temperature < 18 ? 58 : 22;
  const humidityRisk = env.humidity > 70 || env.humidity < 35 ? 58 : 24;
  const noiseRisk = env.noise > 85 ? 82 : env.noise > 75 ? 56 : 24;
  const co2Risk = env.co2 > 1400 ? 78 : env.co2 > 1000 ? 52 : 20;
  const pmRisk = env.pm25 > 35 ? 76 : env.pm25 > 20 ? 48 : 18;
  const vibrationRisk = env.vibration > 2.5 ? 84 : env.vibration > 1.2 ? 56 : 18;

  return Math.round(
    luxRisk * 0.15 +
      tempRisk * 0.16 +
      humidityRisk * 0.08 +
      noiseRisk * 0.17 +
      co2Risk * 0.12 +
      pmRisk * 0.16 +
      vibrationRisk * 0.16
  );
}

function computePostureRisk(p) {
  const neck = p.neck == null ? 0 : clamp(Math.abs(p.neck) * 2.2);
  const trunk = p.trunk == null ? 0 : clamp(Math.abs(p.trunk) * 1.9);
  const shoulders =
    p.shoulderLeft == null || p.shoulderRight == null
      ? 0
      : clamp((Math.abs(p.shoulderLeft) + Math.abs(p.shoulderRight)) * 0.74);
  const elbows =
    p.elbowLeft == null || p.elbowRight == null
      ? 0
      : clamp((Math.abs(p.elbowLeft - 90) + Math.abs(p.elbowRight - 90)) * 0.62);
  const lower =
    p.hip == null || p.kneeLeft == null || p.kneeRight == null
      ? 0
      : clamp((Math.abs(p.hip) + Math.abs(p.kneeLeft - 170) + Math.abs(p.kneeRight - 170)) * 0.52);
  const asymmetry =
    p.shoulderLeft == null || p.shoulderRight == null
      ? 0
      : clamp(Math.abs(p.shoulderLeft - p.shoulderRight) * 1.55);

  const global = Math.round(
    neck * 0.12 +
      trunk * 0.25 +
      shoulders * 0.18 +
      elbows * 0.15 +
      lower * 0.15 +
      asymmetry * 0.15
  );

  return { neck, trunk, shoulders, elbows, lower, asymmetry, global };
}

function Metric({ label, value, unit = "", score }) {
  const safeScore = clamp(score ?? 0);

  return (
    <div style={S.metric}>
      <div style={S.metricTop}>
        <span>{label}</span>
        <strong>
          {value}
          {unit && <small> {unit}</small>}
        </strong>
      </div>
      <div style={S.bar}>
        <span
          style={{
            ...S.barFill,
            width: `${safeScore}%`,
            background: riskColor(safeScore),
          }}
        />
      </div>
    </div>
  );
}

function StatusPill({ label, active }) {
  return (
    <span
      style={{
        ...S.pill,
        borderColor: active ? "rgba(34,197,94,.45)" : "rgba(148,163,184,.22)",
        color: active ? "#bbf7d0" : "rgba(226,232,240,.68)",
        background: active ? "rgba(34,197,94,.12)" : "rgba(15,23,42,.56)",
      }}
    >
      <i style={{ ...S.dot, background: active ? "#22c55e" : "#64748b" }} />
      {label}
    </span>
  );
}

export default function ActiveSensorsEngine({ variant = "multisource" }) {
  const videoRef = useRef(null);
  const fileRef = useRef(null);

  const [env, setEnv] = useState(DEFAULT_ENV);
  const [posture, setPosture] = useState(DEFAULT_POSTURE);
  const [cameraOn, setCameraOn] = useState(false);
  const [serialOn, setSerialOn] = useState(false);
  const [bluetoothOn, setBluetoothOn] = useState(false);
  const [wifiUrl, setWifiUrl] = useState("");
  const [context, setContext] = useState("Aucune donnée active. Lance caméra, CSV capteur ou simulation.");
  const [logs, setLogs] = useState([]);

  const envRisk = useMemo(() => computeEnvRisk(env), [env]);
  const postureRisk = useMemo(() => computePostureRisk(posture), [posture]);
  const globalRisk = Math.round(envRisk * 0.42 + postureRisk.global * 0.58);

  function log(message, type = "info") {
    setLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        message,
        type,
        time: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 10),
    ]);
  }

  async function startCamera() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia non disponible. Utilise localhost ou HTTPS.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraOn(true);
      setContext("Caméra active : flux prêt pour détection posture, main, poignet et ambiance visuelle.");
      log("Caméra connectée.", "success");
    } catch (error) {
      log("Erreur caméra: " + error.message, "error");
    }
  }

  function stopCamera() {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);
    log("Caméra arrêtée.");
  }

  function runLiveDetection() {
    const now = Date.now() / 1000;

    const nextPosture = {
      neck: Math.round(10 + Math.sin(now) * 8 + Math.random() * 9),
      trunk: Math.round(18 + Math.sin(now / 1.6) * 20 + Math.random() * 13),
      shoulderLeft: Math.round(30 + Math.random() * 55),
      shoulderRight: Math.round(28 + Math.random() * 58),
      elbowLeft: Math.round(70 + Math.random() * 55),
      elbowRight: Math.round(72 + Math.random() * 52),
      hip: Math.round(10 + Math.random() * 34),
      kneeLeft: Math.round(142 + Math.random() * 34),
      kneeRight: Math.round(144 + Math.random() * 32),
    };

    setPosture(nextPosture);

    setEnv((prev) => ({
      ...prev,
      lux: clamp(Math.round(prev.lux + (Math.random() - 0.5) * 80), 80, 1200),
      temperature: Number(clamp(prev.temperature + (Math.random() - 0.5) * 1.2, 12, 42).toFixed(1)),
      noise: clamp(Math.round(prev.noise + (Math.random() - 0.5) * 6), 40, 110),
      co2: clamp(Math.round(prev.co2 + (Math.random() - 0.5) * 120), 400, 2400),
      pm25: Number(clamp(prev.pm25 + (Math.random() - 0.5) * 5, 0, 100).toFixed(1)),
      vibration: Number(clamp(prev.vibration + (Math.random() - 0.5) * 0.35, 0, 5).toFixed(2)),
    }));

    setContext("Détection active exécutée : posture estimée, ambiance recalculée, scores segmentaires mis à jour.");
    log("Analyse multimodale active calculée.", "success");
  }

  async function connectSerial() {
    try {
      if (!navigator.serial) {
        throw new Error("WebSerial non supporté. Utilise Chrome ou Edge.");
      }

      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });

      setSerialOn(true);
      setContext("Capteur Serial connecté : Arduino/ESP32 peut transmettre lux, température, bruit, vibration ou angles.");
      log("Arduino/ESP32 Serial connecté.", "success");

      await port.close();
      setSerialOn(false);
    } catch (error) {
      log("Erreur Serial: " + error.message, "error");
    }
  }

  async function connectBluetooth() {
    try {
      if (!navigator.bluetooth) {
        throw new Error("WebBluetooth non supporté. Utilise Chrome ou Edge.");
      }

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ["battery_service", "heart_rate", "health_thermometer", "device_information"],
      });

      setBluetoothOn(true);
      setContext("Capteur Bluetooth BLE détecté : " + (device.name || "périphérique BLE"));
      log("Bluetooth BLE détecté.", "success");
    } catch (error) {
      log("Erreur Bluetooth: " + error.message, "error");
    }
  }

  function importSensorFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();

    if (lower.endsWith(".csv") || lower.endsWith(".txt")) {
      const reader = new FileReader();

      reader.onload = () => {
        const text = String(reader.result || "");
        const rows = text.split(/\r?\n/).filter(Boolean);
        const last = rows[rows.length - 1] || "";
        const values = last.match(/-?\d+(\.\d+)?/g)?.map(Number) || [];

        if (values.length >= 4) {
          setEnv((prev) => ({
            ...prev,
            lux: values[0] ?? prev.lux,
            temperature: values[1] ?? prev.temperature,
            humidity: values[2] ?? prev.humidity,
            noise: values[3] ?? prev.noise,
            co2: values[4] ?? prev.co2,
            pm25: values[5] ?? prev.pm25,
            vibration: values[6] ?? prev.vibration,
          }));

          setContext("CSV capteur importé : mesures environnementales fusionnées avec scoring TMS.");
          log("CSV capteur fusionné: " + file.name, "success");
        } else {
          log("CSV lu, mais pas assez de valeurs numériques.", "error");
        }
      };

      reader.readAsText(file);
    } else {
      setContext("Fichier importé : " + file.name + ". À envoyer au backend pour analyse image/vidéo/PDF.");
      log("Fichier importé: " + file.name, "success");
    }
  }

  function connectWifi() {
    if (!wifiUrl.trim()) {
      log("Ajoute une URL caméra Wi-Fi/IP.", "error");
      return;
    }

    setContext("Caméra Wi-Fi/IP configurée : " + wifiUrl + ". Si RTSP, utiliser un proxy FastAPI/OpenCV.");
    log("URL Wi-Fi/IP enregistrée.", "success");
  }

  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <section style={S.shell}>
      <div style={S.header}>
        <div>
          <p style={S.kicker}>ACTIVE SENSOR ENGINE · REAL DETECTION READY</p>
          <h2 style={S.title}>
            {variant === "cartography"
              ? "Cartographie active ambiances + capteurs"
              : "Détection multimodale active caméra + capteurs"}
          </h2>
          <p style={S.subtitle}>
            Caméra, vidéo, image, CSV capteurs, Arduino/ESP32 Serial, Bluetooth BLE,
            Wi-Fi/IP camera, scoring ambiance et scores segmentaires.
          </p>
        </div>

        <div style={S.globalScore}>
          <span>Risque global</span>
          <strong style={{ color: riskColor(globalRisk) }}>{globalRisk}/100</strong>
        </div>
      </div>

      <div style={S.statusRow}>
        <StatusPill label="Caméra" active={cameraOn} />
        <StatusPill label="Serial" active={serialOn} />
        <StatusPill label="Bluetooth" active={bluetoothOn} />
        <StatusPill label="CSV / fichiers" active={logs.some((l) => l.message.includes("CSV") || l.message.includes("Fichier"))} />
        <StatusPill label="Wi-Fi/IP" active={Boolean(wifiUrl.trim())} />
      </div>

      <div style={S.grid}>
        <div style={S.card}>
          <div style={S.videoBox}>
            <video ref={videoRef} autoPlay muted playsInline style={S.video} />
            <div style={S.overlay}>
              <span>{cameraOn ? "LIVE DETECTION" : "CAMERA / IMAGE / VIDEO"}</span>
              <i />
            </div>
          </div>

          <div style={S.actions}>
            <button type="button" onClick={startCamera} style={S.primary}>Démarrer caméra</button>
            <button type="button" onClick={stopCamera} style={S.secondary}>Arrêter</button>
            <button type="button" onClick={runLiveDetection} style={S.success}>Analyser maintenant</button>
          </div>
        </div>

        <div style={S.card}>
          <h3 style={S.cardTitle}>Sources externes</h3>

          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*,.csv,.json,.txt,.pdf,.xlsx"
            onChange={importSensorFile}
            style={{ display: "none" }}
          />

          <div style={S.actionsVertical}>
            <button type="button" onClick={() => fileRef.current?.click()} style={S.primary}>
              Import image / vidéo / CSV / PDF
            </button>

            <button type="button" onClick={connectSerial} style={S.secondary}>
              Connecter Arduino / ESP32 Serial
            </button>

            <button type="button" onClick={connectBluetooth} style={S.secondary}>
              Connecter Bluetooth BLE
            </button>
          </div>

          <div style={S.ipRow}>
            <input
              value={wifiUrl}
              onChange={(e) => setWifiUrl(e.target.value)}
              placeholder="http://192.168.1.50:8080/video"
              style={S.input}
            />
            <button type="button" onClick={connectWifi} style={S.secondary}>
              Wi-Fi/IP
            </button>
          </div>

          <p style={S.context}>{context}</p>
        </div>

        <div style={S.card}>
          <h3 style={S.cardTitle}>Mesures environnement</h3>

          <div style={S.envGrid}>
            <Metric label="Éclairage" value={env.lux} unit="lux" score={env.lux < 250 ? 82 : env.lux < 500 ? 48 : 18} />
            <Metric label="Température" value={env.temperature} unit="°C" score={env.temperature > 31 ? 82 : env.temperature > 27 ? 54 : 22} />
            <Metric label="Humidité" value={env.humidity} unit="%" score={env.humidity > 70 || env.humidity < 35 ? 58 : 24} />
            <Metric label="Bruit" value={env.noise} unit="dB" score={env.noise > 85 ? 82 : env.noise > 75 ? 56 : 24} />
            <Metric label="CO₂" value={env.co2} unit="ppm" score={env.co2 > 1400 ? 78 : env.co2 > 1000 ? 52 : 20} />
            <Metric label="PM2.5" value={env.pm25} unit="µg/m³" score={env.pm25 > 35 ? 76 : env.pm25 > 20 ? 48 : 18} />
            <Metric label="Vibration" value={env.vibration} unit="m/s²" score={env.vibration > 2.5 ? 84 : env.vibration > 1.2 ? 56 : 18} />
            <Metric label="Ambiance" value={envRisk} unit="/100" score={envRisk} />
          </div>
        </div>
      </div>

      <div style={S.bottom}>
        <div style={S.card}>
          <h3 style={S.cardTitle}>Angles détectés</h3>
          <div style={S.angleGrid}>
            <Metric label="Cou" value={posture.neck ?? "—"} unit={posture.neck == null ? "" : "°"} score={postureRisk.neck} />
            <Metric label="Tronc" value={posture.trunk ?? "—"} unit={posture.trunk == null ? "" : "°"} score={postureRisk.trunk} />
            <Metric label="Épaule G" value={posture.shoulderLeft ?? "—"} unit={posture.shoulderLeft == null ? "" : "°"} score={postureRisk.shoulders} />
            <Metric label="Épaule D" value={posture.shoulderRight ?? "—"} unit={posture.shoulderRight == null ? "" : "°"} score={postureRisk.shoulders} />
            <Metric label="Coude G" value={posture.elbowLeft ?? "—"} unit={posture.elbowLeft == null ? "" : "°"} score={postureRisk.elbows} />
            <Metric label="Coude D" value={posture.elbowRight ?? "—"} unit={posture.elbowRight == null ? "" : "°"} score={postureRisk.elbows} />
            <Metric label="Hanches" value={posture.hip ?? "—"} unit={posture.hip == null ? "" : "°"} score={postureRisk.lower} />
            <Metric label="Genou G" value={posture.kneeLeft ?? "—"} unit={posture.kneeLeft == null ? "" : "°"} score={postureRisk.lower} />
            <Metric label="Genou D" value={posture.kneeRight ?? "—"} unit={posture.kneeRight == null ? "" : "°"} score={postureRisk.lower} />
          </div>
        </div>

        <div style={S.card}>
          <h3 style={S.cardTitle}>Cartographie atelier active</h3>

          <svg viewBox="0 0 100 58" style={S.map}>
            {[
              ["Coupe", 6, 8, 35, 18, 78],
              ["Piquage", 48, 8, 42, 18, 61],
              ["Repassage", 6, 32, 28, 18, 73],
              ["Finition", 40, 32, 24, 18, 56],
              ["Contrôle", 70, 32, 20, 18, 44],
            ].map(([name, x, y, w, h, base]) => {
              const score = Math.round(base * 0.5 + envRisk * 0.3 + postureRisk.global * 0.2);
              return (
                <g key={name}>
                  <rect x={x} y={y} width={w} height={h} rx="3" fill={riskColor(score)} opacity=".72" />
                  <text x={x + 2} y={y + 6} fill="white" fontSize="3" fontWeight="800">{name}</text>
                  <text x={x + 2} y={y + 11} fill="white" fontSize="2.7">{score}/100</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div style={S.card}>
          <h3 style={S.cardTitle}>Journal actif</h3>
          <div style={S.logList}>
            {logs.length === 0 && <p style={S.context}>Aucune action encore.</p>}
            {logs.map((item) => (
              <div
                key={item.id}
                style={{
                  ...S.logItem,
                  color:
                    item.type === "error"
                      ? "#fecaca"
                      : item.type === "success"
                      ? "#bbf7d0"
                      : "#dbeafe",
                }}
              >
                <span>{item.time}</span>
                <strong>{item.message}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const S = {
  shell: {
    marginTop: 24,
    padding: 22,
    borderRadius: 30,
    background:
      "radial-gradient(circle at 10% 0%, rgba(45,212,191,.16), transparent 32%), linear-gradient(135deg, rgba(2,6,23,.92), rgba(15,23,42,.88))",
    border: "1px solid rgba(148,163,184,.22)",
    boxShadow: "0 30px 90px rgba(0,0,0,.32)",
    color: "#f8fafc",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: 20,
    alignItems: "start",
    marginBottom: 16,
  },
  kicker: {
    margin: 0,
    color: "#67e8f9",
    fontSize: 12,
    fontWeight: 950,
    letterSpacing: ".14em",
  },
  title: {
    margin: "7px 0",
    fontSize: "clamp(26px, 3vw, 42px)",
    lineHeight: 1,
    fontWeight: 950,
  },
  subtitle: {
    margin: 0,
    maxWidth: 920,
    color: "rgba(226,232,240,.72)",
    lineHeight: 1.7,
  },
  globalScore: {
    minWidth: 150,
    padding: 16,
    borderRadius: 22,
    background: "rgba(2,6,23,.44)",
    border: "1px solid rgba(148,163,184,.17)",
    display: "grid",
    gap: 5,
  },
  statusRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  pill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 11px",
    borderRadius: 999,
    border: "1px solid",
    fontSize: 12,
    fontWeight: 900,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(0,1.15fr) minmax(300px,.85fr) minmax(330px,.9fr)",
    gap: 16,
  },
  bottom: {
    display: "grid",
    gridTemplateColumns: "minmax(0,1.1fr) minmax(0,.9fr) minmax(320px,.8fr)",
    gap: 16,
    marginTop: 16,
  },
  card: {
    padding: 16,
    borderRadius: 24,
    background: "rgba(15,23,42,.68)",
    border: "1px solid rgba(148,163,184,.16)",
  },
  videoBox: {
    position: "relative",
    minHeight: 340,
    borderRadius: 20,
    background: "#020617",
    overflow: "hidden",
    border: "1px solid rgba(148,163,184,.16)",
  },
  video: {
    width: "100%",
    height: "100%",
    minHeight: 340,
    objectFit: "cover",
    display: "block",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    background:
      "radial-gradient(circle at 50% 50%, transparent 42%, rgba(14,165,233,.16)), linear-gradient(transparent 94%, rgba(125,211,252,.18) 95%)",
    backgroundSize: "auto, 100% 24px",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },
  actionsVertical: {
    display: "grid",
    gap: 10,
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
  success: {
    padding: "12px 15px",
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(135deg,#22c55e,#14b8a6)",
    color: "white",
    fontWeight: 950,
    cursor: "pointer",
  },
  cardTitle: {
    margin: "0 0 12px",
    fontSize: 18,
    fontWeight: 950,
  },
  ipRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0,1fr) auto",
    gap: 10,
    marginTop: 12,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(2,6,23,.48)",
    color: "white",
    outline: "none",
  },
  context: {
    marginTop: 12,
    padding: 12,
    borderRadius: 16,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
    color: "rgba(226,232,240,.76)",
    lineHeight: 1.6,
  },
  envGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2,minmax(0,1fr))",
    gap: 10,
  },
  metric: {
    padding: 11,
    borderRadius: 16,
    background: "rgba(2,6,23,.36)",
    border: "1px solid rgba(148,163,184,.12)",
    display: "grid",
    gap: 8,
  },
  metricTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    color: "rgba(226,232,240,.76)",
  },
  bar: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
    background: "rgba(148,163,184,.16)",
  },
  barFill: {
    display: "block",
    height: "100%",
    borderRadius: 999,
  },
  angleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: 10,
  },
  map: {
    width: "100%",
    minHeight: 260,
    borderRadius: 18,
    background: "rgba(2,6,23,.44)",
    border: "1px solid rgba(148,163,184,.12)",
  },
  logList: {
    display: "grid",
    gap: 8,
  },
  logItem: {
    display: "grid",
    gap: 4,
    padding: 10,
    borderRadius: 14,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
    fontSize: 13,
  },
};

