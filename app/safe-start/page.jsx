"use client";

import Link from "next/link";
import { useState } from "react";

const sections = [
  { title: "Cockpit complet", href: "/cockpit", desc: "Dashboard, vidéo, historique, diagnostic et rapports." },
  { title: "Quantum Twin", href: "/quantum-twin", desc: "Body map, fatigue, segments et simulation ergonomique." },
  { title: "Upload vidéo", href: "/upload", desc: "Importer une vidéo et préparer l’analyse." },
  { title: "Reports", href: "/reports", desc: "Rapports, exports et preuves scientifiques." },
];

export default function SafeStartPage() {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const canNext = step !== 1 || (email.includes("@") && password.length >= 4);

  function next() {
    if (!canNext) return;
    setStep((v) => Math.min(3, v + 1));
  }

  function prev() {
    setStep((v) => Math.max(0, v - 1));
  }

  return (
    <main className="page">
      <div className="top">
        <button onClick={prev} disabled={step === 0}>← Précédent</button>
        <strong>ErgoPulse Safe Start</strong>
        <button onClick={next} disabled={!canNext || step === 3}>Avancée →</button>
      </div>

      {step === 0 && (
        <section className="panel">
          <p className="tag">Étape 1</p>
          <h1>Menu principal</h1>
          <p>Bienvenue. Commence par l’accès compte, puis choisis une section.</p>
          <button className="mainBtn" onClick={() => setStep(1)}>Commencer →</button>
        </section>
      )}

      {step === 1 && (
        <section className="panel split">
          <div>
            <p className="tag">Étape 2</p>
            <h1>Accès compte</h1>
            <p>Entre Gmail et mot de passe pour continuer.</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); next(); }} className="login">
            <label>
              Gmail
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="exemple@gmail.com" />
            </label>

            <label>
              Mot de passe
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </label>

            <button disabled={!canNext}>Accéder aux sections</button>
          </form>
        </section>
      )}

      {step === 2 && (
        <section className="panel">
          <p className="tag">Étape 3</p>
          <h1>Sections</h1>
          <p>Choisis la section où tu veux entrer.</p>

          <div className="grid">
            {sections.map((s) => (
              <Link href={s.href} className="card" key={s.title}>
                <h2>{s.title}</h2>
                <p>{s.desc}</p>
                <b>Entrer →</b>
              </Link>
            ))}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="panel">
          <p className="tag">Étape 4</p>
          <h1>Navigation rapide</h1>
          <p>Tu peux revenir au menu ou ouvrir directement une section.</p>

          <div className="grid">
            <Link href="/" className="card"><h2>Accueil</h2><p>Retour à la page principale.</p><b>Ouvrir →</b></Link>
            <Link href="/cockpit" className="card"><h2>Cockpit</h2><p>Ouvrir le cockpit complet.</p><b>Ouvrir →</b></Link>
            <Link href="/quantum-twin" className="card"><h2>Quantum Twin</h2><p>Ouvrir la page biomécanique.</p><b>Ouvrir →</b></Link>
          </div>
        </section>
      )}

      <style jsx>{`
        .page {
          min-height: 100vh;
          padding: 96px 28px 28px;
          color: white;
          background:
            radial-gradient(circle at 15% 10%, rgba(215,255,54,.16), transparent 28%),
            radial-gradient(circle at 85% 15%, rgba(139,92,246,.22), transparent 30%),
            linear-gradient(135deg, #050704, #10150c 45%, #252020);
        }

        .top {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          width: min(760px, calc(100vw - 24px));
          min-height: 56px;
          border-radius: 999px;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          background: rgba(6,10,4,.86);
          border: 1px solid rgba(215,255,54,.32);
          backdrop-filter: blur(18px);
          z-index: 9999;
        }

        .top button,
        .mainBtn,
        .login button {
          border: 1px solid rgba(215,255,54,.45);
          background: rgba(215,255,54,.10);
          color: #d7ff36;
          border-radius: 999px;
          min-height: 38px;
          padding: 0 16px;
          font-weight: 900;
          cursor: pointer;
        }

        button:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        .top strong {
          font-size: 13px;
          color: rgba(255,255,255,.85);
          text-align: center;
        }

        .panel {
          width: min(1120px, 100%);
          margin: 0 auto;
          border-radius: 34px;
          padding: clamp(24px, 4vw, 46px);
          background: rgba(255,255,255,.055);
          border: 1px solid rgba(255,255,255,.12);
          box-shadow: 0 24px 90px rgba(0,0,0,.30);
          backdrop-filter: blur(18px);
        }

        .split {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
          gap: 24px;
          align-items: center;
        }

        .tag {
          color: #d7ff36;
          font-size: 12px;
          font-weight: 950;
          letter-spacing: .12em;
          text-transform: uppercase;
        }

        h1 {
          margin: 12px 0;
          font-size: clamp(46px, 8vw, 96px);
          line-height: .9;
          background: linear-gradient(90deg, #fff, #d7ff36, #8b5cf6);
          -webkit-background-clip: text;
          color: transparent;
        }

        p {
          color: rgba(255,255,255,.68);
          line-height: 1.7;
        }

        .login {
          display: grid;
          gap: 14px;
          border-radius: 26px;
          padding: 20px;
          background: rgba(0,0,0,.20);
          border: 1px solid rgba(255,255,255,.12);
        }

        label {
          display: grid;
          gap: 7px;
          color: rgba(255,255,255,.72);
          font-weight: 800;
          font-size: 13px;
        }

        input {
          min-height: 46px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          color: white;
          padding: 0 14px;
          outline: none;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-top: 24px;
        }

        .card {
          min-height: 180px;
          border-radius: 26px;
          padding: 20px;
          text-decoration: none;
          color: white;
          background: rgba(255,255,255,.045);
          border: 1px solid rgba(255,255,255,.12);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .card:hover {
          border-color: rgba(215,255,54,.55);
          background: rgba(215,255,54,.08);
        }

        .card h2 {
          margin: 0;
        }

        .card b {
          color: #d7ff36;
        }

        @media (max-width: 760px) {
          .page {
            padding: 88px 14px 18px;
          }

          .split,
          .grid {
            grid-template-columns: 1fr;
          }

          .top strong {
            display: none;
          }

          .top button {
            flex: 1;
            font-size: 12px;
            padding: 0 10px;
          }
        }
      `}</style>
    </main>
  );
}
