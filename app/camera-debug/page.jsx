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
import React, { useRef, useState } from "react";

const C = {
  bg: "#05070B",
  card: "rgba(13,22,38,.94)",
  line: "rgba(176,205,255,.18)",
  text: "#EEF5FF",
  muted: "#92A4C5",
  cyan: "#45E7FF",
  green: "#7CFFB2",
  yellow: "#F5D061",
  red: "#FF5C7A",
  orange: "#FF9A62",
};

function Button({ children, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: `1px solid ${danger ? "rgba(255,92,122,.5)" : C.line}`,
        background: danger
          ? "linear-gradient(135deg, rgba(255,92,122,.25), rgba(255,154,98,.12))"
          : "linear-gradient(135deg, rgba(69,231,255,.22), rgba(168,139,255,.18))",
        color: C.text,
        borderRadius: 14,
        padding: "12px 14px",
        fontWeight: 900,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

export default function CameraDebugPage() {
  const videoRef = useRef(null);
  const imgRef = useRef(null);

  const [devices, setDevices] = useState([]);
  const [selected, setSelected] = useState("");
  const [ipUrl, setIpUrl] = useState("");
  const [status, setStatus] = useState("Page test prête. Clique d'abord sur Détecter caméras.");
  const [mode, setMode] = useState("none");

  function explainError(error) {
    const name = error?.name || "";
    const msg = error?.message || "";

    if (name === "NotAllowedError") {
      return "Permission refusée. Autorise la caméra dans Chrome + Paramètres Windows > Confidentialité > Caméra.";
    }
    if (name === "NotFoundError") {
      return "Aucune caméra détectée. Branche une webcam ou lance Iriun/DroidCam avant Chrome.";
    }
    if (name === "NotReadableError") {
      return "Caméra occupée. Ferme Camera Windows, Zoom, Teams, OBS, Iriun/DroidCam Client puis réessaie.";
    }
    if (name === "OverconstrainedError") {
      return "Contrainte caméra trop stricte. Essaie une autre caméra ou le mode fallback.";
    }
    if (name === "SecurityError") {
      return "Sécurité navigateur: utilise http://localhost:3000, pas une adresse IP.";
    }

    return `Erreur: ${name || "inconnue"} ${msg ? "· " + msg : ""}`;
  }

  function stopCurrent() {
    const video = videoRef.current;
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }
    if (video) {
      video.pause();
      video.removeAttribute("src");
      // video.load(); // disabled: prevents play() interrupted by new load request
    }
    if (imgRef.current) {
      imgRef.current.removeAttribute("src");
    }
  }

  async function detectCameras() {
    try {
      setStatus("Demande permission caméra...");
      stopCurrent();

      const temp = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      temp.getTracks().forEach((t) => t.stop());

      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((d) => d.kind === "videoinput");

      setDevices(cams);
      if (cams[0] && !selected) setSelected(cams[0].deviceId);

      setStatus(
        cams.length
          ? `${cams.length} caméra(s) détectée(s): ${cams.map((c, i) => c.label || `Caméra ${i + 1}`).join(" | ")}`
          : "Aucune caméra trouvée."
      );
    } catch (e) {
      console.error(e);
      setStatus(explainError(e));
    }
  }

  async function openCamera(deviceId = selected) {
    try {
      stopCurrent();
      setMode("camera");
      setStatus("Ouverture caméra locale / virtuelle...");

      const constraintsList = [
        deviceId
          ? {
              video: {
                deviceId: { exact: deviceId },
                width: { ideal: 1280 },
                height: { ideal: 720 },
                frameRate: { ideal: 30, max: 30 },
              },
              audio: false,
            }
          : null,
        deviceId
          ? {
              video: {
                deviceId: { exact: deviceId },
                width: { ideal: 640 },
                height: { ideal: 480 },
                frameRate: { ideal: 24, max: 24 },
              },
              audio: false,
            }
          : null,
        { video: true, audio: false },
      ].filter(Boolean);

      let stream = null;
      let lastError = null;

      for (const constraints of constraintsList) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          break;
        } catch (e) {
          lastError = e;
        }
      }

      if (!stream) throw lastError || new Error("Impossible d'ouvrir la caméra.");

      const video = videoRef.current;
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;

      await safeVideoPlay(video);

      const track = stream.getVideoTracks()[0];
      const settings = track.getSettings ? track.getSettings() : {};

      setStatus(
        `Caméra active: ${track.label || "source vidéo"} · ${settings.width || "?"}x${settings.height || "?"} · ${settings.frameRate || "?"} fps`
      );
    } catch (e) {
      console.error(e);
      setStatus(explainError(e));
    }
  }

  async function openVirtualCamera() {
    try {
      setStatus("Recherche Iriun / DroidCam / OBS Virtual Camera...");
      await detectCameras();

      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((d) => d.kind === "videoinput");

      const target = cams.find((d) => {
        const label = (d.label || "").toLowerCase();
        return (
          label.includes("iriun") ||
          label.includes("droidcam") ||
          label.includes("droid") ||
          label.includes("obs") ||
          label.includes("virtual") ||
          label.includes("vcam")
        );
      });

      if (!target) {
        setStatus(
          `Iriun/DroidCam non trouvé. Caméras visibles: ${cams.map((c, i) => c.label || `Caméra ${i + 1}`).join(" | ") || "aucune"}`
        );
        return;
      }

      setSelected(target.deviceId);
      await openCamera(target.deviceId);
    } catch (e) {
      console.error(e);
      setStatus(explainError(e));
    }
  }

  async function openIpAsVideo() {
    try {
      stopCurrent();
      setMode("ip-video");

      const url = ipUrl.trim();
      if (!url) {
        setStatus("Ajoute une URL IP.");
        return;
      }

      if (/^rtsp:\/\//i.test(url)) {
        setStatus("RTSP ne marche pas directement dans Chrome. Il faut convertir RTSP vers HLS/WebRTC avec FFmpeg/backend.");
        return;
      }

      if (/\/video($|\?)|mjpeg|mjpg/i.test(url)) {
        setStatus("Flux MJPEG détecté. <video> ne lit pas correctement MJPEG. Essaie le bouton MJPEG image ou utilise DroidCam comme caméra virtuelle.");
        return;
      }

      const video = videoRef.current;
      video.srcObject = null;
      video.src = url;
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;

      await safeVideoPlay(video);
      setStatus("Flux IP chargé dans <video>. Si l'image apparaît, MediaPipe pourra l'utiliser.");
    } catch (e) {
      console.error(e);
      setStatus("Flux IP non lisible par <video>. Utilise HLS .m3u8/WebRTC ou conversion FFmpeg.");
    }
  }

  function openIpAsMjpegImage() {
    stopCurrent();
    const url = ipUrl.trim();
    if (!url) {
      setStatus("Ajoute une URL MJPEG, par exemple http://IP:4747/video ou http://IP:8080/video.");
      return;
    }

    setMode("mjpeg");
    imgRef.current.src = url;
    setStatus("Flux MJPEG affiché comme image. Attention: MediaPipe analyse mieux une vraie caméra virtuelle ou un flux vidéo HLS/WebRTC.");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(69,231,255,.20), transparent 32%), radial-gradient(circle at bottom right, rgba(168,139,255,.16), transparent 36%), #05070B",
        color: C.text,
        fontFamily: "Inter, system-ui, Segoe UI, sans-serif",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gap: 18 }}>
        <header
          style={{
            border: `1px solid ${C.line}`,
            background: C.card,
            borderRadius: 28,
            padding: 24,
            boxShadow: "0 30px 90px rgba(0,0,0,.38)",
          }}
        >
          <div style={{ color: C.cyan, fontWeight: 950, letterSpacing: 1.2, fontSize: 12 }}>
            ERGOAI_TMS · CAMERA DEBUG
          </div>
          <h1 style={{ margin: "8px 0", fontSize: 42, letterSpacing: -1.5 }}>
            Test caméra locale · Iriun · DroidCam · IP
          </h1>
          <p style={{ color: C.muted, lineHeight: 1.6, margin: 0 }}>
            Cette page sert à vérifier si le problème vient de Windows/Chrome/caméra ou de ton composant TMS.
          </p>
        </header>

        <section
          style={{
            border: `1px solid ${C.line}`,
            background: C.card,
            borderRadius: 24,
            padding: 18,
            display: "grid",
            gap: 14,
          }}
        >
          <div
            style={{
              padding: 14,
              borderRadius: 16,
              border: `1px solid ${C.line}`,
              background: "rgba(255,255,255,.04)",
              color:
                status.toLowerCase().includes("erreur") ||
                status.toLowerCase().includes("refus") ||
                status.toLowerCase().includes("non ")
                  ? C.orange
                  : C.green,
              fontWeight: 800,
              lineHeight: 1.5,
            }}
          >
            {status}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button onClick={detectCameras}>1 · Détecter caméras</Button>
            <Button onClick={() => openCamera()}>2 · Ouvrir caméra choisie</Button>
            <Button onClick={openVirtualCamera}>Iriun / DroidCam auto</Button>
            <Button onClick={stopCurrent} danger>Stop caméra</Button>
          </div>

          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            style={{
              border: `1px solid ${C.line}`,
              borderRadius: 14,
              padding: "12px 14px",
              background: "#080D17",
              color: C.text,
              outline: "none",
            }}
          >
            {devices.length ? (
              devices.map((d, i) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Caméra ${i + 1}`}
                </option>
              ))
            ) : (
              <option value="">Aucune caméra détectée</option>
            )}
          </select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 10 }}>
            <input
              value={ipUrl}
              onChange={(e) => setIpUrl(e.target.value)}
              placeholder="Caméra IP: http://IP:PORT/stream.m3u8 ou http://IP:4747/video"
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 14,
                padding: "12px 14px",
                background: "#080D17",
                color: C.text,
                outline: "none",
                minWidth: 0,
              }}
            />
            <Button onClick={openIpAsVideo}>IP vidéo</Button>
            <Button onClick={openIpAsMjpegImage}>IP MJPEG image</Button>
          </div>

          <div
            style={{
              border: `1px solid ${C.line}`,
              borderRadius: 22,
              overflow: "hidden",
              background: "#000",
              minHeight: 480,
              display: "grid",
              placeItems: "center",
            }}
          >
            <video
              ref={videoRef}
              controls
              playsInline
              muted
              style={{
                width: "100%",
                maxHeight: 620,
                objectFit: "contain",
                display: mode === "mjpeg" ? "none" : "block",
              }}
            />
            <img
              ref={imgRef}
              alt="MJPEG camera"
              style={{
                width: "100%",
                maxHeight: 620,
                objectFit: "contain",
                display: mode === "mjpeg" ? "block" : "none",
              }}
            />
          </div>

          <div
            style={{
              border: `1px solid ${C.line}`,
              borderRadius: 18,
              padding: 14,
              background: "rgba(69,231,255,.05)",
              color: C.muted,
              lineHeight: 1.65,
            }}
          >
            <strong style={{ color: C.text }}>Important :</strong> pour Iriun/DroidCam, le plus stable est de les utiliser comme
            caméra virtuelle Windows, pas comme URL IP. Les URL de type <code>http://IP:4747/video</code> ou
            <code> http://IP:8080/video</code> sont souvent MJPEG. Elles peuvent s'afficher comme image, mais MediaPipe préfère une vraie source vidéo.
          </div>
        </section>
      </div>
    </main>
  );
}

