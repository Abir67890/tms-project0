"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const C = {
  bg: "rgba(5, 7, 11, 0.92)",
  panel: "rgba(10, 15, 25, 0.94)",
  soft: "rgba(255,255,255,0.06)",
  line: "rgba(255,255,255,0.14)",
  text: "#EEF5FF",
  muted: "#9FB0C7",
  accent: "#C7FF2E",
  cyan: "#58E6FF",
  green: "#00FF88",
  orange: "#FF8A3D",
  red: "#FF1744",
  violet: "#B28CFF"
};

const SECTIONS = [
  {
    group: "Ergonomie intelligente",
    items: [
      {
        href: "/smart-ergonomie-sbm",
        title: "Smart Ergonomie SBM",
        subtitle: "AST · Prescrit/Réel · RULA/REBA",
        detail:
          "Analyse mesurable des sous-tâches : secondes, écarts prescrit/réel, performance, fatigue, dérive opératoire et priorités TMS.",
        tag: "TMS",
        score: 86,
        color: C.cyan
      }
    ]
  },
  {
    group: "Rapports & gouvernance",
    items: [
      {
        href: "/quality-governance-intelligence",
        title: "Quality Governance Intelligence",
        subtitle: "Stakeholders, CCB, EVM, PMBOK 8",
        tag: "BI",
        color: C.cyan
      },
      {
        href: "/quality",
        title: "Qualité unifiée",
        subtitle: "Cockpit · Gouvernance · Rapports",
        detail:
          "Point d'entrée unique pour le cockpit qualité, la gouvernance, les rapports, le QRQC et les actions correctives.",
        tag: "QRQC",
        score: 78,
        color: C.green
      }
    ]
  },
  {
    group: "Terrain & collecte",
    items: [
      {
        href: "/questionnaire",
        title: "Questionnaires opérateurs",
        subtitle: "TMS · RPS · Environnement",
        detail:
          "Collecte terrain des douleurs, expositions, perception de charge, facteurs Karasek/Nordic et conditions environnementales.",
        tag: "Collecte",
        score: 70,
        color: C.orange
      }
    ]
  },
  {
    group: "Vidéo, AR Ergonomics & TMS",
    items: [
      {
        href: "/video-tms-analysis",
        title: "Upload vidéo TMS",
        subtitle: "Analyse vidéo terrain, overlay, export JSON/CSV",
        tag: "VIDEO",
        color: C.orange
      },
      {
        href: "/webar-tms",
        title: "AR Ergonomics TMS Analyzer",
        subtitle: "Caméra live, pose, angles, alarmes",
        tag: "LIVE",
        color: C.red
      },
      {
        href: "/ar-ergonomics",
        title: "AR Ergonomics multi-input",
        subtitle: "Caméra, Canon, vidéo, image, capteurs",
        tag: "AR",
        color: C.violet
      }
    ]
  },
  {
    group: "Environnement & cartographie",
    items: [
      {
        href: "/env-risk-cartography",
        title: "Cartographie ambiances",
        subtitle: "Ambiances industrielles, aménagements, recommandations",
        tag: "MAP",
        color: C.accent
      },
      {
        href: "/tms-multisource-env",
        title: "Multi-source environnement",
        subtitle: "Caméras, image, mesures environnement, PDF",
        tag: "ENV",
        color: C.cyan
      }
    ]
  }
];

