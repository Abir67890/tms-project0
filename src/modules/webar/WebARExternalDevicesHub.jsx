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
import { useEffect, useRef, useState } from "react";

const DEVICES = [
  {
    id: "camera",
    name: "Caméra / Webcam",
    connection: "USB · intégrée · capture card",
    api: "getUserMedia video",
    usage: "Analyse posture, main, poignet, AR Ergonomics overlay, vidéo live.",
  },
  {
    id: "microphone",
    name: "Microphone",
    connection: "USB · jack · Bluetooth système",
    api: "getUserMedia audio",
    usage: "Notes vocales, bruit ambiant, commentaire opérateur.",
  },
  {
    id: "files",
    name: "Fichiers / Flash USB / Carte mémoire",
    connection: "USB flash · SD card · disque local",
    api: "input type=file",
    usage: "Importer vidéo, image, CSV, JSON, Excel, PDF.",
  },
  {
    id: "serial",
    name: "Arduino / ESP32 / Capteur série",
    connection: "USB Serial",
    api: "navigator.serial",
    usage: "IMU, angle poignet, force, cadence, bouton incident.",
  },
  {
    id: "bluetooth",
    name: "Bluetooth BLE",
    connection: "Bluetooth Low Energy",
    api: "navigator.bluetooth",
    usage: "Wearable, fréquence cardiaque, température, IMU BLE.",
  },
  {
    id: "usb",
    name: "WebUSB",
    connection: "USB compatible WebUSB",
    api: "navigator.usb",
    usage: "Périphérique USB spécialisé avec firmware compatible.",
  },
  {
    id: "wifi",
    name: "Wi-Fi / IP Camera",
    connection: "Wi-Fi · HTTP · MJPEG · ESP32-CAM",
    api: "URL réseau",
    usage: "Caméra IP, smartphone caméra, ESP32-CAM, API locale.",
  },
];

