"use client";

import dynamic from "next/dynamic";

const QualityErgonomicsSBM = dynamic(
  () => import("../../src/modules/quality-ergonomics-sbm/QualityErgonomicsSBM"),
  {
    ssr: false,
    loading: () => (
      <main className="sbm-shell-page">
        <style>{shellCss}</style>
        <div className="sbm-loader">
          <img src="/brand/sbm-logo.png" alt="SBM Tunisie" />
          <div>
            <strong>Loading Quality Ergonomics Intelligence</strong>
            <span>SBM · Qualité Produit · Ergonomie intégrée</span>
          </div>
        </div>
      </main>
    ),
  }
);

const shellCss = `
  .sbm-shell-page {
    min-height: 100vh;
    padding: 22px;
    color: #f3fff8;
    background:
      radial-gradient(circle at 8% -4%, rgba(215,255,54,.22), transparent 34%),
      radial-gradient(circle at 92% 0%, rgba(99,255,210,.18), transparent 32%),
      linear-gradient(135deg, #050b0a 0%, #071a15 45%, #040807 100%);
    font-family: Inter, ui-sans-serif, system-ui, Segoe UI, Arial, sans-serif;
  }

  .sbm-shell {
    max-width: 1640px;
    margin: 0 auto;
    border: 1px solid rgba(215,255,54,.20);
    border-radius: 34px;
    background:
      linear-gradient(135deg, rgba(255,255,255,.075), rgba(255,255,255,.025)),
      rgba(5, 14, 12, .72);
    box-shadow:
      0 36px 120px rgba(0,0,0,.42),
      inset 0 1px 0 rgba(255,255,255,.08);
    overflow: hidden;
  }

  .sbm-shell-top {
    min-height: 86px;
    padding: 18px 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    border-bottom: 1px solid rgba(215,255,54,.18);
    background:
      linear-gradient(90deg, rgba(215,255,54,.10), rgba(99,255,210,.05), transparent);
  }

  .sbm-shell-brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .sbm-shell-brand img,
  .sbm-loader img {
    width: 62px;
    height: 62px;
    object-fit: contain;
    padding: 7px;
    border-radius: 18px;
    background: white;
    box-shadow: 0 14px 36px rgba(0,0,0,.30);
  }

  .sbm-shell-brand strong {
    display: block;
    font-size: clamp(24px, 3vw, 42px);
    line-height: .95;
    letter-spacing: -.055em;
  }

  .sbm-shell-brand span {
    display: block;
    margin-top: 7px;
    color: rgba(243,255,248,.68);
    font-size: 13px;
    font-weight: 800;
  }

  .sbm-shell-badge {
    border: 1px solid rgba(215,255,54,.32);
    border-radius: 999px;
    padding: 10px 14px;
    color: #d7ff36;
    background: rgba(215,255,54,.08);
    font-weight: 950;
    font-size: 12px;
    letter-spacing: .08em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .sbm-shell-content {
    padding: 0;
  }

  .sbm-shell-content > main {
    min-height: auto !important;
    background: transparent !important;
    padding: 18px !important;
  }

  .sbm-loader {
    min-height: 70vh;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }

  .sbm-loader strong {
    display: block;
    font-size: 22px;
  }

  .sbm-loader span {
    display: block;
    margin-top: 6px;
    color: rgba(243,255,248,.66);
  }
`;

export default function QualityErgonomicsSBMPage() {
  return (
    <main className="sbm-shell-page">
      <style>{shellCss}</style>

      <section className="sbm-shell">
        <header className="sbm-shell-top">
          <div className="sbm-shell-brand">
            <img src="/brand/sbm-logo.png" alt="SBM Tunisie" />
            <div>
              <strong>Quality Ergonomics Intelligence</strong>
              <span>SBM · Défauts qualité · Gestes réels · TMS · QRQC · ROI prévention</span>
            </div>
          </div>

          <div className="sbm-shell-badge">
            Executive cockpit
          </div>
        </header>

        <div className="sbm-shell-content">
          <QualityErgonomicsSBM />
        </div>
      </section>
    </main>
  );
}
