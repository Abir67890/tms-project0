"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const stepMap = {
  "/": 0,
  "/login": 1,
  "/sections": 2,
  "/cockpit": 3,
  "/quantum-twin": 3,
};

const labels = ["Menu", "Connexion", "Sections", "Module"];

export function useSessionGate() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ergo_session");
      setSession(raw ? JSON.parse(raw) : null);
    } catch {
      setSession(null);
    }
  }, []);

  return session;
}

export function createLocalSession(email) {
  const session = {
    email,
    createdAt: new Date().toISOString(),
    role: "operator",
  };
  localStorage.setItem("ergo_session", JSON.stringify(session));
  return session;
}

export function clearLocalSession() {
  localStorage.removeItem("ergo_session");
}

export default function FlowShell({ eyebrow, title, subtitle, children, previousHref, nextHref, nextDisabled = false }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const activeStep = stepMap[pathname] ?? 0;

  useEffect(() => {
    setMounted(true);
  }, [pathname]);

  const dynamicSubtitle = useMemo(() => {
    if (!subtitle) return "";
    return subtitle;
  }, [subtitle]);

  return (
    <main className="flow-page">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />

      <nav className="flow-progress">
        {labels.map((label, index) => (
          <span key={label} className={index <= activeStep ? "done" : ""}>
            <b>{index + 1}</b>
            {label}
          </span>
        ))}
      </nav>

      <section className={mounted ? "flow-card enter" : "flow-card"}>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="subtitle">{dynamicSubtitle}</p>

        <div className="content-zone">
          {children}
        </div>
      </section>

      <footer className="flow-bottom">
        {previousHref ? (
          <Link href={previousHref}>← Précédent</Link>
        ) : (
          <span className="disabled">← Précédent</span>
        )}

        <div>
          <strong>{labels[activeStep]}</strong>
          <small>{activeStep + 1} / {labels.length}</small>
        </div>

        {nextHref && !nextDisabled ? (
          <Link href={nextHref}>Avancée →</Link>
        ) : (
          <span className="disabled">Avancée →</span>
        )}
      </footer>

      <style jsx>{`
        .flow-page {
          min-height: 100vh;
          padding: 92px 28px 92px;
          color: white;
          position: relative;
          overflow-x: hidden;
          background:
            radial-gradient(circle at 12% 8%, rgba(215,255,54,0.16), transparent 28%),
            radial-gradient(circle at 88% 16%, rgba(139,92,246,0.22), transparent 28%),
            linear-gradient(135deg, #050704 0%, #10150c 42%, #242020 100%);
        }

        .ambient {
          position: fixed;
          pointer-events: none;
          border-radius: 999px;
          filter: blur(90px);
          opacity: .75;
        }

        .ambient-a {
          width: 520px;
          height: 520px;
          left: -180px;
          top: -180px;
          background: rgba(215,255,54,.12);
        }

        .ambient-b {
          width: 620px;
          height: 620px;
          right: -220px;
          top: 80px;
          background: rgba(139,92,246,.16);
        }

        .flow-progress {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 80;
          width: min(760px, calc(100vw - 24px));
          min-height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 7px;
          border-radius: 999px;
          background: rgba(7,10,5,.76);
          border: 1px solid rgba(215,255,54,.22);
          backdrop-filter: blur(18px);
          overflow-x: auto;
          scrollbar-width: none;
        }

        .flow-progress::-webkit-scrollbar {
          display: none;
        }

        .flow-progress span {
          flex: 0 0 auto;
          min-height: 34px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 0 12px;
          border-radius: 999px;
          color: rgba(255,255,255,.58);
          background: rgba(255,255,255,.035);
          border: 1px solid rgba(255,255,255,.08);
          font-size: 12px;
          font-weight: 900;
        }

        .flow-progress span.done {
          color: #d7ff36;
          border-color: rgba(215,255,54,.36);
          background: rgba(215,255,54,.09);
        }

        .flow-progress b {
          width: 20px;
          height: 20px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          background: rgba(0,0,0,.22);
          font-size: 11px;
        }

        .flow-card {
          position: relative;
          z-index: 1;
          width: min(1120px, 100%);
          margin: 0 auto;
          border-radius: 36px;
          padding: clamp(24px, 4vw, 48px);
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.055);
          box-shadow: 0 24px 90px rgba(0,0,0,.30);
          backdrop-filter: blur(18px);
          transform: translateY(12px);
          opacity: 0;
          animation: enter .38s ease forwards;
        }

        .eyebrow {
          display: inline-flex;
          margin: 0;
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid rgba(215,255,54,.34);
          background: rgba(215,255,54,.10);
          color: #d7ff36;
          font-size: 12px;
          font-weight: 950;
          letter-spacing: .09em;
          text-transform: uppercase;
        }

        h1 {
          margin: 18px 0 0;
          font-size: clamp(46px, 8vw, 96px);
          line-height: .9;
          letter-spacing: -2.6px;
          background: linear-gradient(90deg, #fff, #d7ff36, #8b5cf6);
          -webkit-background-clip: text;
          color: transparent;
        }

        .subtitle {
          max-width: 820px;
          margin-top: 18px;
          color: rgba(255,255,255,.68);
          font-size: 17px;
          line-height: 1.7;
        }

        .content-zone {
          margin-top: 26px;
        }

        .flow-bottom {
          position: fixed;
          left: 50%;
          bottom: 14px;
          transform: translateX(-50%);
          z-index: 80;
          width: min(620px, calc(100vw - 24px));
          min-height: 54px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 7px;
          border-radius: 999px;
          background: rgba(7,10,5,.78);
          border: 1px solid rgba(215,255,54,.22);
          backdrop-filter: blur(18px);
        }

        .flow-bottom a,
        .flow-bottom .disabled {
          min-height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          padding: 0 14px;
          text-decoration: none;
          color: #d7ff36;
          border: 1px solid rgba(215,255,54,.38);
          background: rgba(215,255,54,.09);
          font-weight: 950;
          white-space: nowrap;
        }

        .flow-bottom .disabled {
          opacity: .35;
          pointer-events: none;
        }

        .flow-bottom div {
          display: grid;
          text-align: center;
        }

        .flow-bottom strong {
          color: white;
          font-size: 12px;
        }

        .flow-bottom small {
          color: rgba(255,255,255,.50);
          font-size: 11px;
        }

        @keyframes enter {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 760px) {
          .flow-page {
            padding: 86px 14px 88px;
          }

          .flow-bottom div {
            display: none;
          }

          .flow-bottom a,
          .flow-bottom .disabled {
            flex: 1;
          }
        }
      `}</style>
    </main>
  );
}
