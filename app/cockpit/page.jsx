"use client";

import dynamic from "next/dynamic";

function CockpitLoading() {
  return (
    <main className="cockpit-loading">
      <section className="loading-card">
        <div className="pulse-ring" />
        <p className="eyebrow">ErgoAI TMS · SBM Tunisie</p>
        <h1>Chargement du cockpit ergonomique</h1>
        <p>
          Préparation de l’analyse vidéo, des indicateurs TMS, du prescrit/réel,
          des questionnaires et du reporting scientifique.
        </p>
      </section>

      <style jsx>{`
        .cockpit-loading {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          color: #f8fafc;
          background:
            radial-gradient(circle at 20% 20%, rgba(183, 255, 57, 0.18), transparent 34%),
            radial-gradient(circle at 80% 10%, rgba(56, 189, 248, 0.16), transparent 30%),
            linear-gradient(135deg, #050704 0%, #0b1210 46%, #111827 100%);
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .loading-card {
          width: min(680px, calc(100vw - 32px));
          padding: 34px;
          border-radius: 32px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(15, 23, 42, 0.72);
          box-shadow:
            0 28px 90px rgba(0, 0, 0, 0.38),
            inset 0 1px 0 rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(22px);
          text-align: center;
        }

        .pulse-ring {
          width: 62px;
          height: 62px;
          margin: 0 auto 18px;
          border-radius: 999px;
          border: 2px solid rgba(183, 255, 57, 0.35);
          box-shadow:
            0 0 0 8px rgba(183, 255, 57, 0.08),
            0 0 34px rgba(183, 255, 57, 0.28);
          background: radial-gradient(circle, #b7ff39 0%, #38bdf8 55%, transparent 58%);
          animation: pulse 1.6s ease-in-out infinite;
        }

        .eyebrow {
          margin: 0 0 8px;
          color: #b7ff39;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          font-size: clamp(28px, 5vw, 52px);
          line-height: 1;
          letter-spacing: -0.06em;
        }

        p {
          margin: 14px auto 0;
          max-width: 540px;
          color: rgba(226, 232, 240, 0.78);
          line-height: 1.7;
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.9;
          }
          50% {
            transform: scale(1.08);
            opacity: 1;
          }
        }
      `}</style>
    </main>
  );
}

const DesktopAppClient = dynamic(() => import("../DesktopAppClient"), {
  ssr: false,
  loading: () => <CockpitLoading />,
});

export default function CockpitPage() {
  return <DesktopAppClient />;
}
