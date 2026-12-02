from pathlib import Path
import re
from datetime import datetime

root = Path(".")
candidates = []
for p in list(root.rglob("*.jsx")) + list(root.rglob("*.js")) + list(root.rglob("*.tsx")) + list(root.rglob("*.ts")):
    if "node_modules" in str(p) or ".next" in str(p):
        continue
    try:
        txt = p.read_text(encoding="utf-8")
    except Exception:
        continue
    if "function loadVideoDevices" in txt and "function startSelectedCamera" in txt and "function connectIpCamera" in txt:
        candidates.append(p)

if not candidates:
    raise SystemExit("ERREUR: fichier VideoTMSUploadAnalyzer introuvable.")

file = candidates[0]
text = file.read_text(encoding="utf-8")

backup = file.with_suffix(file.suffix + ".backup_camera_fix_" + datetime.now().strftime("%Y%m%d_%H%M%S"))
backup.write_text(text, encoding="utf-8")

helper = r'''
  function explainCameraError(error) {
    const name = error?.name || "";
    const msg = error?.message || "";

    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      return "Permission caméra refusée. Autorise la caméra dans Chrome et dans Paramètres Windows > Confidentialité > Caméra.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "Aucune caméra trouvée. Branche la webcam ou lance Iriun/DroidCam avant de rafraîchir.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "Caméra occupée par une autre application. Ferme Camera Windows, OBS, Zoom, Iriun/DroidCam Client puis réessaie.";
    }
    if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
      return "Les contraintes vidéo sont trop strictes. Nouvelle tentative en mode compatibilité.";
    }
    if (name === "SecurityError") {
      return "Accès caméra bloqué: utilise http://localhost:3000 ou HTTPS, pas une adresse non sécurisée.";
    }
    return `Erreur caméra: ${name || "inconnue"} ${msg ? "· " + msg : ""}`;
  }

  async function getCameraDevicesWithPermission() {
    if (!navigator.mediaDevices?.getUserMedia || !navigator.mediaDevices?.enumerateDevices) {
      throw new Error("navigator.mediaDevices non disponible. Utilise Chrome/Edge sur localhost ou HTTPS.");
    }

    let tempStream = null;
    try {
      tempStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 24 },
        },
        audio: false,
      });
    } finally {
      if (tempStream) tempStream.getTracks().forEach((track) => track.stop());
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === "videoinput");
  }

  async function attachStreamToVideo(stream) {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    video.removeAttribute("src");
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;

    await new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => {
        if (!done) reject(new Error("Timeout vidéo: la caméra ne fournit pas d'image."));
      }, 5000);

      video.onloadedmetadata = async () => {
        try {
          await video.play();
          done = true;
          clearTimeout(timer);
          resolve();
        } catch (e) {
          clearTimeout(timer);
          reject(e);
        }
      };
    });
  }

  async function getStreamWithFallback(deviceId) {
    const tries = [];

    if (deviceId) {
      tries.push({
        video: {
          deviceId: { exact: deviceId },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 30 },
        },
        audio: false,
      });
    }

    if (deviceId) {
      tries.push({
        video: {
          deviceId: { exact: deviceId },
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 24, max: 24 },
        },
        audio: false,
      });
    }

    tries.push({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 24 },
      },
      audio: false,
    });

    tries.push({ video: true, audio: false });

    let lastError = null;
    for (const constraints of tries) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e) {
        lastError = e;
      }
    }

    throw lastError || new Error("Impossible d'ouvrir la caméra.");
  }

  function looksLikeRtsp(url) {
    return /^rtsp:\/\//i.test(url);
  }

  function looksLikeHls(url) {
    return /\.m3u8($|\?)/i.test(url);
  }

  function looksLikeMjpeg(url) {
    return /\/video($|\?)|mjpeg|mjpg/i.test(url);
  }

  async function attachIpVideoUrl(url) {
    const video = videoRef.current;
    if (!video) return;

    if (looksLikeRtsp(url)) {
      throw new Error("RTSP non lisible directement par Chrome. Convertis avec FFmpeg vers HLS/WebRTC.");
    }

    if (looksLikeMjpeg(url)) {
      throw new Error("Flux MJPEG détecté. <video> ne peut pas l'analyser correctement. Utilise DroidCam comme caméra virtuelle Windows, ou convertis MJPEG vers HLS/WebRTC côté backend.");
    }

    video.pause();
    video.srcObject = null;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;

    if (looksLikeHls(url)) {
      const canNative = video.canPlayType("application/vnd.apple.mpegurl");
      if (canNative) {
        video.src = url;
      } else {
        try {
          const mod = await import("hls.js");
          const Hls = mod.default || mod;
          if (Hls.isSupported()) {
            const hls = new Hls({
              lowLatencyMode: true,
              enableWorker: true,
            });
            hls.loadSource(url);
            hls.attachMedia(video);
          } else {
            video.src = url;
          }
        } catch {
          throw new Error("Flux HLS .m3u8 détecté mais hls.js n'est pas installé. Lance: npm install hls.js");
        }
      }
    } else {
      video.src = url;
    }

    await new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => {
        if (!done) reject(new Error("Timeout flux IP. Vérifie URL, CORS, format vidéo et réseau."));
      }, 8000);

      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error("Le navigateur ne peut pas lire ce flux IP. Essaie HLS .m3u8, WebRTC ou backend FFmpeg."));
      };

      video.onloadedmetadata = async () => {
        try {
          await video.play();
          done = true;
          clearTimeout(timer);
          resolve();
        } catch (e) {
          clearTimeout(timer);
          reject(e);
        }
      };
    });
  }
'''

