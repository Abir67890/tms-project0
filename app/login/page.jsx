"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [notice, setNotice] = useState("");

  const emailOk = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), [email]);
  const passOk = password.trim().length >= 4;
  const confirmOk = mode !== "create" || confirm === password;

  const valid = mode === "forgot"
    ? emailOk
    : emailOk && passOk && confirmOk;

  function saveSession(nextEmail) {
    localStorage.setItem("ergo_session", JSON.stringify({
      email: nextEmail,
      role: "operator",
      createdAt: new Date().toISOString(),
    }));
    router.push("/sections");
  }

  function submit(event) {
    event.preventDefault();
    setTouched(true);
    setNotice("");

    if (!valid) return;

    if (mode === "forgot") {
      setNotice("Un lien de réinitialisation fictif a été préparé pour ce prototype.");
      return;
    }

    if (mode === "create") {
      localStorage.setItem("ergo_account", JSON.stringify({
        email: email.trim(),
        password,
        createdAt: new Date().toISOString(),
      }));
      saveSession(email.trim());
      return;
    }

    const accountRaw = localStorage.getItem("ergo_account");
    if (accountRaw) {
      try {
        const account = JSON.parse(accountRaw);
        if (account.email === email.trim() && account.password !== password) {
          setNotice("Mot de passe incorrect pour ce compte local.");
          return;
        }
      } catch {}
    }

    saveSession(email.trim());
  }

  function demo() {
    localStorage.setItem("ergo_account", JSON.stringify({
      email: "abir@gmail.com",
      password: "1234",
      createdAt: new Date().toISOString(),
    }));
    saveSession("abir@gmail.com");
  }

  const title = mode === "create" ? "Créer compte" : mode === "forgot" ? "Récupération" : "Connexion";
  const subtitle = mode === "create"
    ? "Crée un compte local pour ton prototype ErgoPulse."
    : mode === "forgot"
      ? "Entre ton email pour simuler une récupération de mot de passe."
      : "Connecte-toi pour accéder au hub des sections.";

  return (
    <main className="login-page">
      <section className="login-card">
        <Link href="/" className="back">← Menu principal</Link>

        <div className="brand">
          <div className="mark">EP</div>
          <div>
            <p className="kicker">ACCÈS COMPTE</p>
            <h1>{title}</h1>
          </div>
        </div>

        <p className="intro">{subtitle}</p>

        <div className="mode-tabs">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setNotice(""); }}>
            Connexion
          </button>
          <button type="button" className={mode === "create" ? "active" : ""} onClick={() => { setMode("create"); setNotice(""); }}>
            Créer compte
          </button>
          <button type="button" className={mode === "forgot" ? "active" : ""} onClick={() => { setMode("forgot"); setNotice(""); }}>
            Oublié
          </button>
        </div>

        <form className="form" onSubmit={submit}>
          <label>
            <span>Gmail</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="exemple@gmail.com"
              autoComplete="email"
            />
            {touched && !emailOk ? <small>Adresse email invalide.</small> : null}
          </label>

          {mode !== "forgot" ? (
            <label>
              <span>Mot de passe</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="minimum 4 caractères"
                autoComplete={mode === "create" ? "new-password" : "current-password"}
              />
              {touched && !passOk ? <small>Minimum 4 caractères.</small> : null}
            </label>
          ) : null}

          {mode === "create" ? (
            <label>
              <span>Confirmer mot de passe</span>
              <input
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                placeholder="répéter le mot de passe"
                autoComplete="new-password"
              />
              {touched && !confirmOk ? <small>Les mots de passe ne correspondent pas.</small> : null}
            </label>
          ) : null}

          {notice ? <div className="notice">{notice}</div> : null}

          <button type="submit" className={valid ? "ready" : ""}>
            {mode === "create"
              ? "Créer et entrer →"
              : mode === "forgot"
                ? "Simuler récupération"
                : valid
                  ? "Entrer dans les sections →"
                  : "Complète les champs"}
          </button>

          <button type="button" className="demo" onClick={demo}>
            Mode démo rapide
          </button>
        </form>

        <div className="trust">
          <div><span>Session</span><b>Locale</b></div>
          <div><span>Compte</span><b>Créer / oublier / entrer</b></div>
        </div>
      </section>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 88px 22px 28px;
          color: white;
          background:
            radial-gradient(circle at 12% 8%, rgba(215,255,54,.16), transparent 28%),
            radial-gradient(circle at 88% 16%, rgba(139,92,246,.22), transparent 28%),
            linear-gradient(135deg, #050704 0%, #10150c 42%, #242020 100%);
        }

        .login-card {
          position: relative;
          width: min(560px, 100%);
          border-radius: 36px;
          padding: clamp(24px, 4vw, 34px);
          background:
            radial-gradient(circle at 100% 0%, rgba(215,255,54,.10), transparent 32%),
            rgba(255,255,255,.055);
          border: 1px solid rgba(255,255,255,.12);
          box-shadow: 0 34px 120px rgba(0,0,0,.38);
          backdrop-filter: blur(22px);
          animation: enter .35s ease both;
        }

        .back {
          position: absolute;
          left: 0;
          top: -58px;
          min-height: 40px;
          display: inline-flex;
          align-items: center;
          border-radius: 999px;
          padding: 0 15px;
          text-decoration: none;
          color: rgba(255,255,255,.82);
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.045);
          backdrop-filter: blur(14px);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .mark {
          width: 64px;
          height: 64px;
          border-radius: 22px;
          display: grid;
          place-items: center;
          color: #10150c;
          background: #d7ff36;
          font-weight: 950;
          box-shadow: 0 22px 70px rgba(215,255,54,.22);
          flex: 0 0 auto;
        }

        .kicker {
          margin: 0;
          color: #d7ff36;
          font-size: 12px;
          font-weight: 950;
          letter-spacing: .12em;
        }

        h1 {
          margin: 5px 0 0;
          font-size: clamp(42px, 7vw, 66px);
          line-height: .92;
          background: linear-gradient(90deg, #fff, #d7ff36, #8b5cf6);
          -webkit-background-clip: text;
          color: transparent;
        }

        .intro {
          margin: 18px 0 0;
          color: rgba(255,255,255,.68);
          line-height: 1.7;
          font-size: 15px;
        }

        .mode-tabs {
          margin-top: 18px;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          padding: 6px;
          border-radius: 20px;
          background: rgba(0,0,0,.16);
          border: 1px solid rgba(255,255,255,.08);
        }

        .mode-tabs button {
          min-height: 38px;
          border-radius: 15px;
          border: 0;
          color: rgba(255,255,255,.66);
          background: transparent;
          font-weight: 900;
          cursor: pointer;
        }

        .mode-tabs button.active {
          color: #10150c;
          background: #d7ff36;
        }

        .form {
          margin-top: 18px;
          display: grid;
          gap: 14px;
        }

        label {
          display: grid;
          gap: 8px;
        }

        label span {
          color: rgba(255,255,255,.72);
          font-size: 13px;
          font-weight: 850;
        }

        input {
          min-height: 50px;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          color: white;
          padding: 0 15px;
          outline: none;
          font-size: 15px;
        }

        input:focus {
          border-color: rgba(215,255,54,.58);
          box-shadow: 0 0 0 4px rgba(215,255,54,.08);
        }

        small {
          color: #ff8a8a;
          font-size: 12px;
        }

        .notice {
          border-radius: 16px;
          padding: 12px;
          color: #d7ff36;
          background: rgba(215,255,54,.08);
          border: 1px solid rgba(215,255,54,.22);
          font-size: 13px;
          line-height: 1.5;
        }

        .form > button {
          min-height: 50px;
          border: none;
          border-radius: 18px;
          color: rgba(255,255,255,.62);
          background: rgba(255,255,255,.08);
          font-weight: 950;
          cursor: pointer;
          transition: .18s ease;
        }

        .form > button.ready {
          color: #10150c;
          background: #d7ff36;
        }

        .form > button.demo {
          color: #d7ff36;
          border: 1px solid rgba(215,255,54,.30);
          background: rgba(215,255,54,.08);
        }

        .form > button:hover {
          transform: translateY(-3px);
        }

        .trust {
          margin-top: 18px;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .trust div {
          border-radius: 18px;
          padding: 12px;
          background: rgba(0,0,0,.16);
          border: 1px solid rgba(255,255,255,.10);
        }

        .trust span {
          display: block;
          color: rgba(255,255,255,.52);
          font-size: 12px;
        }

        .trust b {
          display: block;
          margin-top: 5px;
          color: #d7ff36;
          font-size: 13px;
        }

        @keyframes enter {
          from { opacity: 0; transform: translateY(14px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 520px) {
          .brand {
            align-items: flex-start;
          }

          .trust {
            grid-template-columns: 1fr;
          }

          .mode-tabs {
            grid-template-columns: 1fr;
          }

          .back {
            position: static;
            width: fit-content;
            margin-bottom: 16px;
          }
        }
      `}</style>
    </main>
  );
}
