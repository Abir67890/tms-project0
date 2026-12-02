from pathlib import Path
import re

path = Path("src/modules/ar-ergonomics/WebARPostureCoach.jsx")
text = path.read_text(encoding="utf-8")

# ------------------------------------------------------------
# 1) Add CameraSourcePanel component
# ------------------------------------------------------------

panel = r'''
function CameraSourcePanel({
  availableCameras,
  selectedCameraId,
  setSelectedCameraId,
  cameraMode,
  setCameraMode,
  manualStreamUrl,
  setManualStreamUrl,
  refreshCameras,
  cameraReady,
}) {
  const panelStyle = {
    position: "absolute",
    top: 18,
    left: 18,
    zIndex: 16,
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 12px",
    borderRadius: 18,
    background: "rgba(0,0,0,0.58)",
    border: "1px solid rgba(85,215,255,0.32)",
    backdropFilter: "blur(14px)",
    color: "#EAFBFF",
    maxWidth: "calc(100% - 36px)",
    flexWrap: "wrap",
  };

  const inputStyle = {
    height: 34,
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(255,255,255,0.08)",
    color: "#EAFBFF",
    padding: "0 10px",
    fontWeight: 700,
    outline: "none",
  };

  const buttonStyle = {
    height: 34,
    borderRadius: 12,
    border: "1px solid rgba(215,255,54,0.35)",
    background: "rgba(215,255,54,0.12)",
    color: "#d7ff36",
    padding: "0 10px",
    fontWeight: 900,
    cursor: "pointer",
  };

  return (
    <div style={panelStyle}>
      <strong style={{ color: "#55d7ff", fontSize: 12, whiteSpace: "nowrap" }}>
        Source caméra
      </strong>

      <select
        value={cameraMode}
        onChange={(e) => setCameraMode(e.target.value)}
        style={inputStyle}
        title="Type de source vidéo"
      >
        <option value="device">Webcam système</option>
        <option value="manual-url">URL vidéo/IP</option>
      </select>

      {cameraMode === "device" ? (
        <select
          value={selectedCameraId || ""}
          onChange={(e) => setSelectedCameraId(e.target.value)}
          style={{ ...inputStyle, minWidth: 220 }}
          title="Caméra détectée par Windows/Chrome"
        >
          <option value="">Auto / caméra par défaut</option>
          {availableCameras.map((cam, index) => (
            <option key={cam.deviceId || index} value={cam.deviceId}>
              {cam.label || `Camera ${index + 1}`}
            </option>
          ))}
        </select>
      ) : (
        <input
          value={manualStreamUrl}
          onChange={(e) => setManualStreamUrl(e.target.value)}
          placeholder="http://IP:PORT/video"
          style={{ ...inputStyle, minWidth: 240 }}
          title="URL IP compatible navigateur"
        />
      )}

      <button type="button" onClick={refreshCameras} style={buttonStyle}>
        Refresh
      </button>

      <span
        style={{
          padding: "7px 10px",
          borderRadius: 999,
          background: cameraReady ? "rgba(54,245,162,0.14)" : "rgba(255,176,32,0.14)",
          border: cameraReady
            ? "1px solid rgba(54,245,162,0.45)"
            : "1px solid rgba(255,176,32,0.45)",
          color: cameraReady ? "#36f5a2" : "#ffb020",
          fontSize: 12,
          fontWeight: 900,
        }}
      >
        {cameraReady ? "active" : "attente"}
      </span>
    </div>
  );
}

'''

if "function CameraSourcePanel" not in text:
    text = text.replace("function MetricCard", panel + "\nfunction MetricCard")

# ------------------------------------------------------------
# 2) Add camera states inside WebARPostureCoach
# ------------------------------------------------------------

if "availableCameras" not in text:
    text = text.replace(
        'const [cameraError, setCameraError] = useState("");',
        '''const [cameraError, setCameraError] = useState("");
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [cameraMode, setCameraMode] = useState("device");
  const [manualStreamUrl, setManualStreamUrl] = useState("");'''
    )

# ------------------------------------------------------------
# 3) Add refreshCameras function before camera useEffect
# ------------------------------------------------------------

refresh_fn = r'''
  async function refreshCameras() {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        setCameraError("enumerateDevices non supporté par ce navigateur.");
        return;
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices
        .filter((device) => device.kind === "videoinput")
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${index + 1}`,
          groupId: device.groupId,
        }));

      setAvailableCameras(cams);
    } catch (error) {
      console.warn("Camera list unavailable:", error);
      setCameraError("Impossible de lister les caméras.");
    }
  }

'''

if "async function refreshCameras()" not in text:
    marker = "  useEffect(() => {\n    let stream;"
    text = text.replace(marker, refresh_fn + marker)

# ------------------------------------------------------------
# 4) Replace camera useEffect with multi-source camera useEffect
# ------------------------------------------------------------

