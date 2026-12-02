import React from "react";

export default function HeroHeader() {
  return (
    <section className="ea-hero">
      <div className="ea-hero-left">
        <div className="ea-hero-badge">Live Ergonomic Command Center</div>
        <h1 className="ea-hero-title">
          Build a decision-grade TMS cockpit for real industrial work
        </h1>
        <p className="ea-hero-text">
          Unified analysis for posture, repetition, fatigue drift, psychosocial load,
          prescrit/réel deviation and prevention ROI.
        </p>

        <div className="ea-hero-tags">
          <span>RULA</span>
          <span>REBA</span>
          <span>OCRA</span>
          <span>NIOSH</span>
          <span>OWAS</span>
          <span>Psychosocial</span>
        </div>
      </div>

      <div className="ea-hero-right">
        <div className="ea-hero-stat">
          <span>Plant</span>
          <strong>SBM Tunisie</strong>
        </div>
        <div className="ea-hero-stat">
          <span>Operator</span>
          <strong>Sophie Dubois</strong>
        </div>
        <div className="ea-hero-stat">
          <span>Station</span>
          <strong>Couture P-12</strong>
        </div>
        <div className="ea-hero-stat">
          <span>Status</span>
          <strong className="ok">Analysis Online</strong>
        </div>
      </div>
    </section>
  );
}