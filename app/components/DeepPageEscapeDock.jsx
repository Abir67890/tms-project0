"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const visibleOn = ["/cockpit", "/quantum-twin"];

export default function DeepPageEscapeDock() {
  const pathname = usePathname();
  const visible = visibleOn.some((route) => pathname === route || pathname.startsWith(route + "/"));

  if (!visible) return null;

  return (
    <nav className="escape-dock" aria-label="Navigation rapide de sortie">
      <Link href="/sections" className="primary">
        <span>←</span>
        Sections
      </Link>
      <Link href="/" className="secondary">
        <span>⌂</span>
        Menu
      </Link>

      <style jsx>{`
        .escape-dock {
          position: fixed;
          left: 18px;
          bottom: 18px;
          z-index: 999998;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px;
          border-radius: 999px;
          background: rgba(7, 10, 5, 0.72);
          border: 1px solid rgba(215, 255, 54, 0.22);
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.34);
          backdrop-filter: blur(16px);
          opacity: 0.74;
          transition: .18s ease;
        }

        .escape-dock:hover {
          opacity: 1;
          transform: translateY(-2px);
        }

        .escape-dock a {
          min-height: 38px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border-radius: 999px;
          padding: 0 13px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 950;
          white-space: nowrap;
        }

        .primary {
          color: #10150c;
          background: #d7ff36;
          border: 1px solid #d7ff36;
        }

        .secondary {
          color: rgba(255,255,255,.84);
          background: rgba(255,255,255,.055);
          border: 1px solid rgba(255,255,255,.12);
        }

        .escape-dock span {
          width: 22px;
          height: 22px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          background: rgba(0,0,0,.16);
        }

        @media (max-width: 720px) {
          .escape-dock {
            left: 12px;
            right: 76px;
            bottom: 12px;
            justify-content: space-between;
          }

          .escape-dock a {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </nav>
  );
}