new_camera_effect = r'''
  useEffect(() => {
    let stream = null;
    let cancelled = false;

    async function startCamera() {
      try {
        setCameraReady(false);
        setCameraError("");

        const video = videoRef.current;
        if (!video) return;

        // Stop previous stream
        if (video.srcObject) {
          try {
            video.srcObject.getTracks().forEach((track) => track.stop());
          } catch {}
          video.srcObject = null;
        }

        video.removeAttribute("src");
        video.load();

        // Mode URL/IP: works only if the URL is playable by <video>.
        // For DroidCam, prefer the Windows virtual camera driver because MJPEG/IP may not be accepted by video tag.
        if (cameraMode === "manual-url" && manualStreamUrl.trim()) {
          video.crossOrigin = "anonymous";
          video.src = manualStreamUrl.trim();

          video.onloadedmetadata = async () => {
            if (cancelled) return;
            try {
              await video.play();
              setCameraReady(true);
            } catch (error) {
              console.warn("Manual stream play failed:", error);
              setCameraError("Flux IP non lisible par le navigateur. Utilise DroidCam comme webcam système.");
            }
          };

          return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError("getUserMedia non supporté par ce navigateur.");
          return;
        }

        const videoConstraints = selectedCameraId
          ? {
              deviceId: { exact: selectedCameraId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            }
          : {
              facingMode: "user",
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30 },
            };

        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        video.srcObject = stream;

        video.onloadedmetadata = async () => {
          if (cancelled) return;

          try {
            await video.play();
            setCameraReady(true);
            refreshCameras();
          } catch (error) {
            console.warn("Camera play failed:", error);
            setCameraError("La caméra est détectée mais la lecture vidéo a échoué.");
          }
        };
      } catch (error) {
        console.warn("Camera start failed:", error);
        setCameraReady(false);

        const msg = String(error?.message || error);

        if (msg.includes("Requested device not found") || msg.includes("not found")) {
          setCameraError("Caméra introuvable. Clique Refresh ou choisis une autre source.");
        } else if (msg.includes("Permission") || msg.includes("denied")) {
          setCameraError("Permission caméra refusée. Autorise la caméra dans Chrome.");
        } else if (msg.includes("Could not start video source")) {
          setCameraError("La caméra est utilisée par une autre application. Ferme DroidCam/Iriun/Zoom puis réessaie.");
        } else {
          setCameraError("Impossible de démarrer la caméra sélectionnée.");
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;

      try {
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
        }

        const video = videoRef.current;
        if (video) {
          if (video.srcObject) {
            video.srcObject.getTracks().forEach((track) => track.stop());
          }
          video.srcObject = null;
          video.removeAttribute("src");
          video.load();
        }
      } catch {}
    };
  }, [selectedCameraId, cameraMode, manualStreamUrl]);

'''

# Replace first camera useEffect by matching from "let stream;" to dependency []
pattern = re.compile(
    r'  useEffect\(\(\) => \{\s*let stream;[\s\S]*?return \(\) => \{\s*if \(stream\) stream\.getTracks\(\)\.forEach\(\(track\) => track\.stop\(\)\);\s*\};\s*\}, \[\]\);',
    re.MULTILINE
)

if pattern.search(text):
    text = pattern.sub(new_camera_effect, text, count=1)
else:
    # If old block changed, insert before MediaPipe pose tracking effect
    if "[selectedCameraId, cameraMode, manualStreamUrl]" not in text:
        text = text.replace("  useEffect(() => {\n    let poseLandmarker", new_camera_effect + "\n  useEffect(() => {\n    let poseLandmarker")

# ------------------------------------------------------------
# 5) Add initial camera enumeration effect
# ------------------------------------------------------------

if "refreshCameras();" not in text.split("async function refreshCameras()", 1)[-1][:500]:
    pass

initial_effect = r'''
  useEffect(() => {
    refreshCameras();
  }, []);

'''

if "refreshCameras();\n  }, []);" not in text:
    text = text.replace("  const risk = useMemo(() => computePostureRisk(metrics), [metrics]);", "  const risk = useMemo(() => computePostureRisk(metrics), [metrics]);\n" + initial_effect)

# ------------------------------------------------------------
# 6) Insert CameraSourcePanel in camera section after <video ... />
# ------------------------------------------------------------

panel_call = r'''
              <CameraSourcePanel
                availableCameras={availableCameras}
                selectedCameraId={selectedCameraId}
                setSelectedCameraId={setSelectedCameraId}
                cameraMode={cameraMode}
                setCameraMode={setCameraMode}
                manualStreamUrl={manualStreamUrl}
                setManualStreamUrl={setManualStreamUrl}
                refreshCameras={refreshCameras}
                cameraReady={cameraReady}
              />

'''

if "<CameraSourcePanel" not in text:
    # Insert before Sophia3DScene
    text = text.replace("              <Sophia3DScene", panel_call + "              <Sophia3DScene", 1)

path.write_text(text, encoding="utf-8")
print("OK: camera source selector added")