export default function WebARExternalDevicesHub() {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const fileRef = useRef(null);

  const [active, setActive] = useState("camera");
  const [logs, setLogs] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [micros, setMicros] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedMicro, setSelectedMicro] = useState("");
  const [wifiUrl, setWifiUrl] = useState("");
  const [filePreview, setFilePreview] = useState(null);

  const current = DEVICES.find((d) => d.id === active);

  function log(message, type = "info") {
    setLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString(),
        message,
        type,
      },
      ...prev.slice(0, 12),
    ]);
  }

  async function refreshDevices() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        log("getUserMedia non disponible. Ouvre avec http://localhost:3000 ou HTTPS.", "error");
        return;
      }

      // Important: Chrome/Edge masquent souvent les devices avant permission.
      const permissionStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      permissionStream.getTracks().forEach((track) => track.stop());

      const list = await navigator.mediaDevices.enumerateDevices();

      const camList = list.filter((d) => d.kind === "videoinput");
      const micList = list.filter((d) => d.kind === "audioinput");

      setCameras(camList);
      setMicros(micList);

      if (camList.length > 0) {
        setSelectedCamera(camList[0].deviceId);
      }

      if (micList.length > 0 && !selectedMicro) {
        setSelectedMicro(micList[0].deviceId);
      }

      if (camList.length === 0) {
        log("Aucune caméra navigateur trouvée. Windows voit HP HD Camera, donc vérifie permission Chrome/Edge.", "error");
      } else {
        log(`${camList.length} caméra(s) détectée(s): ${camList.map((c, i) => c.label || "Caméra " + (i + 1)).join(", ")}`, "success");
      }
    } catch (err) {
      log("Permission caméra refusée ou caméra occupée: " + err.message, "error");
    }
  }
  async function startCamera() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia non supporté.");
      }

      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedCamera ? { exact: selectedCamera } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      });

      videoRef.current.srcObject = stream;
      log("Caméra connectée pour AR Ergonomics live.", "success");
      await refreshDevices();
    } catch (err) {
      log("Erreur caméra: " + err.message, "error");
    }
  }

  function stopCamera() {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      log("Caméra arrêtée.");
    }
  }

  async function startMicro() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("getUserMedia audio non supporté.");
      }

      stopMicro();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: false,
        audio: {
          deviceId: selectedMicro ? { exact: selectedMicro } : undefined,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      audioRef.current.srcObject = stream;
      log("Micro connecté.", "success");
      await refreshDevices();
    } catch (err) {
      log("Erreur micro: " + err.message, "error");
    }
  }

  function stopMicro() {
    if (audioRef.current?.srcObject) {
      audioRef.current.srcObject.getTracks().forEach((track) => track.stop());
      audioRef.current.srcObject = null;
      log("Micro arrêté.");
    }
  }

  function importFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    setFilePreview({
      name: file.name,
      type: file.type || "inconnu",
      size: file.size,
      url,
    });

    log("Fichier importé: " + file.name, "success");
  }

  async function connectSerial() {
    try {
      if (!navigator.serial) {
        throw new Error("WebSerial non supporté. Utilise Chrome ou Edge.");
      }

      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });

      log("Périphérique Serial connecté à 9600 bauds.", "success");

      await port.close();
    } catch (err) {
      log("Erreur Serial: " + err.message, "error");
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

      log("Bluetooth détecté: " + (device.name || "périphérique BLE"), "success");
    } catch (err) {
      log("Erreur Bluetooth: " + err.message, "error");
    }
  }

  async function connectUsb() {
    try {
      if (!navigator.usb) {
        throw new Error("WebUSB non supporté. Utilise Chrome ou Edge.");
      }

      const device = await navigator.usb.requestDevice({ filters: [] });

      log("USB détecté: " + (device.productName || "périphérique USB"), "success");
    } catch (err) {
      log("Erreur WebUSB: " + err.message, "error");
    }
  }

  function connectWifi() {
    if (!wifiUrl.trim()) {
      log("Ajoute une URL Wi-Fi/IP valide.", "error");
      return;
    }

    log("Flux Wi-Fi/IP configuré: " + wifiUrl, "success");
  }

  useEffect(() => {
    refreshDevices();

    return () => {
      stopCamera();
      stopMicro();
    };
  }, []);

  return (
    <main style={S.page}>
      <section style={S.hero}>
        <div>
          <p style={S.kicker}>WEBAR · EXTERNAL INPUTS · ERGOAI TMS</p>
          <h1 style={S.title}>Connexion périphériques externes</h1>
          <p style={S.sub}>
            Caméra, micro, fichiers, flash USB, carte mémoire, Arduino Serial,
            Bluetooth BLE, WebUSB et caméra Wi-Fi/IP.
          </p>
        </div>
      </section>

      <section style={S.grid}>
        <aside style={S.side}>
          {DEVICES.map((device) => (
            <button
              key={device.id}
              type="button"
              onClick={() => setActive(device.id)}
              style={{
                ...S.tab,
                ...(active === device.id ? S.tabActive : {}),
              }}
            >
              <strong>{device.name}</strong>
              <span>{device.connection}</span>
            </button>
          ))}
        </aside>

        <section style={S.panel}>
          <div style={S.panelTop}>
            <div>
              <h2 style={S.h2}>{current.name}</h2>
              <p style={S.text}>{current.usage}</p>
            </div>
            <span style={S.badge}>{current.api}</span>
          </div>

          {active === "camera" && (
            <div style={S.two}>
              <div style={S.card}>
                <label style={S.label}>Caméra disponible</label>
                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  style={S.input}
                >
                  {cameras.map((cam, i) => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                      {cam.label || `Caméra ${i + 1}`}
                    </option>
                  ))}
                </select>

                <div style={S.actions}>
                  <button onClick={refreshDevices} style={S.secondary}>Scanner périphériques</button>
                  <button onClick={startCamera} style={S.primary}>Démarrer</button>
                  <button onClick={stopCamera} style={S.secondary}>Arrêter</button>
                </div>
              </div>

              <div style={S.preview}>
                <video ref={videoRef} autoPlay muted playsInline style={S.video} />
                <div style={S.overlay}>LIVE WEBAR</div>
              </div>
            </div>
          )}

          {active === "microphone" && (
            <div style={S.card}>
              <label style={S.label}>Micro disponible</label>
              <select
                value={selectedMicro}
                onChange={(e) => setSelectedMicro(e.target.value)}
                style={S.input}
              >
                {micros.map((mic, i) => (
                  <option key={mic.deviceId} value={mic.deviceId}>
                    {mic.label || `Micro ${i + 1}`}
                  </option>
                ))}
              </select>

              <audio ref={audioRef} autoPlay muted />

              <div style={S.actions}>
                <button onClick={startMicro} style={S.primary}>Démarrer micro</button>
                <button onClick={stopMicro} style={S.secondary}>Arrêter</button>
              </div>
            </div>
          )}

          {active === "files" && (
            <div style={S.card}>
              <p style={S.text}>
                Pour flash USB et carte mémoire, le navigateur demande une sélection manuelle.
                C’est normal pour la sécurité.
              </p>

              <input
                ref={fileRef}
                type="file"
                accept="video/*,image/*,.csv,.json,.txt,.xlsx,.pdf"
                onChange={importFile}
                style={{ display: "none" }}
              />

              <button onClick={() => fileRef.current?.click()} style={S.primary}>
                Importer fichier
              </button>

              {filePreview && (
                <div style={S.fileBox}>
                  <strong>{filePreview.name}</strong>
                  <span>Type: {filePreview.type}</span>
                  <span>Taille: {(filePreview.size / 1024 / 1024).toFixed(2)} MB</span>

                  {filePreview.type.startsWith("video/") && (
                    <video src={filePreview.url} controls style={S.media} />
                  )}

                  {filePreview.type.startsWith("image/") && (
                    <img src={filePreview.url} alt={filePreview.name} style={S.media} />
                  )}
                </div>
              )}
            </div>
          )}

          {active === "serial" && (
            <div style={S.card}>
              <p style={S.text}>
                Pour Arduino / ESP32 : utilise USB Serial. Exemple données :
                WRIST_ANGLE:42, TRUNK:28, FORCE:61.
              </p>
              <button onClick={connectSerial} style={S.primary}>Connecter Serial</button>
            </div>
          )}

          {active === "bluetooth" && (
            <div style={S.card}>
              <p style={S.text}>
                Pour capteurs BLE : wearable, fréquence cardiaque, IMU, température.
              </p>
              <button onClick={connectBluetooth} style={S.primary}>Connecter Bluetooth</button>
            </div>
          )}

          {active === "usb" && (
            <div style={S.card}>
              <p style={S.text}>
                WebUSB ne sert pas pour lire une clé USB classique. Il sert aux périphériques
                compatibles WebUSB.
              </p>
              <button onClick={connectUsb} style={S.primary}>Connecter WebUSB</button>
            </div>
          )}

          {active === "wifi" && (
            <div style={S.card}>
              <label style={S.label}>URL caméra Wi-Fi / ESP32-CAM</label>
              <input
                value={wifiUrl}
                onChange={(e) => setWifiUrl(e.target.value)}
                placeholder="http://192.168.1.50:8080/video"
                style={S.input}
              />

              <div style={S.actions}>
                <button onClick={connectWifi} style={S.primary}>Connecter URL</button>
              </div>

              {wifiUrl && (
                <img src={wifiUrl} alt="Flux Wi-Fi/IP" style={S.media} />
              )}
            </div>
          )}
        </section>

        <aside style={S.logs}>
          <h3 style={S.h3}>Journal</h3>
          {logs.length === 0 && <p style={S.text}>Aucune action.</p>}
          {logs.map((item) => (
            <div key={item.id} style={S.logItem}>
              <span>{item.time}</span>
              <strong style={{
                color: item.type === "error" ? "#fecaca" : item.type === "success" ? "#bbf7d0" : "#dbeafe"
              }}>
                {item.message}
              </strong>
            </div>
          ))}
        </aside>
      </section>
    </main>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    padding: 24,
    background: "linear-gradient(135deg,#020617,#0f172a,#111827)",
    color: "#f8fafc",
    fontFamily: "Inter, system-ui, Segoe UI, sans-serif",
  },
  hero: {
    padding: 24,
    borderRadius: 28,
    background: "rgba(15,23,42,.78)",
    border: "1px solid rgba(148,163,184,.22)",
    marginBottom: 18,
    boxShadow: "0 24px 80px rgba(0,0,0,.32)",
  },
  kicker: {
    margin: 0,
    color: "#67e8f9",
    fontSize: 12,
    fontWeight: 900,
    letterSpacing: ".14em",
  },
  title: {
    margin: "8px 0",
    fontSize: "clamp(32px,4vw,56px)",
    lineHeight: 1,
    fontWeight: 950,
  },
  sub: {
    margin: 0,
    maxWidth: 900,
    color: "rgba(226,232,240,.72)",
    lineHeight: 1.7,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "280px minmax(0,1fr) 320px",
    gap: 18,
    alignItems: "start",
  },
  side: {
    display: "grid",
    gap: 10,
  },
  tab: {
    display: "grid",
    gap: 5,
    textAlign: "left",
    padding: 14,
    borderRadius: 18,
    border: "1px solid rgba(148,163,184,.16)",
    background: "rgba(15,23,42,.58)",
    color: "#e2e8f0",
    cursor: "pointer",
  },
  tabActive: {
    border: "1px solid rgba(125,211,252,.55)",
    background: "linear-gradient(135deg,rgba(14,165,233,.28),rgba(99,102,241,.16))",
  },
  panel: {
    padding: 20,
    borderRadius: 28,
    background: "rgba(15,23,42,.74)",
    border: "1px solid rgba(148,163,184,.2)",
    minHeight: 620,
  },
  panelTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 18,
  },
  h2: {
    margin: 0,
    fontSize: 28,
    fontWeight: 950,
  },
  h3: {
    margin: "0 0 12px",
    fontSize: 18,
    fontWeight: 950,
  },
  text: {
    color: "rgba(226,232,240,.72)",
    lineHeight: 1.7,
  },
  badge: {
    height: "fit-content",
    padding: "8px 10px",
    borderRadius: 999,
    background: "rgba(56,189,248,.13)",
    border: "1px solid rgba(125,211,252,.25)",
    color: "#a5f3fc",
    fontWeight: 900,
    fontSize: 12,
  },
  two: {
    display: "grid",
    gridTemplateColumns: "300px minmax(0,1fr)",
    gap: 16,
  },
  card: {
    padding: 18,
    borderRadius: 24,
    background: "rgba(2,6,23,.42)",
    border: "1px solid rgba(148,163,184,.16)",
  },
  label: {
    display: "block",
    marginBottom: 8,
    color: "#cbd5e1",
    fontWeight: 900,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(15,23,42,.92)",
    color: "white",
    outline: "none",
  },
  actions: {
    display: "flex",
    gap: 10,
    marginTop: 14,
    flexWrap: "wrap",
  },
  primary: {
    padding: "12px 16px",
    border: 0,
    borderRadius: 14,
    background: "linear-gradient(135deg,#06b6d4,#2563eb)",
    color: "white",
    fontWeight: 950,
    cursor: "pointer",
  },
  secondary: {
    padding: "12px 16px",
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,.28)",
    background: "rgba(15,23,42,.72)",
    color: "#e2e8f0",
    fontWeight: 900,
    cursor: "pointer",
  },
  preview: {
    position: "relative",
    overflow: "hidden",
    minHeight: 420,
    borderRadius: 24,
    background: "#000",
    border: "1px solid rgba(148,163,184,.18)",
  },
  video: {
    width: "100%",
    height: "100%",
    minHeight: 420,
    objectFit: "cover",
  },
  overlay: {
    position: "absolute",
    top: 14,
    left: 14,
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(239,68,68,.18)",
    border: "1px solid rgba(248,113,113,.42)",
    color: "#fecaca",
    fontWeight: 950,
    fontSize: 12,
    letterSpacing: ".1em",
  },
  fileBox: {
    marginTop: 16,
    display: "grid",
    gap: 8,
    padding: 14,
    borderRadius: 18,
    background: "rgba(15,23,42,.72)",
    border: "1px solid rgba(148,163,184,.18)",
  },
  media: {
    width: "100%",
    maxHeight: 420,
    objectFit: "contain",
    borderRadius: 18,
    marginTop: 14,
    background: "#020617",
  },
  logs: {
    padding: 18,
    borderRadius: 28,
    background: "rgba(15,23,42,.68)",
    border: "1px solid rgba(148,163,184,.18)",
  },
  logItem: {
    display: "grid",
    gap: 4,
    padding: 10,
    borderRadius: 14,
    background: "rgba(2,6,23,.38)",
    border: "1px solid rgba(148,163,184,.12)",
    marginBottom: 8,
    fontSize: 13,
  },
};






