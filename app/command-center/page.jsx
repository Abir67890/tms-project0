"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const sections = [
  {
    key: "cockpit",
    title: "Cockpit TMS complet",
    subtitle: "Dashboard, analyse vidéo, historique, risques, rapports et données.",
    href: "/cockpit",
    tag: "Core",
  },
  {
    key: "quantum",
    title: "Musculoskeletal Quantum Twin",
    subtitle: "Body map, stress segmentaire, fatigue, simulation et prévention.",
    href: "/quantum-twin",
    tag: "Biomechanics",
  },
  {
    key: "upload",
    title: "Analyse vidéo",
    subtitle: "Importer une vidéo, lancer l’analyse et inspecter les résultats.",
    href: "/cockpit",
    tag: "Video",
  },
  {
    key: "reports",
    title: "Rapports scientifiques",
    subtitle: "Exports PDF/JSON, standards ISO, RULA, REBA, OCRA et preuves.",
    href: "/cockpit",
    tag: "Reports",
  },
  {
    key: "prevention",
    title: "Prévention & ROI",
    subtitle: "Actions correctives, avant/après, retour sur prévention et priorisation.",
    href: "/cockpit",
    tag: "Prevention",
  },
  {
    key: "standards",
    title: "Standards ergonomiques",
    subtitle: "ISO 11228, ISO 11226, RULA, REBA, NIOSH, OWAS, OCRA.",
    href: "/cockpit",
    tag: "Standards",
  },
];

const steps = [
  { key: "home", label: "Menu principal" },
  { key: "account", label: "Accès compte" },
  { key: "sections", label: "Sections" },
  { key: "section", label: "Section active" },
];