export default function ErgoAISectionsMenuBridge() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const flat = useMemo(() => SECTIONS.flatMap((g) => g.items), []);
  const active = flat.find((item) => pathname === item.href);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed",
          right: 18,
          bottom: 18,
          zIndex: 999999,
          minWidth: 210,
          border: `1px solid ${open ? C.accent : C.line}`,
          borderRadius: 22,
          padding: "12px 14px",
          background: open
            ? "linear-gradient(135deg, rgba(199,255,46,0.20), rgba(88,230,255,0.10))"
            : C.bg,
          color: C.text,
          boxShadow: "0 22px 70px rgba(0,0,0,0.42)",
          backdropFilter: "blur(18px)",
          cursor: "pointer",
          textAlign: "left"
        }}
      >
        <div
          style={{
            color: C.accent,
            fontSize: 11,
            fontWeight: 950,
            letterSpacing: 1.2,
            textTransform: "uppercase"
          }}
        >
          ErgoAI Sections
        </div>

        <div
          style={{
            marginTop: 4,
            fontSize: 13,
            fontWeight: 900,
            lineHeight: 1.25
          }}
        >
          {active ? active.title : "Menu modules avancés"}
        </div>
      </button>

      {open ? (
        <aside
          style={{
            position: "fixed",
            right: 18,
            bottom: 82,
            zIndex: 999998,
            width: "min(440px, calc(100vw - 36px))",
            maxHeight: "min(720px, calc(100vh - 110px))",
            overflow: "auto",
            border: `1px solid ${C.line}`,
            borderRadius: 28,
            padding: 16,
            background:
              "radial-gradient(circle at top left, rgba(199,255,46,0.13), transparent 32%), radial-gradient(circle at top right, rgba(88,230,255,0.12), transparent 30%), rgba(8,12,18,0.96)",
            color: C.text,
            boxShadow: "0 30px 100px rgba(0,0,0,0.48)",
            backdropFilter: "blur(22px)"
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "center",
              marginBottom: 12
            }}
          >
            <div>
              <div
                style={{
                  color: C.accent,
                  fontSize: 12,
                  fontWeight: 950,
                  letterSpacing: 1.4,
                  textTransform: "uppercase"
                }}
              >
                Navigation avancée
              </div>
              <h3 style={{ margin: "5px 0 0", fontSize: 20 }}>
                Modules ErgoAI TMS
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                border: `1px solid ${C.line}`,
                background: C.soft,
                color: C.text,
                cursor: "pointer",
                fontWeight: 950
              }}
            >
              ×
            </button>
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            {SECTIONS.map((group) => (
              <section key={group.group}>
                <div
                  style={{
                    color: C.muted,
                    fontSize: 11,
                    fontWeight: 900,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    marginBottom: 8
                  }}
                >
                  {group.group}
                </div>

                <div style={{ display: "grid", gap: 8 }}>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        style={{
                          textDecoration: "none",
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 12,
                          alignItems: "center",
                          border: isActive
                            ? `2px solid ${item.color}`
                            : `1px solid ${C.line}`,
                          borderRadius: 18,
                          padding: 12,
                          background: isActive
                            ? "rgba(199,255,46,0.12)"
                            : "rgba(255,255,255,0.045)",
                          color: C.text
                        }}
                      >
                        <div>
                          <strong style={{ display: "block", fontSize: 14 }}>
                            {item.title}
                          </strong>
                          <span
                            style={{
                              display: "block",
                              color: C.muted,
                              fontSize: 12,
                              lineHeight: 1.35,
                              marginTop: 3
                            }}
                          >
                            {item.subtitle}
                          </span>
                          {item.detail ? (
                            <span
                              style={{
                                display: "block",
                                color: "rgba(238,245,255,0.78)",
                                fontSize: 11,
                                lineHeight: 1.42,
                                marginTop: 6
                              }}
                            >
                              {item.detail}
                            </span>
                          ) : null}
                          <code
                            style={{
                              display: "block",
                              color: item.color,
                              fontSize: 11,
                              marginTop: 6
                            }}
                          >
                            {item.href}
                          </code>
                        </div>

                        <div style={{ display: "grid", justifyItems: "end", gap: 7 }}>
                          <span
                            style={{
                              border: `1px solid ${item.color}`,
                              color: item.color,
                              borderRadius: 999,
                              padding: "5px 8px",
                              fontSize: 10,
                              fontWeight: 950
                            }}
                          >
                            {item.tag}
                          </span>
                          {typeof item.score === "number" ? (
                            <span
                              style={{
                                color: C.text,
                                fontSize: 11,
                                fontWeight: 950,
                                opacity: 0.92
                              }}
                            >
                              {item.score}/100
                            </span>
                          ) : null}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </aside>
      ) : null}
    </>
  );
}