if "function explainCameraError" not in text:
    marker = "  async function loadVideoDevices()"
    text = text.replace(marker, helper + "\n\n" + marker)

def replace_function(src, name, new_body):
    pattern = f"  async function {name}"
    start = src.find(pattern)
    if start == -1:
        raise RuntimeError(f"Function {name} introuvable")
    brace = src.find("{", start)
    depth = 0
    i = brace
    in_str = None
    esc = False
    while i < len(src):
        ch = src[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == in_str:
                in_str = None
        else:
            if ch in ['"', "'", "`"]:
                in_str = ch
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    return src[:start] + new_body + src[i+1:]
        i += 1
    raise RuntimeError(f"Fin de fonction {name} introuvable")

new_load = r'''  async function loadVideoDevices() {
    try {
      setConnectionStatus("Demande permission caméra + détection des périphériques...");
      const cameras = await getCameraDevicesWithPermission();

      setVideoDevices(cameras);
      if (cameras.length && !selectedDeviceId) {
        setSelectedDeviceId(cameras[0].deviceId);
      }

      const labels = cameras.map((c, i) => c.label || `Caméra ${i + 1}`).join(" · ");
      setConnectionStatus(
        cameras.length
          ? `${cameras.length} caméra(s) détectée(s): ${labels}`
          : "Aucune caméra détectée. Lance Iriun/DroidCam ou branche une webcam."
      );
    } catch (error) {
      console.error(error);
      setVideoDevices([]);
      setConnectionStatus(explainCameraError(error));
    }
  }'''

new_start = r'''  async function startSelectedCamera(deviceId = selectedDeviceId) {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      setConnectionStatus("Ouverture caméra en mode compatibilité...");
      const stream = await getStreamWithFallback(deviceId);

      setCameraStream(stream);
      setFile(null);
      setVideoUrl("");
      setSourceMode("camera");

      await attachStreamToVideo(stream);

      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings?.() || {};
      setConnectionStatus(
        `Caméra active: ${track?.label || "source vidéo"} · ${settings.width || "?"}x${settings.height || "?"} · ${settings.frameRate || "?"} fps`
      );
    } catch (error) {
      console.error(error);
      setCameraStream(null);
      setConnectionStatus(explainCameraError(error));
    }
  }'''

new_virtual = r'''  async function startVirtualCamera() {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      setConnectionStatus("Recherche Iriun / DroidCam / OBS Virtual Camera...");
      const cameras = await getCameraDevicesWithPermission();
      setVideoDevices(cameras);

      const target = cameras.find((device) => {
        const label = (device.label || "").toLowerCase();
        return (
          label.includes("iriun") ||
          label.includes("droidcam") ||
          label.includes("droid") ||
          label.includes("obs") ||
          label.includes("virtual") ||
          label.includes("vcam") ||
          label.includes("webcam")
        );
      });

      if (!target) {
        const labels = cameras.map((c, i) => c.label || `Caméra ${i + 1}`).join(" · ");
        setConnectionStatus(
          `Aucune caméra virtuelle trouvée. Caméras visibles: ${labels || "aucune"}. Lance Iriun/DroidCam sur PC + téléphone puis clique Rafraîchir.`
        );
        return;
      }

      setSelectedDeviceId(target.deviceId);
      setSourceMode("camera");
      setConnectionStatus(`Caméra virtuelle détectée: ${target.label}`);
      await startSelectedCamera(target.deviceId);
    } catch (error) {
      console.error(error);
      setConnectionStatus(explainCameraError(error));
    }
  }'''

new_ip = r'''  async function connectIpCamera() {
    try {
      stopLoop();
      stopCameraStream();
      resetStats();
      clearVideoObject();

      const url = ipCameraUrl.trim();
      if (!url) {
        setConnectionStatus("Ajoute une URL IP lisible: MP4/WebM/HLS .m3u8. RTSP et MJPEG nécessitent conversion.");
        return;
      }

      setSourceMode("ip");
      setVideoUrl(url);
      setFile(null);
      setConnectionStatus("Test du flux IP dans le navigateur...");

      await attachIpVideoUrl(url);

      setConnectionStatus("Flux IP actif. Tu peux lancer l’analyse si l’image est visible.");
    } catch (error) {
      console.error(error);
      setConnectionStatus(error?.message || "Impossible de charger la caméra IP.");
    }
  }'''

text = replace_function(text, "loadVideoDevices", new_load)
text = replace_function(text, "startSelectedCamera", new_start)
text = replace_function(text, "startVirtualCamera", new_virtual)
text = replace_function(text, "connectIpCamera", new_ip)

file.write_text(text, encoding="utf-8")
print(f"OK: caméra locale / virtuelle / IP patchée dans: {file}")
print(f"Backup: {backup}")
