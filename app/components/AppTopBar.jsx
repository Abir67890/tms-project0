"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const nav = [
  { href: "/", label: "Menu", icon: "⌂" },
  { href: "/sections", label: "Sections", icon: "◎" },
  { href: "/cockpit", label: "Cockpit", icon: "▣" },
  { href: "/quantum-twin", label: "Quantum Twin", icon: "✦" },
];

const visibleOn = ["/sections", "/cockpit", "/quantum-twin"];

export default function AppTopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState("");

  const visible = visibleOn.some((route) => pathname === route || pathname.startsWith(route + "/"));

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ergo_session");
      const session = raw ? JSON.parse(raw) : null;
      setEmail(session?.email || "");
    } catch {
      setEmail("");
    }
  }, [pathname]);

  if (!visible) return null;

  function logout() {
    localStorage.removeItem("ergo_session");
    router.push("/");
  }

  return (
    <header className="mini-appbar" title={email ? `Compte actif: ${email}` : "ErgoPulse navigation"}>
      <Link href="/" className="brand" title="ErgoPulse · Menu principal">
        EP
      </Link>

      <nav className="mini-nav" aria-label="Navigation principale">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? "active" : ""}
            title={item.label}
            aria-label={item.label}
          >
            {item.icon}
          </Link>
        ))}
      </nav>

      <button type="button" className="logout" onClick={logout} title="Déconnexion">
        ×
      </button>

      <style jsx>{`
        .mini-appbar {
          position: fixed;
          top: 12px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 999990;
          height: 42px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px;
          border-radius: 999px;
          background: rgba(7, 10, 5, 0.48);
          border: 1px solid rgba(215, 255, 54, 0.18);
          box-shadow: 0 12px 38px rgba(0, 0, 0, 0.24);
          backdrop-filter: blur(12px);
          opacity: 0.42;
          transition: 180ms ease;
        }

        .mini-appbar:hover {
          opacity: 1;
          background: rgba(7, 10, 5, 0.82);
          border-color: rgba(215, 255, 54, 0.34);
          transform: translateX(-50%) translateY(1px);
        }

        .brand,
        .mini-nav a,
        .logout {
          width: 31px;
          height: 31px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          text-decoration: none;
          border: 1px solid rgba(255, 255, 255, 0.10);
          background: rgba(255, 255, 255, 0.045);
          color: rgba(255, 255, 255, 0.82);
          font-size: 13px;
          font-weight: 950;
          cursor: pointer;
          transition: 150ms ease;
        }

        .brand {
          color: #10150c;
          background: #d7ff36;
          border-color: #d7ff36;
          font-size: 11px;
          letter-spacing: -0.03em;
        }

        .mini-nav {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .mini-nav a:hover,
        .mini-nav a.active,
        .logout:hover {
          color: #10150c;
          background: #d7ff36;
          border-color: #d7ff36;
          transform: translateY(-1px);
        }

        .logout {
          border: 1px solid rgba(255, 120, 120, 0.18);
          color: rgba(255, 190, 190, 0.86);
          background: rgba(255, 80, 80, 0.055);
          font-size: 18px;
          line-height: 1;
          padding: 0;
        }

        @media (max-width: 720px) {
          .mini-appbar {
            top: 8px;
            height: 38px;
            max-width: calc(100vw - 16px);
          }

          .brand,
          .mini-nav a,
          .logout {
            width: 28px;
            height: 28px;
            font-size: 12px;
          }

          .logout {
            font-size: 16px;
          }
        }
      `}</style>
    </header>
  );
}
