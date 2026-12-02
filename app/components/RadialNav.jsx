"use client";

import Link from "next/link";
import { useState } from "react";

const navItems = [
  { href: "/sections", label: "Sections", icon: "◎", angle: -155 },
  { href: "/login", label: "Compte", icon: "⌁", angle: -118 },
  { href: "/cockpit", label: "Cockpit", icon: "▣", angle: -80 },
  { href: "/quantum-twin", label: "Twin", icon: "✦", angle: -42 },
  { href: "/", label: "Accueil", icon: "⌂", angle: -5 },
];

export default function RadialNav({ compact = true }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={open ? "radial-nav open" : "radial-nav"}>
      <button
        type="button"
        className="radial-center"
        onClick={() => setOpen((value) => !value)}
        aria-label="Ouvrir la navigation rapide"
        title={open ? "Fermer" : "Navigation rapide"}
      >
        {open ? "×" : "◎"}
      </button>

      {navItems.map((item) => {
        const radius = 88;
        const angle = (item.angle * Math.PI) / 180;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        return (
          <Link
            key={item.href}
            href={item.href}
            className="radial-item"
            style={{
              "--x": `${x}px`,
              "--y": `${y}px`,
            }}
            title={item.label}
            onClick={() => setOpen(false)}
          >
            <span>{item.icon}</span>
            <small>{item.label}</small>
          </Link>
        );
      })}

      <style jsx>{`
        .radial-nav {
          position: fixed;
          right: 18px;
          bottom: 18px;
          z-index: 99999;
          width: 48px;
          height: 48px;
          pointer-events: none;
        }

        .radial-center {
          position: absolute;
          right: 0;
          bottom: 0;
          width: 48px;
          height: 48px;
          border-radius: 999px;
          border: 1px solid rgba(215, 255, 54, 0.34);
          background:
            radial-gradient(circle at 30% 22%, rgba(215, 255, 54, 0.20), transparent 38%),
            rgba(7, 10, 5, 0.72);
          color: #d7ff36;
          box-shadow:
            0 14px 44px rgba(0, 0, 0, 0.28),
            0 0 22px rgba(215, 255, 54, 0.10);
          backdrop-filter: blur(16px);
          cursor: pointer;
          font-size: 21px;
          font-weight: 950;
          display: grid;
          place-items: center;
          pointer-events: auto;
          transition: 170ms ease;
          opacity: 0.72;
        }

        .radial-center:hover,
        .radial-nav.open .radial-center {
          opacity: 1;
          transform: scale(1.04);
          border-color: rgba(215, 255, 54, 0.72);
          background:
            radial-gradient(circle at 30% 22%, rgba(215, 255, 54, 0.28), transparent 38%),
            rgba(7, 10, 5, 0.90);
        }

        .radial-item {
          position: absolute;
          right: 4px;
          bottom: 4px;
          width: 40px;
          height: 40px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          text-decoration: none;
          color: rgba(255, 255, 255, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.13);
          background: rgba(8, 12, 6, 0.74);
          box-shadow: 0 10px 34px rgba(0, 0, 0, 0.28);
          backdrop-filter: blur(14px);
          opacity: 0;
          transform: translate(0, 0) scale(0.22);
          pointer-events: none;
          transition:
            transform 230ms cubic-bezier(0.2, 0.8, 0.2, 1),
            opacity 160ms ease,
            border-color 160ms ease,
            background 160ms ease;
        }

        .radial-nav.open .radial-item {
          opacity: 1;
          transform: translate(var(--x), var(--y)) scale(1);
          pointer-events: auto;
        }

        .radial-nav.open::before {
          content: "";
          position: absolute;
          right: -34px;
          bottom: -34px;
          width: 184px;
          height: 184px;
          border-radius: 999px;
          border: 1px solid rgba(215, 255, 54, 0.10);
          background: radial-gradient(circle, rgba(215, 255, 54, 0.055), transparent 64%);
          pointer-events: none;
        }

        .radial-item:hover {
          color: #d7ff36;
          border-color: rgba(215, 255, 54, 0.58);
          background: rgba(215, 255, 54, 0.12);
          transform: translate(var(--x), var(--y)) scale(1.08) !important;
        }

        .radial-item span {
          font-size: 16px;
          line-height: 1;
        }

        .radial-item small {
          position: absolute;
          right: 48px;
          min-width: max-content;
          padding: 5px 8px;
          border-radius: 999px;
          color: rgba(255, 255, 255, 0.86);
          background: rgba(7, 10, 5, 0.86);
          border: 1px solid rgba(255, 255, 255, 0.10);
          font-size: 10.5px;
          font-weight: 850;
          opacity: 0;
          transform: translateX(6px);
          transition: 150ms ease;
          pointer-events: none;
        }

        .radial-item:hover small {
          opacity: 1;
          transform: translateX(0);
        }

        @media (max-width: 720px) {
          .radial-nav {
            right: 12px;
            bottom: 12px;
          }

          .radial-center {
            width: 44px;
            height: 44px;
            font-size: 19px;
          }

          .radial-item {
            width: 38px;
            height: 38px;
          }

          .radial-item small {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
