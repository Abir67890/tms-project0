"use client";

import Link from "next/link";
import RadialNav from "../components/RadialNav";
import WheelMenu from "../components/WheelMenu";
import { useState } from "react";

const heatmap = {
  neck: 32,
  shoulders: 68,
  elbows: 42,
  wrists: 84,
  trunk: 76,
  hips: 38,
  knees: 28,
};

function segmentLabel(key) {
  return {
    neck: "Neck / Cervical",
    shoulders: "Shoulders / Épaules",
    elbows: "Elbows / Coudes",
    wrists: "Wrists / Poignets",
    trunk: "Trunk / Lombaire",
    hips: "Hips / Bassin",
    knees: "Knees / Genoux",
  }[key] || key;
}

function scoreColor(value) {
  if (value >= 80) return "#ff3b5f";
  if (value >= 70) return "#ff7a18";
  if (value >= 55) return "#ffd43b";
  if (value >= 35) return "#38bdf8";
  return "#22c55e";
}

function riskLevel(value) {
  if (value >= 70) return "VERY HIGH";
  if (value >= 55) return "HIGH";
  if (value >= 35) return "MODERATE";
  return "LOW";
}

export default function QuantumTwinPage() {
  const [active, setActive] = useState("trunk");

  const rows = [
    ["wrists", "Wrist deviation strain"],
    ["trunk", "Lumbar / trunk load"],
    ["shoulders", "Shoulder girdle"],
    ["elbows", "Elbow flexion load"],
    ["hips", "Hip transfer load"],
    ["neck", "Cervical chain"],
    ["knees", "Knee static stress"],
  ];

  const activeValue = heatmap[active] || 0;

  return (
    <main className="quantum-page">`r`n      <RadialNav />`r`n      <WheelMenu /><header className="hero">
        <p>ERGOPULSE COMMAND CENTER · SBM TUNISIE</p>
        <h1>The Musculoskeletal Quantum Twin</h1>
        <small>
          Bio-physical simulation of kinetic chains, segment exposure and fatigue stress.
        </small>
      </header>

      <section className="layout">
        <section className="card body-card">
          <h2>Interactive Segment Body Map</h2>
          <p>Click a segment to inspect exposure intensity</p>

          <svg width="100%" height="420" viewBox="0 0 280 420">
            <circle cx="140" cy="70" r="25" fill={scoreColor(heatmap.neck)} onClick={() => setActive("neck")} />
            <rect x="100" y="120" width="80" height="105" rx="22" fill={scoreColor(heatmap.trunk)} onClick={() => setActive("trunk")} />

            <rect x="50" y="125" width="52" height="18" rx="9" fill={scoreColor(heatmap.shoulders)} onClick={() => setActive("shoulders")} />
            <rect x="178" y="125" width="52" height="18" rx="9" fill={scoreColor(heatmap.shoulders)} onClick={() => setActive("shoulders")} />

            <circle cx="44" cy="155" r="12" fill={scoreColor(heatmap.elbows)} onClick={() => setActive("elbows")} />
            <circle cx="236" cy="155" r="12" fill={scoreColor(heatmap.elbows)} onClick={() => setActive("elbows")} />

            <circle cx="24" cy="195" r="11" fill={scoreColor(heatmap.wrists)} onClick={() => setActive("wrists")} />
            <circle cx="256" cy="195" r="11" fill={scoreColor(heatmap.wrists)} onClick={() => setActive("wrists")} />

            <circle cx="118" cy="245" r="13" fill={scoreColor(heatmap.hips)} onClick={() => setActive("hips")} />
            <circle cx="162" cy="245" r="13" fill={scoreColor(heatmap.hips)} onClick={() => setActive("hips")} />

            <rect x="112" y="264" width="15" height="82" rx="8" fill={scoreColor(heatmap.knees)} onClick={() => setActive("knees")} />
            <rect x="154" y="264" width="15" height="82" rx="8" fill={scoreColor(heatmap.knees)} onClick={() => setActive("knees")} />

            <text x="140" y="385" fill="#ffb86b" textAnchor="middle" fontWeight="900">
              RISK HIGH
            </text>
          </svg>
        </section>

        <section className="card">
          <p className="kicker">Active segment</p>
          <h2>{segmentLabel(active)}</h2>

          <div className="active-card" style={{ borderColor: scoreColor(activeValue) }}>
            <strong style={{ color: scoreColor(activeValue) }}>
              {activeValue.toFixed(1)}
            </strong>
            <b style={{ color: scoreColor(activeValue) }}>
              {riskLevel(activeValue)}
            </b>
          </div>

          <div className="rows">
            {rows.map(([key, note]) => {
              const value = heatmap[key] || 0;
              const selected = active === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActive(key)}
                  className={selected ? "selected" : ""}
                  style={{
                    borderColor: selected ? scoreColor(value) : "rgba(255,255,255,0.12)",
                  }}
                >
                  <span>{segmentLabel(key)}</span>
                  <small>{note}</small>
                  <strong style={{ color: scoreColor(value) }}>
                    {value.toFixed(1)} · {riskLevel(value)}
                  </strong>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card">
          <h2>Mission Control</h2>
          <div className="metrics">
            <div><span>Analyses loaded</span><strong>30</strong></div>
            <div><span>Global risk</span><strong>Pending</strong></div>
            <div><span>Active alerts</span><strong>0</strong></div>
            <div><span>Video engine</span><strong>Fallback</strong></div>
          </div>
        </section>
      </section>

      <style jsx>{`
        .quantum-page {
          min-height: 100vh;
          padding: 92px 28px 28px;
          color: white;
          overflow-x: hidden;
          background:
            radial-gradient(circle at 12% 8%, rgba(215,255,54,0.16), transparent 25%),
            radial-gradient(circle at 88% 16%, rgba(139,92,246,0.20), transparent 25%),
            linear-gradient(135deg, #050704 0%, #10150c 42%, #252020 100%);
        }

        .compact-return-nav {
          position: fixed;
          top: 12px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 99999;
          width: min(680px, calc(100vw - 24px));
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 6px;
          border-radius: 999px;
          border: 1px solid rgba(215,255,54,0.28);
          background: rgba(7,10,5,0.76);
          box-shadow: 0 14px 48px rgba(0,0,0,0.28);
          backdrop-filter: blur(18px) saturate(1.25);
        }

        .compact-return-nav a {
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 12px;
          border-radius: 999px;
          color: rgba(255,255,255,0.84);
          text-decoration: none;
          white-space: nowrap;
          font-size: 12px;
          font-weight: 900;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(255,255,255,0.045);
        }

        .compact-return-nav a:first-child {
          color: #d7ff36;
          border-color: rgba(215,255,54,0.42);
          background: rgba(215,255,54,0.10);
        }

        .compact-return-nav a:hover {
          color: white;
          border-color: rgba(215,255,54,0.62);
          background: rgba(215,255,54,0.16);
        }

        .compact-return-nav span {
          flex: 1;
          min-width: 0;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: rgba(255,255,255,0.72);
          font-size: 12px;
          font-weight: 950;
        }

        .hero {
          margin-bottom: 22px;
        }

        .hero p,
        .kicker {
          color: #d7ff36;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 0.08em;
        }

        .hero h1 {
          margin: 10px 0;
          font-size: clamp(42px, 7vw, 88px);
          line-height: 0.92;
          background: linear-gradient(90deg, #fff, #d7ff36, #8b5cf6);
          -webkit-background-clip: text;
          color: transparent;
        }

        .hero small {
          color: rgba(255,255,255,0.68);
          font-size: 16px;
        }

        .layout {
          display: grid;
          grid-template-columns: minmax(280px, 0.9fr) minmax(320px, 1.1fr) minmax(260px, 0.7fr);
          gap: 18px;
        }

        .card {
          border-radius: 30px;
          padding: 18px;
          background: rgba(255,255,255,0.055);
          border: 1px solid rgba(255,255,255,0.12);
          box-shadow: 0 24px 80px rgba(0,0,0,0.26);
          backdrop-filter: blur(18px);
          min-width: 0;
        }

        .card h2 {
          margin: 0 0 8px;
          font-size: 24px;
        }

        .card p {
          color: rgba(255,255,255,0.62);
        }

        svg * {
          cursor: pointer;
        }

        .active-card {
          border: 1px solid;
          border-radius: 22px;
          padding: 16px;
          margin: 16px 0;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          background: rgba(255,255,255,0.04);
        }

        .active-card strong {
          font-size: 52px;
          line-height: 1;
        }

        .rows {
          display: grid;
          gap: 10px;
        }

        .rows button {
          text-align: left;
          border: 1px solid;
          border-radius: 18px;
          padding: 12px;
          background: rgba(255,255,255,0.045);
          color: white;
          cursor: pointer;
        }

        .rows button span,
        .rows button small,
        .rows button strong {
          display: block;
        }

        .rows button small {
          color: rgba(255,255,255,0.58);
          margin: 4px 0 8px;
        }

        .selected {
          background: rgba(215,255,54,0.08) !important;
        }

        .metrics {
          display: grid;
          gap: 12px;
        }

        .metrics div {
          border-radius: 18px;
          padding: 14px;
          background: rgba(255,255,255,0.045);
          border: 1px solid rgba(255,255,255,0.10);
        }

        .metrics span {
          display: block;
          color: rgba(255,255,255,0.58);
          font-size: 12px;
        }

        .metrics strong {
          display: block;
          font-size: 28px;
          margin-top: 6px;
        }

        @media (max-width: 1180px) {
          .layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .quantum-page {
            padding: 86px 14px 18px;
          }

          .compact-return-nav {
            top: 8px;
            width: calc(100vw - 16px);
            justify-content: flex-start;
            overflow-x: auto;
          }

          .compact-return-nav span {
            display: none;
          }

          .compact-return-nav a {
            flex: 0 0 auto;
            height: 32px;
            font-size: 11px;
          }
        }
      `}</style>
    </main>
  );
}





