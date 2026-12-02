"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const visibleOn = ["/cockpit", "/quantum-twin"];

const items = [
  { href: "/", label: "Menu", subtitle: "Accueil", emoji: "🏠", glyph: "⌂", pos: "top" },
  { href: "/sections", label: "Sections", subtitle: "Hub", emoji: "🧭", glyph: "◎", pos: "right" },
  { href: "/cockpit", label: "Cockpit", subtitle: "TMS", emoji: "🧩", glyph: "▣", pos: "bottom" },
  { href: "/quantum-twin", label: "Quantum Twin", subtitle: "Body Map", emoji: "🧬", glyph: "✦", pos: "left" },
];

export default function FloatingWheelMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visible = visibleOn.some((route) => pathname === route || pathname.startsWith(route + "/"));

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!visible) return null;

  return (
    <>
      <button
        type="button"
        className="ergo-radial-trigger"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir la navigation rapide"
        title="Navigation rapide"
      >
        <span className="trigger-emoji">🧭</span>
        <span className="trigger-dot">◎</span>
      </button>

      {open ? (
        <div className="ergo-radial-overlay" onClick={() => setOpen(false)}>
          <nav
            className="ergo-radial"
            aria-label="Navigation rapide"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="radial-ring" />
            <div className="radial-orbit orbit-one" />
            <div className="radial-orbit orbit-two" />

            <button
              type="button"
              className="radial-center"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              title="Fermer"
            >
              <span>×</span>
              <small>Fermer</small>
            </button>

            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`radial-item ${item.pos}`}
                onClick={() => setOpen(false)}
                title={item.label}
                aria-label={item.label}
              >
                <span className="item-icon" aria-hidden="true">
                  <span className="emoji">{item.emoji}</span>
                  <span className="glyph">{item.glyph}</span>
                </span>

                <span className="item-text">
                  <strong>{item.label}</strong>
                  <small>{item.subtitle}</small>
                </span>
              </Link>
            ))}
          </nav>
        </div>
      ) : null}

      <style jsx>{`
        .ergo-radial-trigger {
          position: fixed;
          right: 22px;
          bottom: 22px;
          z-index: 999999;
          width: 62px;
          height: 62px;
          border-radius: 999px;
          border: 1px solid rgba(215, 255, 54, 0.66);
          background:
            radial-gradient(circle at 30% 18%, rgba(215, 255, 54, 0.30), transparent 42%),
            linear-gradient(135deg, rgba(7, 10, 5, 0.96), rgba(20, 28, 12, 0.90));
          color: #d7ff36;
          cursor: pointer;
          box-shadow:
            0 24px 78px rgba(0, 0, 0, 0.46),
            0 0 38px rgba(215, 255, 54, 0.20);
          backdrop-filter: blur(18px);
          transition: 180ms ease;
          display: grid;
          place-items: center;
          isolation: isolate;
        }

        .ergo-radial-trigger:hover {
          transform: scale(1.08) rotate(8deg);
          border-color: rgba(215, 255, 54, 0.95);
        }

        .trigger-emoji {
          position: absolute;
          font-size: 22px;
          transform: translateY(-2px);
        }

        .trigger-dot {
          position: absolute;
          right: 9px;
          bottom: 7px;
          width: 19px;
          height: 19px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          background: #d7ff36;
          color: #10150c;
          font-size: 12px;
          font-weight: 950;
        }

        .ergo-radial-overlay {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: grid;
          place-items: center;
          padding: 20px;
          background:
            radial-gradient(circle at center, rgba(215, 255, 54, 0.10), transparent 34%),
            rgba(0, 0, 0, 0.48);
          backdrop-filter: blur(10px);
        }

        .ergo-radial {
          position: relative;
          width: min(460px, 94vw);
          height: min(460px, 94vw);
          animation: radialIn 220ms ease both;
        }

        .radial-ring {
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(286px, 62vw);
          height: min(286px, 62vw);
          transform: translate(-50%, -50%);
          border-radius: 999px;
          background:
            radial-gradient(circle at center, rgba(7, 10, 5, 1) 0 31%, rgba(215, 255, 54, 0.09) 31.8% 33%, rgba(255, 255, 255, 0.04) 33.5% 100%);
          border: 1px solid rgba(215, 255, 54, 0.18);
          box-shadow:
            0 36px 120px rgba(0, 0, 0, 0.56),
            inset 0 0 72px rgba(215, 255, 54, 0.07);
          pointer-events: none;
        }

        .radial-orbit {
          position: absolute;
          left: 50%;
          top: 50%;
          border-radius: 999px;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .orbit-one {
          width: min(346px, 76vw);
          height: min(346px, 76vw);
          border: 1px dashed rgba(215, 255, 54, 0.16);
        }

        .orbit-two {
          width: min(196px, 44vw);
          height: min(196px, 44vw);
          border: 1px solid rgba(255, 255, 255, 0.10);
        }

        .radial-center {
          position: absolute;
          left: 50%;
          top: 50%;
          z-index: 5;
          width: 94px;
          height: 94px;
          transform: translate(-50%, -50%);
          border-radius: 999px;
          border: 1px solid rgba(215, 255, 54, 0.66);
          background:
            radial-gradient(circle at 30% 20%, rgba(215,255,54,0.16), transparent 43%),
            rgba(7, 10, 5, 0.99);
          color: #d7ff36;
          cursor: pointer;
          box-shadow:
            0 18px 56px rgba(0, 0, 0, 0.42),
            0 0 30px rgba(215, 255, 54, 0.13);
          display: grid;
          place-items: center;
          align-content: center;
          gap: 1px;
          transition: 150ms ease;
        }

        .radial-center span {
          font-size: 36px;
          font-weight: 950;
          line-height: 0.9;
        }

        .radial-center small {
          color: rgba(255, 255, 255, 0.56);
          font-size: 9px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .radial-center:hover {
          transform: translate(-50%, -50%) scale(1.045);
          border-color: rgba(215, 255, 54, 0.95);
        }

        .radial-item {
          position: absolute;
          z-index: 4;
          width: 168px;
          min-height: 76px;
          display: inline-flex;
          align-items: center;
          justify-content: flex-start;
          gap: 11px;
          padding: 12px 14px;
          border-radius: 26px;
          text-decoration: none;
          color: rgba(255, 255, 255, 0.94);
          background:
            radial-gradient(circle at 18% 0%, rgba(215,255,54,0.12), transparent 42%),
            rgba(7, 10, 5, 0.90);
          border: 1px solid rgba(255, 255, 255, 0.13);
          box-shadow:
            0 20px 56px rgba(0, 0, 0, 0.38),
            inset 0 1px 0 rgba(255, 255, 255, 0.065);
          backdrop-filter: blur(16px);
          transition: 160ms ease;
        }

        .radial-item:hover {
          color: #d7ff36;
          background:
            radial-gradient(circle at 18% 0%, rgba(215,255,54,0.22), transparent 42%),
            rgba(20, 28, 12, 0.94);
          border-color: rgba(215, 255, 54, 0.40);
        }

        .item-icon {
          position: relative;
          width: 42px;
          height: 42px;
          flex: 0 0 auto;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: rgba(215, 255, 54, 0.12);
          border: 1px solid rgba(215, 255, 54, 0.18);
        }

        .emoji {
          font-size: 22px;
          line-height: 1;
        }

        .glyph {
          position: absolute;
          right: -5px;
          bottom: -5px;
          width: 19px;
          height: 19px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          background: #d7ff36;
          color: #10150c;
          font-size: 10px;
          font-weight: 950;
          border: 1px solid rgba(7, 10, 5, 0.60);
        }

        .item-text {
          min-width: 0;
          display: grid;
          gap: 3px;
        }

        .item-text strong {
          max-width: 96px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: currentColor;
          font-size: 13px;
          font-weight: 1000;
          line-height: 1.04;
        }

        .item-text small {
          color: rgba(255, 255, 255, 0.52);
          font-size: 10px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .top {
          left: 50%;
          top: 14px;
          transform: translateX(-50%);
        }

        .right {
          right: 0;
          top: 50%;
          transform: translateY(-50%);
        }

        .bottom {
          left: 50%;
          bottom: 14px;
          transform: translateX(-50%);
        }

        .left {
          left: 0;
          top: 50%;
          transform: translateY(-50%);
        }

        .top:hover {
          transform: translateX(-50%) translateY(-4px);
        }

        .right:hover {
          transform: translateY(-50%) translateX(4px);
        }

        .bottom:hover {
          transform: translateX(-50%) translateY(4px);
        }

        .left:hover {
          transform: translateY(-50%) translateX(-4px);
        }

        @keyframes radialIn {
          from {
            opacity: 0;
            transform: scale(0.86) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @media (max-width: 640px) {
          .ergo-radial-trigger {
            right: 14px;
            bottom: 14px;
            width: 50px;
            height: 50px;
          }

          .trigger-emoji {
            font-size: 19px;
          }

          .trigger-dot {
            width: 17px;
            height: 17px;
            font-size: 10px;
          }

          .ergo-radial {
            width: min(360px, 96vw);
            height: min(360px, 96vw);
          }

          .radial-ring {
            width: 214px;
            height: 214px;
          }

          .orbit-one {
            width: 284px;
            height: 284px;
          }

          .orbit-two {
            width: 160px;
            height: 160px;
          }

          .radial-center {
            width: 76px;
            height: 76px;
          }

          .radial-center span {
            font-size: 30px;
          }

          .radial-center small {
            font-size: 8px;
          }

          .radial-item {
            width: 136px;
            min-height: 62px;
            gap: 8px;
            padding: 9px 10px;
            border-radius: 22px;
          }

          .item-icon {
            width: 34px;
            height: 34px;
            border-radius: 13px;
          }

          .emoji {
            font-size: 18px;
          }

          .glyph {
            width: 16px;
            height: 16px;
            font-size: 8px;
          }

          .item-text strong {
            max-width: 76px;
            font-size: 11px;
          }

          .item-text small {
            font-size: 8px;
          }

          .top {
            top: 4px;
          }

          .bottom {
            bottom: 4px;
          }

          .right {
            right: -2px;
          }

          .left {
            left: -2px;
          }
        }
      `}</style>
    </>
  );
}
