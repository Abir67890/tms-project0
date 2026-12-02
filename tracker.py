from ultralytics import YOLO

class Pipeline:
    def __init__(self):
        self.model = YOLO("yolov8n.pt")

    def analyze_image(self, frame_data):
        results = self.model.track(
            frame_data,
            persist=True,
            tracker="bytetrack.yaml"
        )
        return results


if __name__ == "__main__":
    pipeline = Pipeline()
    print("YOLO chargé avec succès")