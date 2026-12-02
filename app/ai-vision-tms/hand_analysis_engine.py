import numpy as np

class FineHandErgoEngine:
    def __init__(self, ratio=0.2):
        self.ratio = ratio
        self.prev_landmarks = None

    def smooth_landmarks(self, current_landmarks, alpha=0.3):
        """Low-pass filter to reduce jitter between frames."""
        if self.prev_landmarks is None:
            self.prev_landmarks = current_landmarks
            return current_landmarks

        # ✅ Interpolate each coordinate (x, y, z) within each landmark point
        smoothed = [
            tuple((1 - alpha) * pp + alpha * pc
                  for pp, pc in zip(p_prev, p_curr))
            for p_prev, p_curr in zip(self.prev_landmarks, current_landmarks)
        ]

        self.prev_landmarks = smoothed
        return smoothed

    def analyze_ergonomics(self, hand_landmarks, tool_coords):
        if len(hand_landmarks) < 9:
            return None

        hand_landmarks = self.smooth_landmarks(hand_landmarks)
        # ... rest of distance calculation
        return {'status': 'processed', 'pinch': 'ok'}