"use client";

import Link from "next/link";
import { useState } from "react";

const items = [
  { href: "/", label: "Accueil", icon: "⌂" },
  { href: "/login", label: "Compte", icon: "◉" },
  { href: "/sections", label: "Sections", icon: "◎" },
  { href: "/cockpit", label: "Cockpit", icon: "▣" },
  { href: "/quantum-twin", label: "Twin", icon: "✦" },
  { href: "/reports", label: "Rapports", icon: "▤" },
  { href: "/upload", label: "Upload", icon: "⇧" },
  { href: "/prevention", label: "Prévention", icon: "✓" },
];

export default function WheelMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="wheel-trigger"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir le menu circulaire"
        title="Menu rapide"
      >
        ◎
      </button>

      {open ? (
        <div className="wheel-overlay" onClick={() => setOpen(false)}>
          <div className="wheel-panel" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="wheel-center"
              onClick={() => setOpen(false)}
              aria-label="Fermer"
              title="Fermer"
            >
              ×
            </button>

            <div className="wheel-ring">
              {items.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`wheel-slice slice-${index}`}
                  title={item.label}
                  onClick={() => setOpen(false)}
                >
                  <span>{item.icon}</span>
                  <small>{item.label}</small>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .wheel-trigger {
          position: fixed;
          right: 18px;
          bottom: 18px;
          z-index: 999999;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(215, 255, 54, 0.32);
          background: rgba(7, 10, 5, 0.62);
          color: #d7ff36;
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.24);
          backdrop-filter: blur(14px);
          cursor: pointer;
          font-size: 19px;
          font-weight: 950;
          opacity: 0.46;
          transition: 160ms ease;
        }

        .wheel-trigger:hover {
          opacity: 1;
          transform: scale(1.05);
          border-color: rgba(215, 255, 54, 0.72);
        }

        .wheel-overlay {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: grid;
          place-items: center;
          background: rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(6px);
        }

        .wheel-panel {
          position: relative;
          width: min(360px, 86vw);
          aspect-ratio: 1;
          border-radius: 999px;
          animation: wheelIn 180ms ease-out;
        }

        .wheel-ring {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.13);
          background:
            radial-gradient(circle at 50% 50%, rgba(7, 10, 5, 0.96) 0 24%, transparent 24.4%),
            conic-gradient(
              from -90deg,
              rgba(255, 255, 255, 0.10) 0deg 45deg,
              rgba(255, 255, 255, 0.055) 45deg 90deg,
              rgba(255, 255, 255, 0.10) 90deg 135deg,
              rgba(255, 255, 255, 0.055) 135deg 180deg,
              rgba(255, 255, 255, 0.10) 180deg 225deg,
              rgba(255, 255, 255, 0.055) 225deg 270deg,
              rgba(255, 255, 255, 0.10) 270deg 315deg,
              rgba(255, 255, 255, 0.055) 315deg 360deg
            );
          box-shadow:
            0 28px 100px rgba(0, 0, 0, 0.46),
            inset 0 0 80px rgba(215, 255, 54, 0.06);
        }

        .wheel-ring::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background:
            linear-gradient(0deg, transparent 49.85%, rgba(255,255,255,0.14) 50%, transparent 50.15%),
            linear-gradient(45deg, transparent 49.85%, rgba(255,255,255,0.14) 50%, transparent 50.15%),
            linear-gradient(90deg, transparent 49.85%, rgba(255,255,255,0.14) 50%, transparent 50.15%),
            linear-gradient(135deg, transparent 49.85%, rgba(255,255,255,0.14) 50%, transparent 50.15%);
          pointer-events: none;
        }

        .wheel-center {
          position: absolute;
          left: 50%;
          top: 50%;
          z-index: 4;
          transform: translate(-50%, -50%);
          width: 86px;
          height: 86px;
          border-radius: 999px;
          border: 1px solid rgba(215, 255, 54, 0.42);
          background: rgba(7, 10, 5, 0.94);
          color: #d7ff36;
          font-size: 34px;
          font-weight: 950;
          cursor: pointer;
          box-shadow:
            0 16px 50px rgba(0, 0, 0, 0.36),
            0 0 34px rgba(215, 255, 54, 0.12);
        }

        .wheel-slice {
          position: absolute;
          left: 50%;
          top: 50%;
          z-index: 3;
          width: 74px;
          height: 74px;
          margin-left: -37px;
          margin-top: -37px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          color: rgba(255, 255, 255, 0.88);
          text-decoration: none;
          transition: 150ms ease;
        }

        .wheel-slice span {
          font-size: 26px;
          line-height: 1;
          filter: drop-shadow(0 4px 12px rgba(0,0,0,0.32));
        }

        .wheel-slice small {
          position: absolute;
          top: 58px;
          left: 50%;
          transform: translateX(-50%);
          min-width: max-content;
          color: rgba(255,255,255,0.72);
          font-size: 10px;
          font-weight: 850;
          opacity: 0;
          transition: 130ms ease;
        }

        .wheel-slice:hover {
          color: #d7ff36;
        }

        .wheel-slice:hover small {
          opacity: 1;
        }

        .slice-0 { transform: rotate(-90deg) translate(122px) rotate(90deg); }
        .slice-1 { transform: rotate(-45deg) translate(122px) rotate(45deg); }
        .slice-2 { transform: rotate(0deg) translate(122px) rotate(0deg); }
        .slice-3 { transform: rotate(45deg) translate(122px) rotate(-45deg); }
        .slice-4 { transform: rotate(90deg) translate(122px) rotate(-90deg); }
        .slice-5 { transform: rotate(135deg) translate(122px) rotate(-135deg); }
        .slice-6 { transform: rotate(180deg) translate(122px) rotate(-180deg); }
        .slice-7 { transform: rotate(225deg) translate(122px) rotate(-225deg); }

        @keyframes wheelIn {
          from { opacity: 0; transform: scale(0.86); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </>
  );
}