export default function CommandCenterPage() {
  const [stepIndex, setStepIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedSection, setSelectedSection] = useState(sections[0]);

  const step = steps[stepIndex];

  const canGoBack = stepIndex > 0;
  const canGoNext = useMemo(() => {
    if (step.key === "account") {
      return email.trim().includes("@") && password.trim().length >= 4;
    }
    return stepIndex < steps.length - 1;
  }, [step.key, stepIndex, email, password]);

  function goBack() {
    setStepIndex((current) => Math.max(0, current - 1));
  }

  function goNext() {
    if (!canGoNext) return;
    setStepIndex((current) => Math.min(steps.length - 1, current + 1));
  }

  function openSection(section) {
    setSelectedSection(section);
    setStepIndex(3);
  }

  return (
    <main className="cc-page">
      <div className="ambient a" />
      <div className="ambient b" />

      <nav className="cc-topbar">
        <Link href="/" className="cc-home-link">← Accueil</Link>

        <div className="cc-steps">
          {steps.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setStepIndex(index)}
              className={index === stepIndex ? "active" : ""}
            >
              <span>{index + 1}</span>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <section className="cc-shell">
        {step.key === "home" ? (
          <div className="cc-hero">
            <p className="kicker">ERGOPULSE COMMAND CENTER · SBM TUNISIE</p>
            <h1>Menu principal</h1>
            <p>
              Démarre par l’accès compte, puis choisis une section du cockpit.
              Le parcours garde toujours les boutons Précédent et Avancée.
            </p>

            <div className="hero-actions">
              <button type="button" onClick={() => setStepIndex(1)}>
                Commencer l’accès compte →
              </button>

              <button type="button" className="ghost" onClick={() => setStepIndex(2)}>
                Voir les sections
              </button>
            </div>
          </div>
        ) : null}

        {step.key === "account" ? (
          <div className="cc-panel account-panel">
            <div>
              <p className="kicker">Étape 2 · Accès compte</p>
              <h1>Connexion opérateur</h1>
              <p>
                Entre un Gmail et un mot de passe pour accéder au hub des sections.
                Cette version est une interface locale de navigation, pas encore une authentification serveur réelle.
              </p>
            </div>

            <form
              className="login-card"
              onSubmit={(event) => {
                event.preventDefault();
                if (canGoNext) goNext();
              }}
            >
              <label>
                Gmail
                <input
                  type="email"
                  placeholder="exemple@gmail.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <label>
                Mot de passe
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>

              <button type="submit" disabled={!canGoNext}>
                Accéder aux sections
              </button>
            </form>
          </div>
        ) : null}

        {step.key === "sections" ? (
          <div className="cc-panel">
            <div className="section-head">
              <div>
                <p className="kicker">Étape 3 · Hub des sections</p>
                <h1>Choisir une section</h1>
                <p>
                  Sélectionne une zone de travail. Tu peux entrer dans une section
                  ou avancer vers la section active sélectionnée.
                </p>
              </div>

              <div className="user-card">
                <span>Compte</span>
                <strong>{email || "non connecté"}</strong>
              </div>
            </div>

            <div className="sections-grid">
              {sections.map((section) => (
                <button
                  type="button"
                  key={section.key}
                  className={selectedSection.key === section.key ? "section-card selected" : "section-card"}
                  onClick={() => setSelectedSection(section)}
                  onDoubleClick={() => openSection(section)}
                >
                  <div>
                    <span>{section.tag}</span>
                    <h2>{section.title}</h2>
                    <p>{section.subtitle}</p>
                  </div>

                  <b>Sélectionner</b>
                </button>
              ))}
            </div>

            <div className="inline-actions">
              <button type="button" onClick={() => openSection(selectedSection)}>
                Entrer dans : {selectedSection.title} →
              </button>
            </div>
          </div>
        ) : null}

        {step.key === "section" ? (
          <div className="cc-panel section-active">
            <p className="kicker">Étape 4 · Section active</p>
            <h1>{selectedSection.title}</h1>
            <p>{selectedSection.subtitle}</p>

            <div className="active-preview">
              <span>{selectedSection.tag}</span>
              <strong>{selectedSection.title}</strong>
              <p>
                Cette carte représente l’entrée dans la section. Clique sur ouvrir
                pour accéder à la vraie route de travail.
              </p>
            </div>

            <div className="hero-actions">
              <Link href={selectedSection.href} className="open-link">
                Ouvrir la section →
              </Link>

              <button type="button" className="ghost" onClick={() => setStepIndex(2)}>
                Revenir aux sections
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <footer className="cc-bottom-nav">
        <button type="button" onClick={goBack} disabled={!canGoBack}>
          ← Précédent
        </button>

        <div>
          <strong>{step.label}</strong>
          <span>{stepIndex + 1} / {steps.length}</span>
        </div>

        <button type="button" onClick={goNext} disabled={!canGoNext}>
          Avancée →
        </button>
      </footer>

      <style jsx>{`
        .cc-page {
          min-height: 100vh;
          color: white;
          position: relative;
          overflow: hidden;
          padding: 92px 28px 92px;
          background:
            radial-gradient(circle at 12% 8%, rgba(215,255,54,0.16), transparent 26%),
            radial-gradient(circle at 88% 18%, rgba(139,92,246,0.22), transparent 28%),
            linear-gradient(135deg, #050704 0%, #10150c 38%, #252020 100%);
        }

        .ambient {
          position: fixed;
          pointer-events: none;
          border-radius: 999px;
          filter: blur(90px);
          opacity: 0.8;
        }

        .ambient.a {
          width: 520px;
          height: 520px;
          left: -180px;
          top: -180px;
          background: rgba(215,255,54,0.12);
        }

        .ambient.b {
          width: 620px;
          height: 620px;
          right: -220px;
          top: 80px;
          background: rgba(139,92,246,0.15);
        }

        .cc-topbar,
        .cc-bottom-nav,
        .cc-shell {
          position: relative;
          z-index: 1;
        }

        .cc-topbar {
          position: fixed;
          top: 12px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 99;
          width: min(980px, calc(100vw - 24px));
          min-height: 54px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px;
          border-radius: 999px;
          border: 1px solid rgba(215,255,54,0.26);
          background: rgba(7,10,5,0.76);
          backdrop-filter: blur(18px);
          box-shadow: 0 14px 48px rgba(0,0,0,0.28);
        }

        .cc-home-link,
        .cc-steps button,
        .cc-bottom-nav button,
        .hero-actions button,
        .inline-actions button,
        .open-link,
        .login-card button {
          min-height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          padding: 0 14px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.055);
          color: rgba(255,255,255,0.84);
          text-decoration: none;
          font-weight: 900;
          cursor: pointer;
        }

        .cc-home-link,
        .cc-steps button.active,
        .open-link,
        .login-card button:not(:disabled) {
          color: #d7ff36;
          border-color: rgba(215,255,54,0.46);
          background: rgba(215,255,54,0.10);
        }

        .cc-steps {
          flex: 1;
          min-width: 0;
          display: flex;
          justify-content: center;
          gap: 7px;
          overflow-x: auto;
          scrollbar-width: none;
        }

        .cc-steps::-webkit-scrollbar {
          display: none;
        }

        .cc-steps button {
          min-height: 34px;
          font-size: 12px;
          flex: 0 0 auto;
        }

        .cc-steps span {
          width: 20px;
          height: 20px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          margin-right: 6px;
          background: rgba(255,255,255,0.08);
        }

        .cc-shell {
          width: min(1180px, 100%);
          margin: 0 auto;
        }

        .cc-hero,
        .cc-panel {
          border-radius: 34px;
          padding: clamp(24px, 4vw, 42px);
          border: 1px solid rgba(255,255,255,0.12);
          background:
            radial-gradient(circle at 100% 0%, rgba(215,255,54,0.10), transparent 30%),
            rgba(255,255,255,0.055);
          box-shadow: 0 24px 90px rgba(0,0,0,0.28);
          backdrop-filter: blur(18px);
        }

        .kicker {
          color: #d7ff36;
          font-size: 12px;
          font-weight: 950;
          letter-spacing: 0.10em;
          text-transform: uppercase;
        }

        h1 {
          margin: 12px 0;
          font-size: clamp(42px, 7vw, 88px);
          line-height: 0.92;
          letter-spacing: -2px;
          background: linear-gradient(90deg, #fff, #d7ff36, #8b5cf6);
          -webkit-background-clip: text;
          color: transparent;
        }

        p {
          color: rgba(255,255,255,0.68);
          line-height: 1.7;
        }

        .hero-actions,
        .inline-actions {
          margin-top: 24px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .ghost {
          color: rgba(255,255,255,0.82) !important;
          border-color: rgba(255,255,255,0.14) !important;
          background: rgba(255,255,255,0.04) !important;
        }

        .account-panel {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
          gap: 24px;
          align-items: center;
        }

        .login-card {
          border-radius: 28px;
          padding: 20px;
          background: rgba(0,0,0,0.18);
          border: 1px solid rgba(255,255,255,0.12);
          display: grid;
          gap: 14px;
        }

        .login-card label {
          display: grid;
          gap: 7px;
          color: rgba(255,255,255,0.72);
          font-size: 13px;
          font-weight: 800;
        }

        .login-card input {
          min-height: 46px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.14);
          background: rgba(255,255,255,0.06);
          color: white;
          padding: 0 14px;
          outline: none;
        }

        .login-card input:focus {
          border-color: rgba(215,255,54,0.54);
        }

        .login-card button:disabled,
        .cc-bottom-nav button:disabled {
          opacity: 0.38;
          cursor: not-allowed;
        }

        .section-head {
          display: flex;
          justify-content: space-between;
          gap: 18px;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .user-card {
          min-width: 220px;
          border-radius: 22px;
          padding: 16px;
          background: rgba(0,0,0,0.18);
          border: 1px solid rgba(255,255,255,0.10);
        }

        .user-card span {
          color: rgba(255,255,255,0.55);
          font-size: 12px;
        }

        .user-card strong {
          display: block;
          margin-top: 6px;
          color: #d7ff36;
          word-break: break-all;
        }

        .sections-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .section-card {
          min-height: 190px;
          border-radius: 26px;
          padding: 18px;
          text-align: left;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: white;
          background: rgba(255,255,255,0.045);
          border: 1px solid rgba(255,255,255,0.12);
          cursor: pointer;
        }

        .section-card.selected {
          border-color: rgba(215,255,54,0.56);
          background: rgba(215,255,54,0.09);
        }

        .section-card span,
        .active-preview span {
          color: #d7ff36;
          font-size: 12px;
          font-weight: 950;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .section-card h2 {
          margin: 10px 0 0;
          font-size: 24px;
        }

        .section-card b {
          color: #d7ff36;
        }

        .active-preview {
          margin-top: 22px;
          border-radius: 28px;
          padding: 22px;
          background: rgba(0,0,0,0.18);
          border: 1px solid rgba(215,255,54,0.24);
        }

        .active-preview strong {
          display: block;
          margin-top: 10px;
          font-size: 26px;
        }

        .cc-bottom-nav {
          position: fixed;
          left: 50%;
          bottom: 14px;
          transform: translateX(-50%);
          width: min(720px, calc(100vw - 24px));
          min-height: 58px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px;
          border-radius: 999px;
          border: 1px solid rgba(215,255,54,0.26);
          background: rgba(7,10,5,0.78);
          backdrop-filter: blur(18px);
          box-shadow: 0 -14px 48px rgba(0,0,0,0.22);
        }

        .cc-bottom-nav div {
          display: grid;
          text-align: center;
          min-width: 0;
        }

        .cc-bottom-nav strong {
          font-size: 12px;
          color: white;
        }

        .cc-bottom-nav span {
          font-size: 11px;
          color: rgba(255,255,255,0.52);
        }

        @media (max-width: 860px) {
          .cc-page {
            padding: 86px 14px 88px;
          }

          .cc-topbar {
            width: calc(100vw - 16px);
            justify-content: flex-start;
            overflow-x: auto;
          }

          .cc-home-link {
            flex: 0 0 auto;
          }

          .account-panel,
          .sections-grid {
            grid-template-columns: 1fr;
          }

          .section-head {
            display: grid;
          }

          .user-card {
            min-width: 0;
          }

          .cc-bottom-nav {
            width: calc(100vw - 16px);
          }

          .cc-bottom-nav div {
            display: none;
          }

          .cc-bottom-nav button {
            flex: 1;
          }
        }
      `}</style>
    </main>
  );
}
