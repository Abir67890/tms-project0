import sys
sys.path.append(r'D:\ErgoAI_TMS\cockpit\app\ai-vision-tms')
from hand_analysis_engine import FineHandErgoEngine

# Simulation de 21 points de repère (x, y) pour MediaPipe
mock_landmarks = [(0,0) for _ in range(21)]
mock_landmarks[4] = (100, 100) # Pouce
mock_landmarks[8] = (120, 120) # Index

engine = FineHandErgoEngine()
test_sample = engine.analyze_ergonomics(mock_landmarks, (500, 500))
print(f'Test Sample réussi : {test_sample}')
