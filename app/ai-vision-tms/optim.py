import cv2

SKIP_FRAMES = 2  # process 1 frame out of every (SKIP_FRAMES + 1)


class FrameProcessor:
    """Encapsulates skip-frame logic — no globals, thread-safe per instance."""

    def __init__(self, skip: int = SKIP_FRAMES):
        self.skip = skip
        self._every = skip + 1          # process interval
        # ✅ Start at (skip) so the very first call passes the check
        self._count = skip

    def process_frame(self, frame):
        self._count = (self._count + 1) % self._every  # ✅ wraps, never grows

        if self._count != 0:
            return None  # skip frame

        # --- heavy detection logic here ---
        return "detected"

    def reset(self):
        """Call between video files or on reconnect."""
        self._count = self.skip


# ── Usage ──────────────────────────────────────────────────────────────────────

processor = FrameProcessor(skip=2)
cap = cv2.VideoCapture("video.mp4")

while True:
    ok, frame = cap.read()
    if not ok:
        break

    result = processor.process_frame(frame)
    if result:
        print("Processed:", result)

cap.release()