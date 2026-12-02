"use client";

import React, { useEffect, useState } from "react";

const AUTH_KEY = "ergoai_tms_auth_ok";

export default function AuthAccessGate() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAllowed, setIsAllowed] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(AUTH_KEY) : null;
    setIsAllowed(saved === "true");
  }, []);

  function login() {
    if (!email.trim()) {
      setMessage("Ajoute ton Gmail pour entrer.");
      return;
    }

    if (!password.trim()) {
      setMessage("Ajoute ton mot de passe pour entrer.");
      return;
    }

    localStorage.setItem(AUTH_KEY, "true");
    setIsAllowed(true);
    setMessage("Connexion validée. Accès aux sections activé.");
  }

  function demo() {
    localStorage.setItem(AUTH_KEY, "true");
    setIsAllowed(true);
    setMessage("Mode démo activé. Accès temporaire aux sections.");
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    setIsAllowed(false);
    setEmail("");
    setPassword("");
    setMessage("Session verrouillée.");
  }

  return (
    <section
      data-auth-access-gate="true"
      style={{
        margin: "12px 12px 18px",
        padding: 14,
        borderRadius: 22,
        border: isAllowed
          ? "1px solid rgba(93,255,154,.35)"
          : "1px solid rgba(214,255,64,.32)",
        background: isAllowed
          ? "linear-gradient(135deg, rgba(93,255,154,.11), rgba(255,255,255,.045))"
          : "linear-gradient(135deg, rgba(214,255,64,.12), rgba(255,255,255,.045))",
        boxShadow: "0 18px 50px rgba(0,0,0,.22)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 10,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: ".08em",
              textTransform: "uppercase",
              color: isAllowed ? "#5dff9a" : "#d6ff40",
            }}
          >
            ACCÈS COMPTE
          </div>

          <div
            style={{
              marginTop: 4,
              fontSize: 18,
              fontWeight: 900,
              color: "#f8ffe9",
            }}
          >
            {isAllowed ? "Session active" : "Connexion"}
          </div>

          <div
            style={{
              marginTop: 3,
              color: "rgba(248,255,233,.68)",
              fontSize: 12,
              lineHeight: 1.45,
            }}
          >
            {isAllowed
              ? "Tu peux maintenant accéder aux sections du cockpit."
              : "Connecte-toi pour accéder au hub des sections."}
          </div>
        </div>

        <div
          style={{
            padding: "7px 10px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,.14)",
            color: isAllowed ? "#5dff9a" : "#ffcc66",
            fontSize: 12,
            fontWeight: 900,
          }}
        >
          {isAllowed ? "Déverrouillé" : "Verrouillé"}
        </div>
      </div>

      {!isAllowed ? (
        <>
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 10,
            }}
          >
            {["login", "create", "forgot"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                style={{
                  border: "1px solid rgba(255,255,255,.14)",
                  background:
                    mode === item ? "rgba(214,255,64,.18)" : "rgba(255,255,255,.055)",
                  color: mode === item ? "#d6ff40" : "rgba(248,255,233,.78)",
                  borderRadius: 12,
                  padding: "8px 10px",
                  fontWeight: 850,
                  cursor: "pointer",
                }}
              >
                {item === "login" && "Connexion"}
                {item === "create" && "Créer compte"}
                {item === "forgot" && "Oublié"}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
            }}
          >
            <label style={labelStyle}>
              Gmail
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemple@gmail.com"
                style={inputStyle}
              />
            </label>

            <label style={labelStyle}>
              Mot de passe
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                type="password"
                style={inputStyle}
              />
            </label>
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginTop: 12,
            }}
          >
            <button type="button" onClick={login} style={primaryButton}>
              Entrer dans les sections →
            </button>

            <button type="button" onClick={demo} style={secondaryButton}>
              Mode démo rapide
            </button>
          </div>
        </>
      ) : (
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <div
            style={{
              color: "rgba(248,255,233,.72)",
              fontSize: 13,
            }}
          >
            Session locale · Compte autorisé
          </div>

          <button type="button" onClick={logout} style={secondaryButton}>
            Verrouiller
          </button>
        </div>
      )}

      {message ? (
        <div
          style={{
            marginTop: 10,
            color: isAllowed ? "#5dff9a" : "#ffcc66",
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          {message}
        </div>
      ) : null}
    </section>
  );
}

const labelStyle = {
  display: "grid",
  gap: 6,
  color: "rgba(248,255,233,.72)",
  fontSize: 12,
  fontWeight: 800,
};

const inputStyle = {
  width: "100%",
  border: "1px solid rgba(255,255,255,.14)",
  background: "rgba(0,0,0,.22)",
  color: "#f8ffe9",
  borderRadius: 13,
  padding: "10px 11px",
  outline: "none",
};

const primaryButton = {
  border: "1px solid rgba(214,255,64,.55)",
  background: "linear-gradient(135deg, #d6ff40, #8cffbd)",
  color: "#08110c",
  borderRadius: 14,
  padding: "10px 13px",
  fontWeight: 950,
  cursor: "pointer",
};

const secondaryButton = {
  border: "1px solid rgba(255,255,255,.14)",
  background: "rgba(255,255,255,.075)",
  color: "#f8ffe9",
  borderRadius: 14,
  padding: "10px 13px",
  fontWeight: 850,
  cursor: "pointer",
};
