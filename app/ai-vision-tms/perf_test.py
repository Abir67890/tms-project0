import time


def test_performance(duration_s: float = 10.0, target_fps: float = 30.0) -> None:
    """
    Simulate a frame-processing loop and measure achieved FPS.

    Args:
        duration_s:  how long to run the test (seconds)
        target_fps:  frame rate to target
    """
    print(f"Début du test de performance... ({duration_s:.0f} secondes)")

    frame_interval = 1.0 / target_fps          # 0.03333… s at 30 FPS
    frames         = 0
    dropped        = 0

    start     = time.perf_counter()            # ✅ higher resolution than time.time()
    deadline  = start + frame_interval         # absolute target for next frame

    while True:
        now = time.perf_counter()
        if now - start >= duration_s:
            break

        # ── Simulate real processing work here ──────────────────────────────
        # e.g. frame = cap.read(); result = model(frame)
        # ────────────────────────────────────────────────────────────────────

        frames += 1
        remaining = deadline - time.perf_counter()

        if remaining > 0:
            time.sleep(remaining)              # ✅ sleep only the leftover budget
        else:
            dropped += 1                       # processing took longer than one frame

        deadline += frame_interval             # ✅ anchor to absolute clock, no drift

    # ✅ Divide by actual elapsed time, not the hardcoded constant
    elapsed     = time.perf_counter() - start
    achieved    = frames / elapsed

    print(f"Durée réelle   : {elapsed:.3f} s")
    print(f"Frames traités : {frames}")
    print(f"FPS atteint    : {achieved:.2f}  (cible {target_fps})")
    print(f"Frames en retard: {dropped}")
    print("Système stable." if achieved >= target_fps * 0.95 else "⚠ Performances insuffisantes.")


if __name__ == "__main__":
    test_performance(duration_s=10, target_fps=30)