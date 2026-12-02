import React from "react";
import Card from "../shared/Card";

export default function VideoAnalysisCard() {
  return (
    <Card
      title="Interactive Video Analysis"
      subtitle="Live pose overlay · annotated biomechanical zones · event timeline"
      right={<span className="ea-pill danger">REC</span>}
      className="ea-video-card"
    >
      <div className="ea-video-frame">
        <div className="ea-video-overlay-tag top-left">Shoulder misalignment</div>
        <div className="ea-video-overlay-tag top-right">Wrist critical angle</div>
        <div className="ea-video-overlay-tag bottom-left">Trunk flexion &gt; 60°</div>
        <div className="ea-video-overlay-tag bottom-right">Repetition cluster</div>

        <div className="ea-skeleton">
          <div className="head"></div>
          <div className="spine"></div>
          <div className="arm left"></div>
          <div className="arm right"></div>
          <div className="leg left"></div>
          <div className="leg right"></div>
        </div>
      </div>

      <div className="ea-video-meta">
        <div className="ea-video-progress">
          <div className="ea-video-progress-fill"></div>
        </div>
        <div className="ea-video-controls">
          <span>00:42</span>
          <span>07:38</span>
        </div>
      </div>

      <div className="ea-metric-grid">
        <div className="ea-mini-metric">
          <span>OCRA</span>
          <strong>3.5</strong>
        </div>
        <div className="ea-mini-metric">
          <span>REBA</span>
          <strong>7.8</strong>
        </div>
        <div className="ea-mini-metric">
          <span>RULA</span>
          <strong>6.4</strong>
        </div>
        <div className="ea-mini-metric">
          <span>Fatigue Drift</span>
          <strong>+21%</strong>
        </div>
      </div>
    </Card>
  );
}