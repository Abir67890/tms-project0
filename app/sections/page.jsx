"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const sections = [
  { title: "Cockpit TMS complet", href: "/smart-ergonomie-sbm", desc: "Dashboard, vidéo, historique, diagnostic et rapports.", tag: "Core", icon: "?", type: "Analyse" },
  { title: "Quantum Twin", href: "/quantum-twin", desc: "Body map, segment exposure, fatigue stress et simulation.", tag: "Biomechanics", icon: "?", type: "Simulation" },
  { title: "Upload vidéo", href: "/upload", desc: "Importer une vidéo pour l’analyse.", tag: "Video", icon: "?", type: "Analyse" },
  { title: "Reports", href: "/reports", desc: "Exports PDF, JSON et preuves scientifiques.", tag: "Reports", icon: "?", type: "Reporting" },
];

const filters = ["Tous", "Analyse", "Simulation", "Reporting"];

export default function SectionsPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Tous");

  useEffect(() => {
    const raw = localStorage.getItem("ergo_session");
    if (!raw) {
      router.replace("/login");
      return;
    }

    try {
      const session = JSON.parse(raw);
      setEmail(session.email || "");
    } catch {
      setEmail("");
    }

    setReady(true);
  }, [router]);

  const visible = useMemo(() => {
    return sections.filter((section) => {
      const matchFilter = filter === "Tous" || section.type === filter;
      const text = `${section.title} ${section.desc} ${section.tag}`.toLowerCase();
      const matchQuery = text.includes(query.toLowerCase());
      return matchFilter && matchQuery;
    });
  }, [filter, query]);

  function logout() {
    localStorage.removeItem("ergo_session");
    router.push("/");
  }

  function goBack() {
    router.push("/login");
  }

  if (!ready) {
    return (
      <main className="loading">
        Vérification de la session...
        <style jsx>{`
          .loading {
            min-height: 100vh;
            display: grid;
            place-items: center;
            color: white;
            background: #050704;
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="sections-page">
      <header className="sections-nav">
        <button type="button" onClick={goBack} className="nav-btn">
          ? Retour connexion
        </button>

        <Link href="/" className="nav-btn menu">
          ¦ Menu principal
        </Link>

        <div className="account-chip">
          <span>Compte actif</span>
          <strong>{email || "Invité"}</strong>
        </div>

        <button type="button" onClick={logout} className="nav-btn danger">
          Déconnexion
        </button>
      </header>

      <section className="hero">
        <p className="kicker">HUB DES SECTIONS</p>
        <h1>Choisir une section</h1>
        <p>
          Bonjour {email || "Abir"}. Tu peux revenir à la connexion, au menu principal,
          ou entrer dans un espace de travail.
        </p>
      </section>

      <section className="toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher une section..."
        />

        <div className="filters">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="grid">
        {visible.map((s) => (
          <Link href={s.href} className="card" key={s.title}>
            <div className="icon">{s.icon}</div>
            <span>{s.tag}</span>
            <h2>{s.title}</h2>
            <p>{s.desc}</p>
            <b>Entrer ?</b>
          </Link>
        ))}
      </section>

      <style jsx>{`
        .sections-page {
          min-height: 100vh;
          padding: 110px 28px 32px;
          color: white;
          background:
            radial-gradient(circle at 12% 8%, rgba(215,255,54,.16), transparent 28%),
            radial-gradient(circle at 88% 16%, rgba(139,92,246,.22), transparent 28%),
            linear-gradient(135deg, #050704 0%, #10150c 42%, #242020 100%);
        }

        .sections-nav {
          position: fixed;
          top: 18px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 999999;
          width: min(1120px, calc(100vw - 24px));
          min-height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 9px;
          border-radius: 26px;
          background: rgba(7, 10, 5, 0.82);
          border: 1px solid rgba(215,255,54,.24);
          box-shadow: 0 18px 70px rgba(0,0,0,.34);
          backdrop-filter: blur(18px);
        }

        .nav-btn {
          min-height: 42px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          padding: 0 15px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.055);
          color: rgba(255,255,255,.86);
          text-decoration: none;
          font-size: 12px;
          font-weight: 950;
          cursor: pointer;
          white-space: nowrap;
          transition: .16s ease;
        }

        .nav-btn:hover {
          transform: translateY(-1px);
          border-color: rgba(215,255,54,.50);
          color: #d7ff36;
        }

        .nav-btn.menu {
          color: #10150c;
          background: #d7ff36;
          border-color: #d7ff36;
        }

        .nav-btn.danger {
          color: #ffb4b4;
          border-color: rgba(255, 120, 120, .25);
        }

        .account-chip {
          min-width: 0;
          flex: 1;
          display: grid;
          text-align: center;
          padding: 0 10px;
        }

        .account-chip span {
          color: rgba(255,255,255,.50);
          font-size: 11px;
        }

        .account-chip strong {
          color: #d7ff36;
          font-size: 13px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .hero,
        .toolbar,
        .grid {
          width: min(1120px, 100%);
          margin-left: auto;
          margin-right: auto;
        }

        .kicker {
          color: #d7ff36;
          font-size: 12px;
          font-weight: 950;
          letter-spacing: .12em;
        }

        h1 {
          margin: 12px 0;
          font-size: clamp(48px, 8vw, 96px);
          line-height: .9;
          background: linear-gradient(90deg, #fff, #d7ff36, #8b5cf6);
          -webkit-background-clip: text;
          color: transparent;
        }

        .hero p {
          max-width: 760px;
          color: rgba(255,255,255,.68);
          line-height: 1.7;
        }

        .toolbar {
          margin-top: 22px;
          margin-bottom: 18px;
          display: grid;
          grid-template-columns: minmax(260px, 1fr) auto;
          gap: 12px;
          align-items: center;
        }

        .toolbar input {
          min-height: 46px;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.055);
          color: white;
          padding: 0 15px;
          outline: none;
        }

        .toolbar input:focus {
          border-color: rgba(215,255,54,.48);
        }

        .filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .filters button {
          min-height: 38px;
          border-radius: 999px;
          padding: 0 13px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.045);
          color: rgba(255,255,255,.72);
          font-weight: 900;
          cursor: pointer;
        }

        .filters button.active {
          color: #10150c;
          background: #d7ff36;
          border-color: #d7ff36;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .card {
          min-height: 245px;
          border-radius: 34px;
          padding: 22px;
          text-decoration: none;
          color: white;
          background:
            radial-gradient(circle at 100% 0%, rgba(215,255,54,.10), transparent 30%),
            rgba(255,255,255,.055);
          border: 1px solid rgba(255,255,255,.12);
          box-shadow: 0 24px 90px rgba(0,0,0,.24);
          backdrop-filter: blur(18px);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: .18s ease;
        }

        .card:hover {
          transform: translateY(-5px) scale(1.01);
          border-color: rgba(215,255,54,.52);
          background: rgba(215,255,54,.08);
        }

        .icon {
          width: 56px;
          height: 56px;
          border-radius: 20px;
          display: grid;
          place-items: center;
          color: #d7ff36;
          background: rgba(215,255,54,.10);
          border: 1px solid rgba(215,255,54,.22);
          font-size: 28px;
        }

        .card span,
        .card b {
          color: #d7ff36;
          font-weight: 950;
        }

        .card h2 {
          margin: 12px 0 0;
          font-size: 30px;
        }

        .card p {
          color: rgba(255,255,255,.66);
          line-height: 1.6;
        }

        @media (max-width: 860px) {
          .sections-page {
            padding: 180px 16px 28px;
          }

          .sections-nav {
            top: 10px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            border-radius: 22px;
          }

          .account-chip {
            grid-column: 1 / -1;
            order: -1;
            text-align: left;
          }

          .toolbar {
            grid-template-columns: 1fr;
          }

          .filters {
            justify-content: flex-start;
          }

          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}


