"use client";

const threshold = 70;



import React from "react";
import useI18n from "../src/i18n/useI18n";

import LanguageSwitcher from "../src/i18n/LanguageSwitcher";


import {
  LIGHT,
  DARK,
  DeepTechBackground,
  HolographicHeader,
  QuantumTwinPanel,
  DNASpiralHistory,
  StressMannequins,
  SimulationRoadmap,
  PremiumQuickStats,
  PremiumFloatingAlert,
  VideoAndPrescritBlock,
  scoreColor,
  getRiskColor,
  normalizeExecutiveAnalysis,
  MultilingualQuestionnaireModule,
  PreventionROIModule,
  ComplianceAndStandardsModule,
  ExecutiveSynthesisModule,
  ScientificEvaluationMatrix,
  ScientificMediaDemoLab,
  TextileEvidenceGrid,
  ReliabilityProtocolPanel,
} from "./ergo-components-primary";

if (typeof window !== "undefined") {
  const importedComponentsCheck = {
    DeepTechBackground,
    HolographicHeader,
    QuantumTwinPanel,
    DNASpiralHistory,
    StressMannequins,
    SimulationRoadmap,
    PremiumQuickStats,
    PremiumFloatingAlert,
    VideoAndPrescritBlock,
    scoreColor,
    getRiskColor,
    normalizeExecutiveAnalysis,
    MultilingualQuestionnaireModule,
    PreventionROIModule,
    ComplianceAndStandardsModule,
    ExecutiveSynthesisModule,
    ScientificEvaluationMatrix,
    ScientificMediaDemoLab,
    TextileEvidenceGrid,
    ReliabilityProtocolPanel,
  };

  const undefinedImports = Object.entries(importedComponentsCheck)
    .filter(([, value]) => value === undefined)
    .map(([name]) => name);

  console.log("ERGO IMPORTS CHECK", importedComponentsCheck);
  console.error("ERGO UNDEFINED IMPORTS:", undefinedImports);
}

if (typeof window !== "undefined") {
  console.table({
    LIGHT: typeof LIGHT,
    DARK: typeof DARK,
    DeepTechBackground: typeof DeepTechBackground,
    HolographicHeader: typeof HolographicHeader,
    QuantumTwinPanel: typeof QuantumTwinPanel,
    DNASpiralHistory: typeof DNASpiralHistory,
    StressMannequins: typeof StressMannequins,
    SimulationRoadmap: typeof SimulationRoadmap,
    PremiumQuickStats: typeof PremiumQuickStats,
    PremiumFloatingAlert: typeof PremiumFloatingAlert,
    VideoAndPrescritBlock: typeof VideoAndPrescritBlock,
    scoreColor: typeof scoreColor,
    getRiskColor: typeof getRiskColor,
    normalizeExecutiveAnalysis: typeof normalizeExecutiveAnalysis,
    MultilingualQuestionnaireModule: typeof MultilingualQuestionnaireModule,
    PreventionROIModule: typeof PreventionROIModule,
    ComplianceAndStandardsModule: typeof ComplianceAndStandardsModule,
    ExecutiveSynthesisModule: typeof ExecutiveSynthesisModule,
    ScientificEvaluationMatrix: typeof ScientificEvaluationMatrix,
    ScientificMediaDemoLab: typeof ScientificMediaDemoLab,
    TextileEvidenceGrid: typeof TextileEvidenceGrid,
    ReliabilityProtocolPanel: typeof ReliabilityProtocolPanel,
  });
}
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { computePrescritReelComparison } from "./prescrit-reel-engine";
import {
  EMPTY_PRESCRIT_FORM,
  parsePrescritText,
  readPrescritFile,
  compareUserPrescritWithVideoReal,
} from "./prescrit-reel-user-engine";

import VideoEvidenceDashboard from "../src/components/dashboard/VideoEvidenceDashboard";
import { desktopAuthClient } from "../src/desktop/desktopAuthClient";
import { evaluatePasswordStrength } from "../src/desktop/passwordStrength";
import PrescritReelPage from "../src/modules/prescrit-reel/pages/PrescritReelPage";
import PrescritReelDashboardPage from "../src/modules/prescrit-reel/pages/PrescritReelDashboardPage";
import TmsDemoVideoGallery from "../src/components/media/TmsDemoVideoGallery";
import { buildDemoVideoLibrary } from "../src/data/demoVideoLibrary";
import {
  buildScientificReportBundle,
  downloadJson,
  openPrintableHtml,
  requestBackendScientificPdf,
} from "./scientific-report-engine";
const APP_THEME = {
  bg: "#0E0814",
  bgSecondary: "#1A1022",
  panel: "#2B1636",
  panelHover: "#3E224A",
  primary: "#6B3D7A",
  primarySoft: "#A678B7",
  textPrimary: "#EDE6F4",
  textSecondary: "#C8B6D6",
  textSoft: "#F5F2F8",
  white: "#FFFFFF",
  border: "rgba(166,120,183,0.24)",
  borderStrong: "rgba(166,120,183,0.38)",
  gradientPrimary: "linear-gradient(135deg, #6B3D7A 0%, #A678B7 100%)",
  gradientPanel: "linear-gradient(180deg, #2B1636 0%, #3E224A 100%)",
  gradientBg: "radial-gradient(circle at top center, rgba(166,120,183,0.18) 0%, rgba(14,8,20,0) 28%), #0E0814",
};

const CockpitWorkspace = dynamic(() => import("./CockpitClient"), {
  ssr: false,
  loading: () => <WorkspaceLoader />,
});

const API_DEFAULT = "http://127.0.0.1:8000";
const ALLOWED_VIDEO_EXTENSIONS = [".mp4", ".mov", ".avi", ".mkv", ".webm"];
  const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", description: "Hub central, activite recente et risques prioritaires." },
  { key: "workspace", label: "Cockpit", description: "Cockpit TMS complet existant sans suppression." },
  { key: "video", label: "Analyse video", description: "Pipeline d'import, lecture et demarrage rapide." },

  { key: "questionnaire", label: "Questionnaire", description: "Questionnaire multilingue TMS/RPS/environnement." },
  { key: "roi", label: "ROI prevention", description: "Retour sur prevention adapte au contexte tunisien." },
  { key: "standards", label: "Standards", description: "ISO, RULA, REBA, OCRA et priorisation ergonomique." },
  { key: "synthesis", label: "Synthese", description: "Resume executif ergonomie/TMS et recommandations." },

  { key: "comparison", label: "Fiche / reel", description: "ecarts, deltas et non-conformites operationnelles." },
  { key: "screening", label: "Screening TMS", description: "Depistage probable par segment et priorisation." },
  { key: "fatigue", label: "Timeline fatigue", description: "Phases critiques, derive et micro-pauses." },
  { key: "media", label: "Galerie & annotations", description: "Captures, keyframes et schmas relis aux scores." },
  { key: "history", label: "Historique", description: "Analyses recentes, reprise de session et traces." },
  { key: "exports", label: "Exports", description: "PDF, JSON, HTML, bundle scientifique et dossiers." },
  { key: "powerbi", label: "Power BI", description: "Data mart, tables analytiques et KPIs executifs." },
  { key: "actions", label: "Actions correctives", description: "Quick wins, redesign et ROI prevention." },
  { key: "beforeafter", label: "Avant / apr?s", description: "Preuve d'am?lioration et comparaison multi-analyses." },
  { key: "settings", label: "Paramtres", description: "Thme, langue, prfrences desktop et reprise." },
  { key: "profile", label: "Profil", description: "Compte, avatar, informations utilisateur." },
  { key: "security", label: "Scurit", description: "Mot de passe, verrous, journal et session." },
  { key: "support", label: "Support", description: "Aide, version, architecture desktop et logs." },
];

function getApiBase() {
  try {
    const fromEnv = process?.env?.NEXT_PUBLIC_API_URL;
    const fromWindow = typeof window !== "undefined" ? window.__TMS_API_URL : "";
    return String(fromEnv || fromWindow || API_DEFAULT).replace(/\/+$/, "");
  } catch {
    return API_DEFAULT;
  }
}

async function readJsonOrText(response, url = "unknown-url") {
  const text = await response.text();
  const trimmed = String(text || "").trim();
  const contentType = response.headers.get("content-type") || "";

  if (!trimmed) {
    return { json: null, text: "" };
  }

  if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
    return {
      json: null,
      text: `Rponse HTML reue au lieu de JSON depuis ${url}. Dbut rponse: ${trimmed.slice(0, 160)}`,
    };
  }

  if (contentType.includes("application/json")) {
    try {
      return { json: JSON.parse(trimmed), text };
    } catch {
      return {
        json: null,
        text: `JSON invalide reu depuis ${url}. Dbut rponse: ${trimmed.slice(0, 160)}`,
      };
    }
  }

  try {
    return { json: JSON.parse(trimmed), text };
  } catch {
    return { json: null, text };
  }
}

async function fetchJson(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const payload = await readJsonOrText(response, url);

    if (!response.ok) {
      throw new Error(payload.json?.detail || payload.text || response.statusText || "Request failed");
    }

    if (!payload.json) {
      throw new Error(payload.text || `Rponse non JSON depuis ${url}`);
    }

    return payload.json;
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("Request timed out");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}function WorkspaceLoader() {
  return (<div style={{ minHeight: 420, display: "grid", placeItems: "center", color: "#fafafa" }}>
      Chargement du cockpit analytique complet...
    </div>
  );
}

function inputStyle() {
  return {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: `1px solid ${APP_THEME.border}`,
    background: APP_THEME.bgSecondary,
    color: APP_THEME.textPrimary,
    outline: "none",
    fontSize: 14,
  };
}
function ghostButtonStyle() {
  return {
    padding: "11px 14px",
    borderRadius: 14,
    border: `1px solid ${APP_THEME.border}`,
    background: APP_THEME.bgSecondary,
    color: APP_THEME.textPrimary,
    cursor: "pointer",
    fontWeight: 700,
  };
}
function primaryButtonStyle() {
  return {
    padding: "12px 16px",
    borderRadius: 14,
    border: `1px solid ${APP_THEME.borderStrong}`,
    background: APP_THEME.gradientPrimary,
    color: APP_THEME.textSoft,
    cursor: "pointer",
    fontWeight: 800,
    boxShadow: "0 10px 24px rgba(107,61,122,0.28)",
  };
}
function cardStyle() {
  return {
    borderRadius: 24,
    border: `1px solid ${APP_THEME.border}`,
    background: APP_THEME.gradientPanel,
    boxShadow: "0 24px 64px rgba(0,0,0,0.28)",
    backdropFilter: "blur(18px)",
  };
}
function PasswordField({ label, value, onChange, placeholder, show, onToggle }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>{label}</span>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, alignItems: "center" }}>
        <input value={value} onChange={(event) => onChange(event.target.value)} type={show ? "text" : "password"} placeholder={placeholder} style={inputStyle()} />
        <button type="button" onClick={onToggle} style={ghostButtonStyle()}>
          {show ? "Masquer" : "Afficher"}
        </button>
      </div>
    </label>
  );
}

function StatCard({ label, value, tone = "#83e7ff", helper }) {
  return (<div style={{ ...cardStyle(), padding: 16 }}>
      <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>{label}</div>
      <div style={{ marginTop: 8, fontSize: 28, fontWeight: 900, color: tone }}>{value}</div>
      {helper ? <div style={{ marginTop: 6, fontSize: 11, color: "var(--desktop-text-secondary)" }}>{helper}</div> : null}
    </div>
  );
}

function ShellCard({ title, subtitle, children, right }) {
  return (
    <section style={{ ...cardStyle(), padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#fafafa" }}>{title}</div>
          {subtitle ? <div style={{ marginTop: 4, fontSize: 12, color: "var(--desktop-text-secondary)" }}>{subtitle}</div> : null}
        </div>
        {right || null}
      </div>
      {children}
    </section>
  );
}

function AuthShell({ title, subtitle, children, footer, statusItems = [] }) {
  return (
    <main
style={{
  minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
  display: "grid",
  gridTemplateColumns: "1.05fr 0.95fr",
  background: APP_THEME.gradientBg,
}}    >
      <div style={{ padding: "40px 36px", display: "grid", alignContent: "space-between", gap: 20 }}>
        <div>
          <div style={{ width: 72, height: 72, borderRadius: 22, background: "linear-gradient(145deg, rgba(131,231,255,0.22), rgba(89,213,198,0.14))", border: "1px solid rgba(131,231,255,0.28)", display: "grid", placeItems: "center", fontSize: 30, fontWeight: 900, color: "#f6feff" }}>
            Genba
          </div>
          <div style={{ marginTop: 22, fontSize: 42, fontWeight: 900, color: "#fafafa", lineHeight: 1.04 }}>IKIGA-Ergo Desktop</div>
          <div style={{ marginTop: 14, maxWidth: 560, fontSize: 15, lineHeight: 1.8, color: "var(--desktop-text-secondary)" }}>
            Plateforme ergonomique industrielle-Founder:Jouida Abir.
          </div>
        </div>
        <div style={{ ...cardStyle(), padding: 20 }}>
          <div style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>Etat du desktop</div>
          <div style={{ marginTop: 12, display: "grid", gap: 10, fontSize: 12, color: "#e5e5e5" }}>
            {statusItems.length ? statusItems.map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "center",
                  paddingBottom: 10,
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span style={{ color: "var(--desktop-text-secondary)" }}>{item.label}</span>
                <strong style={{ color: item.tone || "#fafafa", textAlign: "right" }}>{item.value}</strong>
              </div>
            )) : (
              <div>Initialisation du shell desktop en cours...</div>
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: 28, display: "grid", placeItems: "center" }}>
        <section style={{ ...cardStyle(), width: "100%", maxWidth: 560, padding: 28 }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#fafafa" }}>{title}</div>
          <div style={{ marginTop: 8, fontSize: 13, color: "var(--desktop-text-secondary)", lineHeight: 1.6 }}>{subtitle}</div>
          <div style={{ marginTop: 24 }}>{children}</div>
          {footer ? <div style={{ marginTop: 20 }}>{footer}</div> : null}
        </section>
      </div>
      {false ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(2, 6, 23, 0.92)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            padding: 24,
            overflow: "auto",
          }}
        >
          <div
            style={{
              maxWidth: 1320,
              margin: "0 auto",
              display: "grid",
              gap: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "center",
                flexWrap: "wrap",
                border: `1px solid ${P.border}`,
                background: P.card,
                borderRadius: 24,
                padding: 18,
                boxShadow: P.shadow,
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: P.ink, fontSize: 28 }}>
                  Fullscreen Scientific Stats
                </h2>
                <div style={{ color: P.muted, marginTop: 6 }}>
                  RULA  REBA  OCRA  Composite  Fatigue  Confidence
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFullscreenKey(null)}
                style={{
                  border: `1px solid ${P.border}`,
                  background: P.paper,
                  color: P.ink,
                  borderRadius: 14,
                  padding: "11px 14px",
                  cursor: "pointer",
                  fontWeight: 900,
                }}
              >
                Close
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 14,
              }}
            >
              <KPI P={P} title="RULA" value={executiveAnalysis?.rula ?? "-"} color={scoreColor(P, ((executiveAnalysis?.rula || 0) / 7) * 100)} helper="Upper limb posture" />
              <KPI P={P} title="REBA" value={executiveAnalysis?.reba ?? "-"} color={scoreColor(P, ((executiveAnalysis?.reba || 0) / 15) * 100)} helper="Whole body risk" />
              <KPI P={P} title="OCRA" value={executiveAnalysis?.ocra ?? "-"} color={scoreColor(P, ((executiveAnalysis?.ocra || 0) / 9) * 100)} helper="Repetitive actions" />
              <KPI P={P} title="Composite" value={executiveAnalysis?.composite ?? "-"} color={scoreColor(P, executiveAnalysis?.composite || 0)} helper="Global TMS risk" />
              <KPI P={P} title="Fatigue" value={executiveAnalysis?.fatigue ?? "-"} color={scoreColor(P, executiveAnalysis?.fatigue || 0)} helper="Fatigue drift" />
              <KPI P={P} title="Confidence" value={executiveAnalysis?.confidence ?? "-"} color={scoreColor(P, executiveAnalysis?.confidence || 0)} helper="AI evidence confidence" />
            </div>

            <ScientificEvaluationMatrix P={P} analysis={executiveAnalysis} />
            <TextileEvidenceGrid P={P} />
            <ReliabilityProtocolPanel P={P} />
          </div>
        </div>
      ) : null}

    </main>
  );
}

function SplashScreen({ version }) {
  return (
    <main
      style={{
        minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
        display: "grid",
        placeItems: "center",
        background: APP_THEME.gradientBg,
      }}
    >
      <div
        style={{
          textAlign: "center",
          display: "grid",
          gap: 12,
          justifyItems: "center",
        }}
      >
        <div
          style={{
            width: 92,
            height: 92,
            borderRadius: 28,
            border: `1px solid ${APP_THEME.borderStrong}`,
            background: APP_THEME.gradientPrimary,
            display: "grid",
            placeItems: "center",
            fontSize: 34,
            color: APP_THEME.textSoft,
            fontWeight: 900,
            boxShadow: "0 0 44px rgba(166,120,183,0.18)",
          }}
        >
          Genba
        </div>

        <div
          style={{
            fontSize: 34,
            fontWeight: 900,
            color: APP_THEME.textPrimary,
          }}
        >
          IKIGA-Ergo Desktop
        </div>

        <div
          style={{
            color: APP_THEME.textSecondary,
            fontSize: 13,
          }}
        >
          Chargement securise du workspace industriel...
        </div>

        <div
          style={{
            width: 220,
            height: 8,
            borderRadius: 999,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "52%",
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #6B3D7A, #A678B7)",
              animation: "desktopProgress 1.2s ease-in-out infinite alternate",
            }}
          />
        </div>

        <div
          style={{
            color: APP_THEME.textSecondary,
            fontSize: 11,
          }}
        >
          {version}
        </div>
      </div>
      {false ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(2, 6, 23, 0.92)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            padding: 24,
            overflow: "auto",
          }}
        >
          <div
            style={{
              maxWidth: 1320,
              margin: "0 auto",
              display: "grid",
              gap: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "center",
                flexWrap: "wrap",
                border: `1px solid ${P.border}`,
                background: P.card,
                borderRadius: 24,
                padding: 18,
                boxShadow: P.shadow,
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: P.ink, fontSize: 28 }}>
                  Fullscreen Scientific Stats
                </h2>
                <div style={{ color: P.muted, marginTop: 6 }}>
                  RULA  REBA  OCRA  Composite  Fatigue  Confidence
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFullscreenKey(null)}
                style={{
                  border: `1px solid ${P.border}`,
                  background: P.paper,
                  color: P.ink,
                  borderRadius: 14,
                  padding: "11px 14px",
                  cursor: "pointer",
                  fontWeight: 900,
                }}
              >
                Close
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 14,
              }}
            >
              <KPI P={P} title="RULA" value={executiveAnalysis?.rula ?? "-"} color={scoreColor(P, ((executiveAnalysis?.rula || 0) / 7) * 100)} helper="Upper limb posture" />
              <KPI P={P} title="REBA" value={executiveAnalysis?.reba ?? "-"} color={scoreColor(P, ((executiveAnalysis?.reba || 0) / 15) * 100)} helper="Whole body risk" />
              <KPI P={P} title="OCRA" value={executiveAnalysis?.ocra ?? "-"} color={scoreColor(P, ((executiveAnalysis?.ocra || 0) / 9) * 100)} helper="Repetitive actions" />
              <KPI P={P} title="Composite" value={executiveAnalysis?.composite ?? "-"} color={scoreColor(P, executiveAnalysis?.composite || 0)} helper="Global TMS risk" />
              <KPI P={P} title="Fatigue" value={executiveAnalysis?.fatigue ?? "-"} color={scoreColor(P, executiveAnalysis?.fatigue || 0)} helper="Fatigue drift" />
              <KPI P={P} title="Confidence" value={executiveAnalysis?.confidence ?? "-"} color={scoreColor(P, executiveAnalysis?.confidence || 0)} helper="AI evidence confidence" />
            </div>

            <ScientificEvaluationMatrix P={P} analysis={executiveAnalysis} />
            <TextileEvidenceGrid P={P} />
            <ReliabilityProtocolPanel P={P} />
          </div>
        </div>
      ) : null}

    </main>
  );
}
 

function openExternalOrSameWindow(url, options = {}) {
  if (typeof window === "undefined") return;

  const value = String(url || "").trim();
  if (!value) return;

  const target = options.sameWindow ? "_self" : "_blank";
  const features = target === "_blank" ? "noopener,noreferrer" : undefined;

  try {
    window.open(value, target, features);
  } catch (error) {
    console.error("Unable to open URL:", value, error);
  }
}

function formatBytes(bytes) {
  const size = Number(bytes || 0);

  if (!Number.isFinite(size) || size <= 0) return "0 o";
  if (size < 1024) return `${size} o`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} Ko`;
  if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} Mo`;

  return `${(size / (1024 * 1024 * 1024)).toFixed(2)} Go`;
}

function getFileExtension(filename) {
  const value = String(filename || "").trim();
  if (!value) return "";

  const cleanName = value.split("?")[0].split("#")[0];
  const dotIndex = cleanName.lastIndexOf(".");

  if (dotIndex <= 0 || dotIndex === cleanName.length - 1) return "";
  return cleanName.slice(dotIndex).toLowerCase();
}

function MetricList({
  items = [],
  dense = false,
  clickable = false,
  onItemClick = null,
  emptyLabel = "Aucune donne disponible.",
}) {
  if (!Array.isArray(items) || !items.length) {
    return (<div
        style={{
          padding: dense ? "10px 12px" : "14px 16px",
          borderRadius: 14,
          background: "rgba(166,120,183,0.08)",
          border: `1px solid ${APP_THEME.border}`,
          color: APP_THEME.textSecondary,
          fontSize: 12,
        }}
      >
        {emptyLabel}
      </div>
    );
  }

  return (<div style={{ display: "grid", gap: dense ? 6 : 8 }}>
      {items.map((item, index) => {
        const label = item?.label || `Metric ${index + 1}`;
        const value =
          item?.value === undefined || item?.value === null || item?.value === ""
            ? "N/A"
            : item.value;

        const interactive = clickable && typeof onItemClick === "function";

        return (
          <button
            key={`${label}-${index}`}
            type="button"
            onClick={() => interactive && onItemClick(item, index)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              width: "100%",
              textAlign: "left",
              padding: dense ? "10px 0" : "12px 0",
              border: "none",
              borderBottom: "1px solid rgba(166,120,183,0.12)",
              background: "transparent",
              cursor: interactive ? "pointer" : "default",
            }}
          >
            <div
              style={{
                fontSize: dense ? 11 : 12,
                color: APP_THEME.textSecondary,
                lineHeight: 1.5,
              }}
            >
              {label}
            </div>

            <div
              style={{
                fontSize: dense ? 12 : 13,
                fontWeight: 800,
                color: APP_THEME.textPrimary,
                textAlign: "right",
                lineHeight: 1.4,
                maxWidth: "52%",
                wordBreak: "break-word",
              }}
            >
              {value}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function DesktopPageFrame({ title, subtitle, right, children }) {
  return (<div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#fafafa" }}>{title}</div>
          <div style={{ marginTop: 6, fontSize: 13, color: "var(--desktop-text-secondary)", lineHeight: 1.6 }}>{subtitle}</div>
        </div>
        {right || null}
      </div>
      {children}
    </div>
  );
}

function DesktopAppShell({ session, route, onRouteChange, onLock, onLogout, children }) {
  const activeItem = NAV_ITEMS.find((item) => item.key === route) || NAV_ITEMS[0];

  const C = {
    bg: "linear-gradient(135deg,#0b0f0a 0%,#151a10 48%,#252b16 100%)",
    sidebar: "#11150d",
    rail: "#0b0e09",
    panel: "#181d12",
    card: "#1f2516",
    active: "linear-gradient(135deg,rgba(210,255,55,0.22),rgba(89,255,89,0.16))",
    yellow: "#d7ff36",
    lime: "#78ff4f",
    limeSoft: "rgba(120,255,79,0.16)",
    text: "#f7ffe8",
    muted: "#a8b38f",
    border: "rgba(215,255,54,0.16)",
    danger: "#ff6b6b",
  };

  return (<div
    style={{
      minHeight: "100vh",
    width: "100vw",
    maxWidth: "100vw",
    overflowX: "hidden",
      width: "100vw",
      maxWidth: "100vw",
      overflowX: "hidden",
      display: "grid",
      gridTemplateColumns: "72px minmax(240px, 292px) minmax(0, 1fr)",
      background:
        "radial-gradient(circle at 18% 12%, rgba(215,255,54,0.10), transparent 28%), linear-gradient(135deg, #0b0f08 0%, #1a1f14 42%, #656161 100%)",
      color: "rgba(255, 255, 255, 0.92)",
      boxSizing: "border-box",
    }}
  >
      {/* ICON RAIL */}
      <aside
        style={{
          height: "100vh",
          position: "sticky",
          top: 0,
          background:"linear-gradient(90deg, #08050a 0%, #0e0814 100%)",
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "18px 10px",
          gap: 10,
          boxShadow: "18px 0 55px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ display: "flex", gap: 5 }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: "#ff5f57" }} />
          <span style={{ width: 8, height: 8, borderRadius: 99, background: "#ffbd2e" }} />
          <span style={{ width: 8, height: 8, borderRadius: 99, background: C.lime }} />
        </div>

        <div
          style={{
            width: 70,
            height: 80,
            borderRadius: 14,
            display: "grid",
            placeItems: "center",
            background: C.active,
            border: `1px solid ${C.border}`,
            color: "#60A5FA",
            fontWeight: 950,
            marginTop: 10,
          }}
        >
🍉𓂆فلسطين🇵🇸🕊️
        </div>

        {NAV_ITEMS.slice(0, 8).map((item) => {
          const active = item.key === route;
          return (
            <button
              key={item.key}
              title={item.label}
              onClick={() => onRouteChange(item.key)}
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                border: active ? `1px solid ${C.yellow}` : "1px solid transparent",
                background: active ? C.limeSoft : "transparent",
                color: active ? "#ccc2bb" : "#64748B",
                cursor: "pointer",
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              {item.label?.[0] || "•"}
            </button>
          );
        })}

        <div style={{ marginTop: "auto", display: "grid", gap: 10 }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: C.lime }} />
          <span style={{ width: 8, height: 8, borderRadius: 99, background: C.yellow }} />
          <span style={{ width: 8, height: 8, borderRadius: 99, background: C.danger }} />
        </div>
      </aside>

      {/* MAIN SIDEBAR */}
      <aside
        style={{
          height: "100vh",
          position: "sticky",
          top: 0,
          background: "#000000",
          borderRight: `1px solid ${C.border}`,
          padding: 18,
          overflow: "auto",
          boxShadow: "24px 0 80px rgba(0,0,0,0.28)",
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 18 }}>
          <div
            style={{
              width: 70,
              height: 28,
              borderRadius: 16,
              background: `linear-gradient(135deg,${C.yellow},${C.lime})`,
              color: "#07504a",
              display: "grid",
              placeItems: "center",
              fontWeight: 950,
            }}
          >
            Abir
          </div>
          <div>
            <div style={{ fontSize: 11, letterSpacing: ".18em", color: C.yellow, fontWeight: 900 }}>
              GENBA
            </div>
            <div style={{ fontSize: 15, fontWeight: 950 }}>IKIGA-Ergo Desktop</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRouteChange("video")}
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 16,
            border: `1px solid ${C.border}`,
            background: C.card,
            color: C.text,
            fontWeight: 900,
            cursor: "pointer",
            marginBottom: 18,
          }}
        >
          ＋ Nouvelle analyse
        </button>

        <nav style={{ display: "grid", gap: 6 }}>
          {NAV_ITEMS.map((item) => {
            const active = item.key === route;
            return (
              <button
                key={item.key}
                onClick={() => onRouteChange(item.key)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 8,
                  alignItems: "center",
                  width: "100%",
                  padding: "11px 12px",
                  borderRadius: 14,
                  border: active ? `1px solid ${C.yellow}` : "1px solid transparent",
                  background: active ? C.active : "transparent",
                  color: active ? C.yellow : C.muted,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 900 }}>
                    {item.label}
                  </span>
                  <span style={{ display: "block", marginTop: 3, fontSize: 10, color: active ? C.lime : C.muted }}>
                    {item.description}
                  </span>
                </span>

                {active && (
                  <span
                    style={{
                      minWidth: 28,
                      height: 22,
                      borderRadius: 10,
                      display: "grid",
                      placeItems: "center",
                      background: C.yellow,
                      color: "#11150d",
                      fontSize: 11,
                      fontWeight: 950,
                    }}
                  >
                    ON
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div
          style={{
            marginTop: 18,
            padding: 14,
            borderRadius: 18,
            background: C.card,
            border: `1px solid ${C.border}`,
            color: C.muted,
            fontSize: 11,
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: C.lime }}>Genba Assistant</strong>
          <br />
          Navigation intelligente centrée opérateur, risque, preuve et action.
        </div>

       <div
  style={{
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 8,
  }}
>
  <button
    type="button"
    onClick={onLock}
    style={{
      ...ghostButtonStyle(),
      border: `1px solid ${C.border}`,
      background: "rgba(215,255,54,0.07)",
      color: C.yellow,
      fontWeight: 900,
    }}
  >
    Verrouiller
  </button>

  <button
    type="button"
    onClick={onLogout}
    style={{
      ...ghostButtonStyle(),
      border: "1px solid rgba(255,107,107,0.34)",
      background: "rgba(255,107,107,0.10)",
      color: C.danger,
      fontWeight: 900,
    }}
  >
    Déconnexion
  </button>
</div>
</aside>

{/* CONTENT */}
<div style={{ minWidth: 0 }}>
  <header
    style={{
      position: "sticky",
      top: 0,
      zIndex: 50,
      height: 62,
      padding: "8px 18px",
      borderBottom: "1px solid rgba(215,255,54,0.45)",
       background: "linear-gradient(90deg, rgba(17,21,13,0.96) 0%, rgba(30,32,35,0.90) 55%, rgba(255,255,255,0.05) 100%)",
      boxShadow:
        "0 16px 38px rgba(0,0,0,0.26), 0 0 28px rgba(215,255,54,0.10)",
backdropFilter: "blur(14px) saturate(180%)",
 WebkitBackdropFilter: "blur(14px) saturate(180%)",  
    display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    }}
  >
  <div style={{ minWidth: 0 }}>
    <div style={{ fontSize: 10, color: "#eef5f5", letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 900 }}>
      Genba AI Workspace / {route}
    </div>
    <div style={{ marginTop: 3, fontSize: 16, fontWeight: 950, color: "#e5e9dc", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
      {activeItem?.label || "Navigation"}
    </div>
  </div>

  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <AiChip label="Risk" value={82} color="#d7ff36" />
    <AiChip label="Conf" value={91} color="#78ff4f" />
    <AiChip label="Fatigue" value={68} color="#facc15" />
  </div>

  <div style={{ display: "flex", gap: 8 }}>
    <button type="button" onClick={() => onRouteChange("workspace")} style={aiHeaderBtn()}>
      Workstation
    </button>
    <button type="button" onClick={() => openExternalOrSameWindow("/cockpit")} style={aiHeaderBtn()}>
      Vue directe
    </button>
  </div>
</header>

        <main style={{ padding: 24 }}>{children}</main>
      </div>
    </div>
  );
}

function AiChip({ label, value, color }) {
  return (<div
      style={{
        minWidth: 68,
        padding: "6px 9px",
        borderRadius: 12,
        background: "#8c8c8c",
        border: "1px solid rgba(215,255,54,0.14)",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 9, color: "#ffffff", fontWeight: 800 }}>{label}</div>
      <div style={{ marginTop: 1, fontSize: 13, color, fontWeight: 950 }}>
        {Math.round(Number(value || 0))}%
      </div>
    </div>
  );
}

function aiHeaderBtn() {
  return {
    padding: "7px 10px",
    borderRadius: 12,
    border: "1px solid rgba(215,255,54,0.22)",
    background: "#c6d7e2",
    color: "#6400bb",
    fontSize: 11,
    fontWeight: 900,
    cursor: "pointer",
  };
}

function useBackendDeskData(enabled, apiBase, refreshToken = 0) {
  const [state, setState] = useState({
    health: null,
    history: [],
    latestBundle: null,
    videoDashboard: null,
    beforeAfter: null,
    error: "",
  });

  useEffect(() => {
    let cancelled = false;
    if (!enabled) return () => {};

    (async () => {
      try {
        const [health, historyPayload] = await Promise.all([
          fetchJson(`${apiBase}/health`).catch(() => null),
          fetchJson(`${apiBase}/analysis-history?limit=30&offset=0`).catch(() => ({ items: [] })),
        ]);
        const history = Array.isArray(historyPayload?.items) ? historyPayload.items : [];
        let latestBundle = null;
        let videoDashboard = null;
        let beforeAfter = null;
        if (history[0]?.id) {
          [latestBundle, videoDashboard] = await Promise.all([
            fetchJson(`${apiBase}/analysis/${history[0].id}/scientific-bundle`).catch(() => null),
            fetchJson(`${apiBase}/analysis/${history[0].id}/video-dashboard`).catch(() => null),
          ]);
        }
        if (history[0]?.id && history[1]?.id) {
          beforeAfter = await fetchJson(
            `${apiBase}/analysis/before-after-compare`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                analysis_before_id: history[1].id,
                analysis_after_id: history[0].id,
                label_before: "precedente",
                label_after: "courante",
              }),
            },
            15000
          ).catch(() => null);
        }
        if (cancelled) return;
        setState({ health, history, latestBundle, videoDashboard, beforeAfter, error: "" });
      } catch (error) {
        if (cancelled) return;
        setState((current) => ({ ...current, error: String(error?.message || error) }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [apiBase, enabled, refreshToken]);

  return state;
}


function QuestionnaireModuleSafe({
  P,
  operatorName = "",
  station = "",
  analysis = null,
  onExport = null,
}) {
  const safeScores = [
    ["TMS", analysis?.tmsScore ?? 0],
    ["Fatigue", analysis?.fatigueScore ?? 0],
    ["RPS", analysis?.rpsScore ?? 0],
    ["Organisation", analysis?.organizationScore ?? 0],
  ];

  return (<div
      style={{
        border: `1px solid ${P?.border || "#dbe4f0"}`,
        background: P?.card || "#ffffff",
        borderRadius: 24,
        padding: 18,
        boxShadow: P?.shadow || "0 14px 34px rgba(15,23,42,0.08)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, color: P?.ink || "#0f172a", fontSize: 22 }}>
            Questionnaire TMS / RPS / Fatigue
          </h3>
          <div style={{ marginTop: 6, color: P?.muted || "#64748b", fontSize: 13 }}>
            Operatrice / operateur : {operatorName || "-"}  Poste : {station || "-"}
          </div>
        </div>

        <button
          type="button"
          onClick={() => (typeof onExport === "function" ? onExport() : null)}
          style={{
            border: `1px solid ${P?.border || "#dbe4f0"}`,
            background: P?.paper || "#f8fafc",
            color: P?.ink || "#0f172a",
            borderRadius: 14,
            padding: "10px 14px",
            fontWeight: 900,
            cursor: "pointer",
          }}
        >
          Export questionnaire
        </button>
      </div>

      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
        }}
      >
        {safeScores.map(([label, value]) => (
          <div
            key={label}
            style={{
              border: `1px solid ${P?.border || "#dbe4f0"}`,
              background: P?.paper || "#f8fafc",
              borderRadius: 18,
              padding: 14,
            }}
          >
            <div style={{ color: P?.muted || "#64748b", fontSize: 12, fontWeight: 800 }}>
              {label}
            </div>
            <div style={{ marginTop: 8, color: P?.ink || "#0f172a", fontSize: 28, fontWeight: 950 }}>
              {value}/100
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, color: P?.muted || "#64748b", fontSize: 13, lineHeight: 1.6 }}>
        Module questionnaire securise actif. Il remplace temporairement QuestionnaireModule pour eviter l'erreur runtime.
      </div>
    </div>
  );
}
export default function DesktopAppClient() {
  const i18n = useI18n();
const [themeMode, setThemeMode] = useState("dark");
const executiveAnalysis = useMemo(
  () =>
    normalizeExecutiveAnalysis({
      scientific_summary: {
        rula_score: 6,
        reba_score: 8,
        ocra_score: 3.8,
        confidence_index: 91,
        fatigue_index: 76,
        risk: "HIGH",
        risk_band: "HIGH",
        global_risk_score: 82,
        heatmap: {
          neck: 62,
          shoulders: 84,
          elbows: 55,
          wrists: 88,
          trunk: 79,
          hips: 41,
          knees: 36,
        },
      },
      result: {
        frames: 1420,
        duration_sec: 458,
        frequency_per_min: 18,
      },
    }),
  []
);
const [fullscreenKey, setFullscreenKey] = useState(null);
const [activeBodySegment, setActiveBodySegment] = useState("trunk");
const [qAnswers, setQAnswers] = useState({});
const [activeQTab, setActiveQTab] = useState(0);

const P = themeMode === "dark" ? DARK : LIGHT;

const heatmap = {
  neck: 32,
  shoulders: 68,
  elbows: 42,
  wrists: 84,
  trunk: 76,
  hips: 38,
  knees: 28,
};

const risk = "HIGH";
const compositeScore = 78;
const globalDeepRisk = 82;
const confidenceIndex = 91;
const predictiveMultiScore = 74;

const chartColor = scoreColor(P, compositeScore);
const riskColor = getRiskColor(P, risk);

const stressVisuals = [
  { label: "Trunk flexion vector", value: heatmap.trunk },
  { label: "Wrist deviation vector", value: heatmap.wrists },
  { label: "Shoulder elevation vector", value: heatmap.shoulders },
  { label: "Neck static load", value: heatmap.neck },
];

const actionPlan = [
  {
    title: "Rduire la flexion du tronc",
    action: "Rehausser le plan de travail et rapprocher la zone de manipulation.",
  },
  {
    title: "Limiter la dviation du poignet",
    action: "Adapter la prise, l'orientation des outils et la hauteur de manipulation.",
  },
  {
    title: "Rduire la fatigue en fin de poste",
    action: "Introduire micro-pauses, rotation controlee et alternance des taches.",
  },
];

const history = [
  {
    id: 1,
    filename: "SBM_coupe_textile_01.mp4",
    result: { risk: "HIGH" },
  },
  {
    id: 2,
    filename: "SBM_repassage_02.mp4",
    result: { risk: "VERY HIGH" },
  },
];

const op = {
  name: "Fatima B.",
  role: "Coupe textile / assemblage rideaux",
};

function selectHistoryItem(item) {
  console.log("Selected history item:", item);
}
  const apiBase = useMemo(() => getApiBase(), []);
  const [booting, setBooting] = useState(true);
  const [authState, setAuthState] = useState(null);
  const [screen, setScreen] = useState(typeof window !== "undefined" && window.location.pathname.startsWith("/cockpit") ? "app" : "welcome");
const [route, setRoute] = useState("dashboard");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState("");
  const [loginForm, setLoginForm] = useState({ identifier: "", password: "", rememberMe: true });
  const [resetForm, setResetForm] = useState({ identifier: "", recoveryPhrase: "", newPassword: "", confirmPassword: "" });
  const [signupForm, setSignupForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    passwordConfirmation: "",
    recoveryPhrase: "",
    rememberMe: true,
    acceptTerms: false,
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [profileForm, setProfileForm] = useState({ firstName: "", lastName: "", avatarPath: "" });
  const [settingsForm, setSettingsForm] = useState({
    theme: "dark",
    language: "fr",
    autoLockMinutes: 10,
    sidebarCollapsed: false,
    rememberMe: false,
    lastWorkspace: "main",
  });
  const [videoImport, setVideoImport] = useState({
    file: null,
    validation: null,
    uploaded: null,
    analysis: null,
    error: "",
    dragActive: false,
    busy: false,
  });
const [prescritForm, setPrescritForm] = useState(EMPTY_PRESCRIT_FORM);
const [prescritRawText, setPrescritRawText] = useState("");
  const [backendRefreshToken, setBackendRefreshToken] = useState(0);
  const inactivityRef = useRef(null);
  const lastTouchRef = useRef(0);
  const fileInputRef = useRef(null);

  const session = authState?.activeSession || null;
  const autoLockMs = Math.max(1, Number(session?.preferences?.autoLockMinutes || 10)) * 60 * 1000;
  const backendData = useBackendDeskData(Boolean(session && screen === "app"), apiBase, backendRefreshToken);
  const securityEvents = useMemo(() => authState?.securityEvents || [], [authState]);
  const strength = useMemo(() => evaluatePasswordStrength(signupForm.password), [signupForm.password]);
  const strengthFeedback = Array.isArray(strength?.feedback)
    ? strength.feedback
    : Array.isArray(strength?.hints)
      ? strength.hints
      : [];
  const desktopStatusItems = useMemo(
    () => [
      {
        label: "Compte local",
        value: authState?.hasAccounts ? "configur?" : " cr?er",
        tone: authState?.hasAccounts ? "#83e7ff" : "#ffd27a",
      },
      {
        label: "Mode d'excution",
        value: authState?.appSettings?.mode === "desktop-native" ? "desktop natif" : "navigateur / dev",
        tone: authState?.appSettings?.mode === "desktop-native" ? "#83e7ff" : "#cfcfcf",
      },
      {
        label: "Session",
        value: session ? (session.locked ? "verrouille" : "active") : "non ouverte",
        tone: session ? (session.locked ? "#ffb366" : "#8cf5c9") : "#cfcfcf",
      },
      {
        label: "Journal scurit",
        value: securityEvents.length ? `${securityEvents.length} vnement(s)` : "prt",
        tone: securityEvents.length ? "#83e7ff" : "#cfcfcf",
      },
      {
        label: "Workspace mmoris",
        value: session?.preferences?.lastWorkspace || authState?.appSettings?.lastWorkspace || "main",
        tone: "#fafafa",
      },
    ],
    [authState, securityEvents.length, session]
  );

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const snapshot = await desktopAuthClient.bootstrap();
        if (cancelled) return;
        if (snapshot?.activeSession) {
          setAuthState(snapshot);
          setRoute(typeof window !== "undefined" && window.location.pathname.startsWith("/cockpit") ? "dashboard" : (snapshot.activeSession?.preferences?.lastRoute || "dashboard"));
          setScreen(typeof window !== "undefined" && window.location.pathname.startsWith("/cockpit") ? "app" : (snapshot.activeSession.locked ? "locked" : "app"));
        } else {
          setAuthState(snapshot || { hasAccounts: false, activeSession: null, securityEvents: [] });
          setScreen(typeof window !== "undefined" && window.location.pathname.startsWith("/cockpit") ? "app" : (snapshot?.hasAccounts ? "login" : "welcome"));
        }
      } catch (nextError) {
        if (cancelled) return;
        setError(String(nextError?.message || nextError));
        setAuthState({ hasAccounts: false, activeSession: null, securityEvents: [] });
        setScreen(typeof window !== "undefined" && window.location.pathname.startsWith("/cockpit") ? "app" : "welcome");
      } finally {
        if (!cancelled) setBooting(false);
      }
    }, 1100);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!session || screen !== "app") return () => {};

    const resetInactivity = () => {
      clearTimeout(inactivityRef.current);
      inactivityRef.current = setTimeout(async () => {
        const snapshot = await desktopAuthClient.lockSession().catch(() => null);
        if (snapshot) {
          setAuthState(snapshot);
          setScreen("locked");
          setInfo("Session verrouill?e apr?s inactivite.");
        }
      }, autoLockMs);
    };

    const onActivity = () => {
      resetInactivity();
      if (Date.now() - lastTouchRef.current > 30000) {
        lastTouchRef.current = Date.now();
        desktopAuthClient.touchActivity().then(setAuthState).catch(() => {});
      }
    };

    const onKeydown = (event) => {
      if (event.ctrlKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        desktopAuthClient.lockSession().then((snapshot) => {
          setAuthState(snapshot);
          setScreen("locked");
        });
        return;
      }
      if (event.altKey && event.key >= "1" && event.key <= "9") {
        const index = Number(event.key) - 1;
        if (NAV_ITEMS[index]) {
          event.preventDefault();
          handleRouteChange(NAV_ITEMS[index].key);
        }
      }
    };

    window.addEventListener("mousemove", onActivity);
    window.addEventListener("keydown", onActivity);
    window.addEventListener("mousedown", onActivity);
    window.addEventListener("touchstart", onActivity);
    window.addEventListener("keydown", onKeydown);
    resetInactivity();

    return () => {
      clearTimeout(inactivityRef.current);
      window.removeEventListener("mousemove", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("mousedown", onActivity);
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("keydown", onKeydown);
    };
  }, [autoLockMs, screen, session]);

  useEffect(() => {
    if (!session || screen !== "app") return;
    desktopAuthClient.listSecurityEvents(20).then((events) => {
      setAuthState((current) => (current ? { ...current, securityEvents: events } : current));
    });
  }, [screen, session]);

  useEffect(() => {
    if (!session?.user) return;
    setProfileForm({
      firstName: session.user.firstName || "",
      lastName: session.user.lastName || "",
      avatarPath: session.user.avatarPath || "",
    });
    setSettingsForm({
      theme: session.preferences?.theme || "dark",
      language: session.preferences?.language || "fr",
      autoLockMinutes: session.preferences?.autoLockMinutes || 10,
      sidebarCollapsed: Boolean(session.preferences?.sidebarCollapsed),
      rememberMe: Boolean(session.preferences?.rememberMe),
      lastWorkspace: session.preferences?.lastWorkspace || "main",
    });
  }, [session]);

  async function refreshSecurityEvents() {
    const events = await desktopAuthClient.listSecurityEvents(20).catch(() => []);
    setAuthState((current) => (current ? { ...current, securityEvents: events } : current));
  }

  async function handleDesktopVideoFile(file, source = "picker") {
    if (!file) return;
    const extension = getFileExtension(file.name);
    const isAcceptedLocally = ALLOWED_VIDEO_EXTENSIONS.includes(extension);
    const localValidation = {
      accepted: isAcceptedLocally,
      filename: file.name,
      extension,
      size_bytes: file.size,
      mime_type: file.type || "application/octet-stream",
      allowed_extensions: ALLOWED_VIDEO_EXTENSIONS,
      reason: isAcceptedLocally ? "ok" : "Unsupported extension",
    };

    setVideoImport({
      file,
      validation: localValidation,
      uploaded: null,
      analysis: null,
      error: isAcceptedLocally ? "" : "Format non support. Utilise mp4, mov, avi, mkv ou webm.",
      dragActive: false,
      busy: false,
    });

    let validation = localValidation;
    try {
      const remoteValidation = await fetchJson(`${apiBase}/api/v1/upload/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          size_bytes: file.size,
          mime_type: file.type || "application/octet-stream",
        }),
      });
      if (remoteValidation) {
        validation = remoteValidation;
      }
    } catch {
      validation = localValidation;
    }

    if (!validation?.accepted) {
      setVideoImport((current) => ({
        ...current,
        validation,
        error: "Le backend refuse ce format de video.",
      }));
      return;
    }

    setVideoImport((current) => ({
      ...current,
      validation,
      busy: true,
      error: "",
    }));

    try {
      const formData = new FormData();
      formData.append("file", file, file.name);
      const uploaded = await fetchJson(`${apiBase}/api/v1/upload`, {
        method: "POST",
      body: formData,
      }, 60000);

      const operatorName =
        [session?.user?.firstName, session?.user?.lastName].filter(Boolean).join(" ").trim() ||
        session?.user?.username ||
        session?.user?.email ||
        "Desktop Operator";

      const analysis = await fetchJson(
        `${apiBase}/analysis/run`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            video_path: uploaded?.video_path,
            operator: operatorName,
            station: session?.preferences?.lastWorkspace || "desktop-workspace",
            scenario: "desktop-video-analysis",
            notes: `Desktop import (${source}) - ${file.name}`,
          }),
        },
        180000
      );

      setVideoImport((current) => ({
        ...current,
        uploaded,
        analysis,
        busy: false,
        error: "",
      }));
      setBackendRefreshToken((current) => current + 1);
      setInfo(`Video importee et analysee : ${file.name}`);
      setError("");
    } catch (nextError) {
      setVideoImport((current) => ({
        ...current,
        analysis: null,
        busy: false,
        error: String(nextError?.message || nextError),
      }));
    }
  }

  function openNativeVideoPicker() {
    fileInputRef.current?.click();
  }

  function handleVideoInputChange(event) {
    const file = event.target.files?.[0];
    handleDesktopVideoFile(file, "picker");
    event.target.value = "";
  }

  function handleVideoDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    setVideoImport((current) => ({ ...current, dragActive: true }));
  }

  function handleVideoDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    setVideoImport((current) => ({ ...current, dragActive: false }));
  }

  function handleVideoDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer?.files?.[0];
    setVideoImport((current) => ({ ...current, dragActive: false }));
    handleDesktopVideoFile(file, "drag-drop");
  }

  async function handleRouteChange(nextRoute) {
    setRoute(nextRoute);
    if (session) {
      const snapshot = await desktopAuthClient.savePreferences({ lastRoute: nextRoute }).catch(() => null);
      if (snapshot) setAuthState(snapshot);
    }
  }

  async function submitLogin() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const snapshot = await desktopAuthClient.login(loginForm);
      setAuthState(snapshot);
      setRoute(typeof window !== "undefined" && window.location.pathname.startsWith("/cockpit") ? "dashboard" : (snapshot.activeSession?.preferences?.lastRoute || "dashboard"));
      setScreen("app");
      setInfo("Connexion reussie.");
      await refreshSecurityEvents();
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function submitSignup() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      if (!signupForm.acceptTerms) {
        throw new Error("Tu dois accepter les conditions locales d'utilisation.");
      }
      const snapshot = await desktopAuthClient.createAccount(signupForm);
      setAuthState(snapshot);
      setRoute("dashboard");
      setScreen("app");
      setInfo("Compte local cree avec succes.");
      await refreshSecurityEvents();
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function submitUnlock() {
    setBusy(true);
    setError("");
    try {
      const snapshot = await desktopAuthClient.unlockSession(unlockPassword);
      setUnlockPassword("");
      setAuthState(snapshot);
      setScreen("app");
      setInfo("Session dverrouille.");
      await refreshSecurityEvents();
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function submitPasswordChange() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      if (!passwordForm.currentPassword || !passwordForm.newPassword) {
        throw new Error("Renseigne le mot de passe actuel et le nouveau mot de passe.");
      }
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        throw new Error("La confirmation du nouveau mot de passe est invalide.");
      }
      const snapshot = await desktopAuthClient.changePassword(passwordForm);
      setAuthState(snapshot);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setInfo("Mot de passe mis a jour localement.");
      await refreshSecurityEvents();
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function submitPasswordReset() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      if (resetForm.newPassword !== resetForm.confirmPassword) {
        throw new Error("La confirmation du mot de passe reinitialise est invalide.");
      }
      await desktopAuthClient.resetPassword(resetForm);
      setResetForm({ identifier: "", recoveryPhrase: "", newPassword: "", confirmPassword: "" });
      setScreen("login");
      setInfo("Mot de passe reinitialise. Tu peux maintenant te connecter.");
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    setError("");
    try {
      const snapshot = await desktopAuthClient.logout();
      setAuthState(snapshot);
      setScreen(snapshot.hasAccounts ? "login" : "welcome");
      setRoute("dashboard");
      setInfo("Session fermee proprement.");
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function handleLock() {
    setBusy(true);
    setError("");
    try {
      const snapshot = await desktopAuthClient.lockSession();
      setAuthState(snapshot);
      setScreen("locked");
      setInfo("Session verrouille.");
      await refreshSecurityEvents();
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const snapshot = await desktopAuthClient.updateProfile(profileForm);
      setAuthState(snapshot);
      setInfo("Profil local mis a jour.");
      await refreshSecurityEvents();
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  async function savePreferences() {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const snapshot = await desktopAuthClient.savePreferences(settingsForm);
      setAuthState(snapshot);
      setInfo("Preferences desktop enregistrees.");
    } catch (nextError) {
      setError(String(nextError?.message || nextError));
    } finally {
      setBusy(false);
    }
  }

  const latestBundle = backendData.latestBundle || null;
  const videoDashboard = backendData.videoDashboard || null;
  const historyItems = Array.isArray(backendData.history) ? backendData.history : [];
  const latestSummary = latestBundle?.summary || {};
  const latestSegments = Array.isArray(latestBundle?.segment_diagnostic?.segments)
    ? latestBundle.segment_diagnostic.segments
    : Array.isArray(latestBundle?.screening?.segments)
      ? latestBundle.screening.segments
      : [];
  const latestActions = Array.isArray(latestBundle?.roadmap?.actions) ? latestBundle.roadmap.actions : [];
  const latestAlerts = Array.isArray(latestBundle?.real_time_alerts?.alerts)
    ? latestBundle.real_time_alerts.alerts
    : Array.isArray(latestBundle?.real_time_alerts)
      ? latestBundle.real_time_alerts
      : Array.isArray(latestBundle?.five_dimensions?.expert_mode?.alerts)
        ? latestBundle.five_dimensions.expert_mode.alerts
        : [];
  const latestFiveDimensions = latestBundle?.five_dimensions || {};
  const reportSections = latestBundle?.report_sections || {};
const backendGapAnalysis =
  latestBundle?.gap_analysis ||
  latestSummary?.gap_analysis ||
  {};

const activeVideoAnalysis =
  latestBundle ||
  latestSummary ||
  history?.[0] ||
  {};

const computedGapAnalysis = computePrescritReelComparison({
  analysis: activeVideoAnalysis,
  station:
    latestBundle?.station ||
    latestSummary?.station ||
    activeVideoAnalysis?.station ||
    "",
  scenario:
    latestBundle?.scenario ||
    latestSummary?.scenario ||
    activeVideoAnalysis?.scenario ||
    "",
  task:
    latestBundle?.task ||
    latestSummary?.task ||
    activeVideoAnalysis?.task ||
    "",
  filename:
    latestBundle?.filename ||
    latestSummary?.filename ||
    activeVideoAnalysis?.filename ||
    "",
});

const gapAnalysis =
  backendGapAnalysis?.expected?.cycle_time_sec ||
  backendGapAnalysis?.expected?.cadence_per_min
    ? backendGapAnalysis
    : computedGapAnalysis;  const fatigueDrift = latestBundle?.fatigue_drift || {};
  const psychosocial = latestBundle?.psychosocial_overlay || {};
  const roi = latestBundle?.roi || {};
  const mediaBundle = latestBundle?.media_bundle || {};
  const blueprint = latestBundle?.report_blueprint || latestBundle?.report_manifest || {};
  const topSegments = latestSegments.slice(0, 5);
  const topActions = latestActions.slice(0, 6);
  const activeNav = NAV_ITEMS.find((item) => item.key === route) || NAV_ITEMS[0];
  const latestAnalysisId = historyItems[0]?.id || latestBundle?.analysis?.id || latestBundle?.analysis_id || null;
  const dataQuality = latestSummary?.data_quality || {};
  const hasActiveVideoAnalysis = Boolean(
  latestBundle ||
  latestSummary ||
  historyItems?.length ||
  history?.length
);

const strictVideoReady = Boolean(
  videoDashboard?.evidence_gate?.eligible || hasActiveVideoAnalysis
);

  const formatDateTime = (value) => {
    if (!value) return "non renseigne";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const toneFromScore = (value) => {
    const score = Number(value || 0);
    if (score >= 80) return "#ff6b7b";
    if (score >= 60) return "#ffb06b";
    if (score >= 40) return "#f7df7a";
    return "#83e7ff";
  };
const activeCockpitAnalysis =
  latestBundle ||
  latestSummary ||
  historyItems?.[0] ||
  history?.[0] ||
  {};

const activeCockpitSummary =
  activeCockpitAnalysis?.scientific_summary ||
  activeCockpitAnalysis?.summary ||
  activeCockpitAnalysis?.result?.scientific_summary ||
  activeCockpitAnalysis?.result ||
  activeCockpitAnalysis ||
  {};

const activeCockpitHeatmap =
  activeCockpitSummary?.heatmap ||
  activeCockpitAnalysis?.heatmap ||
  activeCockpitAnalysis?.result?.heatmap ||
  {};

const activeCockpitTopSegmentsFromHeatmap = Object.entries(activeCockpitHeatmap)
  .map(([segment, value]) => ({
    segment,
    label_fr: segment,
    segment_score: Number(value) || 0,
    probable_disorder: `Contrainte dominante dtecte sur ${segment}`,
  }))
  .filter((item) => item.segment_score > 0)
  .sort((a, b) => b.segment_score - a.segment_score)
  .slice(0, 6);

const effectiveTopSegments =
  Array.isArray(topSegments) && topSegments.length
    ? topSegments
    : activeCockpitTopSegmentsFromHeatmap;

const confidenceLabel =
  Number(activeCockpitSummary?.confidence_index) ||
  Number(latestBundle?.segment_diagnostic?.confidence?.confidence_index) ||
  0;

const globalRisk =
  Number(activeCockpitSummary?.global_risk_score) ||
  Number(activeCockpitSummary?.overall_risk_score) ||
  Number(activeCockpitSummary?.risk_score) ||
  Number(activeCockpitSummary?.composite_score) ||
  Number(effectiveTopSegments?.[0]?.segment_score) ||
  0;

const conformityScore =
  Number(activeCockpitSummary?.conformity_score) ||
  Math.max(0, 100 - Number(gapAnalysis?.deviation_score || 0));

const fatigueScore =
  Number(fatigueDrift?.fatigue_drift_score) ||
  Number(activeCockpitSummary?.fatigue_index) ||
  Number(activeCockpitSummary?.fatigue_drift) ||
  0;

const psychosocialScore =
  Number(activeCockpitSummary?.psychosocial_score) ||
  Number(activeCockpitSummary?.psychosocial_overlay) ||
  Number(activeCockpitSummary?.karasek_score) ||
  0;

const lastAnalysesCount =
  Array.isArray(historyItems) && historyItems.length
    ? historyItems.length
    : Array.isArray(history) && history.length
      ? history.length
      : hasActiveVideoAnalysis
        ? 1
        : 0;

 const dashboardMetrics = [
  {
    label: "Risque global estime",
    value: globalRisk > 0 ? `${Math.round(globalRisk)}/100` : " calculer",
  },
  {
    label: "Confiance du modle",
    value: confidenceLabel > 0 ? `${Math.round(confidenceLabel)}%` : " consolider",
  },
  {
    label: "Conformite prescrit / reel",
    value: `${Math.round(Number(conformityScore || 0))}%`,
  },
  {
    label: "Fatigue drift",
    value: fatigueScore > 0 ? `${Math.round(fatigueScore)}/100` : " calculer",
  },
  {
    label: "Psychosocial overlay",
    value: psychosocialScore > 0 ? `${Math.round(psychosocialScore)}/100` : " documenter",
  },
  {
    label: "Sessions analyses",
    value: `${lastAnalysesCount} matched sessions`,
  },
];


 function renderDashboardPage() {
  const mainScore = executiveCompositeScore || compositeScore;
  const mainRisk = executiveDeepRisk || globalDeepRisk;
  const mainConfidence = executiveConfidenceIndex || confidenceIndex;
  const mainPredictiveScore = executivePredictiveScore || predictiveMultiScore;
  const mainRiskColor = executiveRiskColor || riskColor || "#70f5d8";

  return (
    <DesktopPageFrame
      title="ErgoPulse Command Center"
      subtitle="تحليل ذكي لمخاطر الهندسة البشرية في محطات العمل المعاصرة"
      right={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={() => handleRouteChange("video")} style={primaryButtonStyle()}>
            Start Video Scan
          </button>

          <button type="button" onClick={() => handleRouteChange("workspace")} style={ghostButtonStyle()}>
            Open Full Lab
          </button>
        </div>
      }
    >
      <PremiumFloatingAlert error={error || backendData.error} successMsg={info} />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gap: 22,
        }}
      >
        <DeepTechBackground P={P} />

        <section
          style={{
            position: "relative",
            overflow: "clip",
            minHeight: 360,
            padding: 30,
            borderRadius: 38,
            border: "1px solid rgba(255,255,255,0.12)",
            background:
              "linear-gradient(135deg, rgba(13, 24, 54, 0.96), rgba(8, 48, 58, 0.92) 45%, rgba(215, 255, 54, 0.1))",
            boxShadow: "0 35px 120px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 520,
              height: 520,
              right: -170,
              top: -190,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(112,245,216,0.32), rgba(131,231,255,0.12), transparent 68%)",
              filter: "blur(4px)",
            }}
          />

          <div
            style={{
              position: "absolute",
              width: 300,
              height: 300,
              left: "42%",
              bottom: -150,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,176,107,0.22), transparent 70%)",
            }}
          />

          <div
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "1.05fr 0.95fr",
              gap: 28,
              alignItems: "center",
            }}
          >
            <div style={{ display: "grid", gap: 22 }}>
              <div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 13px",
                    borderRadius: 999,
                    background: "rgba(112,245,216,0.12)",
                    border: "1px solid rgba(112,245,216,0.24)",
                    color: "#70f5d8",
                    fontSize: 12,
                    fontWeight: 900,
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                  }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: "#70f5d8" }} />
                  Live Ergonomic Intelligence
                </div>

                <h1
                  style={{
                    margin: "18px 0 10px",
                    maxWidth: 760,
                    fontSize: 56,
                    lineHeight: 0.95,
                    letterSpacing: -2.6,
                    color: "var(--desktop-text-primary)",
                  }}
                >
                  Decode posture risk before it becomes injury.
                </h1>

                <p
                  style={{
                    margin: 0,
                    maxWidth: 680,
                    fontSize: 15,
                    lineHeight: 1.8,
                    color: "var(--desktop-text-secondary)",
                  }}
                >
                  A premium decision cockpit for TMS risk, video evidence,
                  biomechanical stress, fatigue drift, and prevention priorities.
                </p>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                  gap: 12,
                }}
              >
                <StatCard label="AI Score" value={mainScore ? Math.round(mainScore) : "--"} helper="/100" tone={mainRiskColor} />
                <StatCard label="Risk" value={mainRisk || "Pending"} helper="Global band" tone={mainRiskColor} />
                <StatCard label="Confidence" value={mainConfidence ? `${Math.round(mainConfidence)}%` : "--"} helper="Evidence index" tone="#83e7ff" />
                <StatCard label="Forecast" value={mainPredictiveScore ? Math.round(mainPredictiveScore) : "--"} helper="Predictive score" tone="#ffb06b" />
              </div>
            </div>

            <div
              style={{
                position: "relative",
                minHeight: 300,
                display: "grid",
                placeItems: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 270,
                  height: 270,
                  borderRadius: "50%",
                  border: "1px solid rgba(255,255,255,0.12)",
                  background:
                    "conic-gradient(from 180deg, rgba(112,245,216,0.9), rgba(131,231,255,0.32), rgba(255,176,107,0.5), rgba(112,245,216,0.9))",
                  boxShadow: "0 0 70px rgba(112,245,216,0.18)",
                }}
              />

              <div
                style={{
                  position: "relative",
                  width: 220,
                  height: 220,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  background:
                    "linear-gradient(145deg, rgba(7,13,30,0.98), rgba(20,35,64,0.94))",
                  border: "1px solid rgba(255,255,255,0.16)",
                  boxShadow: "inset 0 0 35px rgba(255,255,255,0.04)",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: 68,
                      lineHeight: 1,
                      fontWeight: 950,
                      letterSpacing: -3,
                      color: mainRiskColor,
                    }}
                  >
                    {mainScore ? Math.round(mainScore) : "--"}
                  </div>

                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 12,
                      fontWeight: 900,
                      letterSpacing: 1.1,
                      textTransform: "uppercase",
                      color: "var(--desktop-text-secondary)",
                    }}
                  >
                    Ergonomic Index
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.15fr 0.85fr",
            gap: 18,
          }}
        >
          <QuantumTwinPanel
            P={P}
            heatmap={heatmap}
            risk={risk}
            activeBodySegment={activeBodySegment}
            setActiveBodySegment={setActiveBodySegment}
          />

          <ShellCard title="Critical Body Map" subtitle="Priority zones ranked by biomechanical pressure.">
            <div style={{ display: "grid", gap: 12 }}>
              {effectiveTopSegments.length ? (
                effectiveTopSegments.slice(0, 5).map((segment, index) => (
                  <div
                    key={segment.segment}
                    style={{
                      display: "grid",
                      gap: 8,
                      padding: 14,
                      borderRadius: 20,
                      background:
                        index === 0
                          ? "linear-gradient(135deg, rgba(255,176,107,0.16), rgba(255,255,255,0.045))"
                          : "rgba(255,255,255,0.045)",
                      border: "1px solid rgba(255,255,255,0.09)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                      <strong style={{ fontSize: 13 }}>{segment.label_fr}</strong>
                      <strong style={{ color: toneFromScore(segment.segment_score) }}>
                        {Math.round(segment.segment_score)}
                      </strong>
                    </div>

                    <div
                      style={{
                        height: 8,
                        borderRadius: 999,
                        overflow: "hidden",
                        background: "rgba(255,255,255,0.08)",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, Math.max(0, segment.segment_score || 0))}%`,
                          height: "100%",
                          borderRadius: 999,
                          background: toneFromScore(segment.segment_score),
                        }}
                      />
                    </div>

                    <div style={{ fontSize: 11, lineHeight: 1.5, color: "var(--desktop-text-secondary)" }}>
                      {segment.probable_disorder}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
                  No segment risk detected yet. Run a video scan.
                </div>
              )}
            </div>
          </ShellCard>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "0.8fr 1.2fr",
            gap: 18,
          }}
        >
          <ShellCard title="Mission Control" subtitle="Current operational state.">
            <MetricList
              items={[
                { label: "Analyses loaded", value: lastAnalysesCount },
                {
                  label: "Global risk",
                  value: globalRisk > 0 ? `${Math.round(globalRisk)}/100` : "Pending",
                },
                {
                  label: "Active alerts",
                  value: latestAlerts.length,
                },
                {
                  label: "Video engine",
                  value: (latestSummary?.video_analysis_available ?? dataQuality?.video_analysis_available)
                    ? "Online"
                    : "Fallback",
                },
                {
                  label: "Reliability",
                  value: latestSummary?.data_reliability || dataQuality?.data_reliability || "Unknown",
                },
              ]}
            />
          </ShellCard>

          <ScientificEvaluationMatrix P={P} analysis={executiveAnalysis} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 18,
          }}
        >
          <ShellCard title="Live Alerts" subtitle="Signals requiring attention.">
            <div style={{ display: "grid", gap: 10 }}>
              {latestAlerts.length ? (
                latestAlerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id || `${alert.type}-${alert.segment || "x"}`}
                    style={{
                      padding: 14,
                      borderRadius: 18,
                      background: "linear-gradient(135deg, rgba(255,107,123,0.13), rgba(255,255,255,0.04))",
                      border: "1px solid rgba(255,107,123,0.18)",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 900 }}>
                      {alert.title || alert.type || "Critical alert"}
                    </div>

                    <div style={{ marginTop: 5, fontSize: 11, lineHeight: 1.6, color: "var(--desktop-text-secondary)" }}>
                      {alert.message || alert.description || "Threshold requires verification."}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
                  No critical alert detected.
                </div>
              )}
            </div>
          </ShellCard>

          <ShellCard title="Prevention Moves" subtitle="Recommended quick wins.">
            <div style={{ display: "grid", gap: 10 }}>
              {topActions.length ? (
                topActions.slice(0, 4).map((action, index) => (
                  <div
                    key={action.id || `${action.category}-${index}`}
                    style={{
                      padding: 14,
                      borderRadius: 18,
                      background: "rgba(112,245,216,0.07)",
                      border: "1px solid rgba(112,245,216,0.14)",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 900 }}>
                      {action.title || action.category || `Action ${index + 1}`}
                    </div>

                    <div style={{ marginTop: 5, fontSize: 11, lineHeight: 1.6, color: "var(--desktop-text-secondary)" }}>
                      {action.description ||
                        action.rationale ||
                        action.expected_impact ||
                        "Priority prevention action."}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
                  Recommendations will appear after analysis.
                </div>
              )}
            </div>
          </ShellCard>

          <DNASpiralHistory P={P} history={history} onSelect={selectHistoryItem} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
          }}
        >
          <StressMannequins P={P} visuals={stressVisuals} />
          <SimulationRoadmap P={P} actions={actionPlan} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 18,
          }}
        >
          <ScientificMediaDemoLab P={P} />
          <TextileEvidenceGrid P={P} />
          <ReliabilityProtocolPanel P={P} />
        </div>
      </div>
    </DesktopPageFrame>
  );
}
  function renderVideoPage() {
    const selectedFile = videoImport.file;
    const validation = videoImport.validation;
    const uploaded = videoImport.uploaded;
    const analysis = videoImport.analysis;
    return (
      <DesktopPageFrame
        title="Analyse video"
        subtitle="Entree desktop rapide pour importer une video, glisser-deposer des medias et rejoindre le cockpit d'analyse existant."
        right={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={openNativeVideoPicker} style={primaryButtonStyle()}>
              Choisir une video
            </button>
            <button type="button" onClick={() => handleRouteChange("workspace")} style={ghostButtonStyle()}>
              Basculer vers le cockpit
            </button>
          </div>
        }
      >
        <input ref={fileInputRef} type="file" accept="video/*,.mp4,.mov,.avi,.mkv,.webm" style={{ display: "none" }} onChange={handleVideoInputChange} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr", gap: 16 }}>
          <ShellCard title="Zone d'import desktop" subtitle="Selection native, drag & drop et reprise du dernier workspace.">
            <div
              onClick={openNativeVideoPicker}
              onDragOver={handleVideoDragOver}
              onDragEnter={handleVideoDragOver}
              onDragLeave={handleVideoDragLeave}
              onDrop={handleVideoDrop}
              style={{
                borderRadius: 24,
                border: `1px dashed ${videoImport.dragActive ? "rgba(131,231,255,0.86)" : "rgba(131,231,255,0.30)"}`,
                minHeight: 260,
                display: "grid",
                placeItems: "center",
                background: videoImport.dragActive ? "rgba(131,231,255,0.10)" : "rgba(255,255,255,0.03)",
                textAlign: "center",
                padding: 24,
                cursor: "pointer",
                transition: "all 160ms ease",
              }}
            >
              <div style={{ display: "grid", gap: 12, justifyItems: "center", maxWidth: 520 }}>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Glisse une video ici ou clique pour ouvrir le selecteur natif</div>
                <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
                  Formats acceptes: {ALLOWED_VIDEO_EXTENSIONS.join(", ")}. La video est validee puis envoyee vers le backend desktop.
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  <button type="button" onClick={(event) => { event.stopPropagation(); openNativeVideoPicker(); }} style={primaryButtonStyle()}>
                    Ouvrir une video
                  </button>
                  <button type="button" onClick={(event) => { event.stopPropagation(); handleRouteChange("workspace"); }} style={ghostButtonStyle()}>
                    Continuer dans le cockpit
                  </button>
                </div>
                {selectedFile ? (
                  <div style={{ ...cardStyle(), width: "100%", padding: 14, textAlign: "left" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: "#fafafa" }}>{selectedFile.name}</div>
                        <div style={{ marginTop: 4, fontSize: 11, color: "var(--desktop-text-secondary)" }}>
                          {formatBytes(selectedFile.size)} | {selectedFile.type || "type video non renseign"} | source: {uploaded ? "backend" : "local"}
                        </div>
                      </div>
                      <div style={{ fontSize: 11, color: validation?.accepted ? "#83e7ff" : "#ff9fa8" }}>
                        {videoImport.busy ? "Upload en cours..." : validation?.accepted ? "Format valide" : "Format  corriger"}
                      </div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 11, color: "var(--desktop-text-secondary)" }}>
                      Extension: {validation?.extension || getFileExtension(selectedFile.name) || "derived"} | vrification: {validation?.reason || "locale"}
                    </div>
                    {uploaded?.video_path ? (
                      <div style={{ marginTop: 8, fontSize: 11, color: "#59d5c6" }}>
                        Video importee dans: {uploaded.video_path}
                      </div>
                    ) : null}
                    {analysis?.analysis_id ? (
                      <div style={{ marginTop: 8, fontSize: 11, color: "#83e7ff" }}>
                        Analyse creee: #{analysis.analysis_id} | risque: {analysis?.scientific_summary?.risk_band || analysis?.scientific_summary?.risk || "estime"} | confiance: {analysis?.scientific_summary?.confidence_index ?? "n/a"}
                      </div>
                    ) : null}
                    {videoImport.error ? (
                      <div style={{ marginTop: 8, fontSize: 11, color: "#ff9fa8" }}>
                        {videoImport.error}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </ShellCard>
          <ShellCard title="Dernier contexte video" subtitle="Conserve les m?tadonnees existantes et les raccourcis utiles.">
            <MetricList
              items={[
                { label: "Derniere analyse", value: latestAnalysisId ? `#${latestAnalysisId}` : "aucune" },
                { label: "Duree video", value: latestSummary?.duration_sec ? `${Math.round(latestSummary.duration_sec)} s` : "non disponible" },
                { label: "Cadence estimee", value: latestSummary?.frequency_per_min ? `${latestSummary.frequency_per_min}/min` : " calculer" },
                { label: "Mode d'ouverture", value: "Desktop native + cockpit web preserve" },
                { label: "Derniere video choisie", value: selectedFile?.name || "aucune" },
                { label: "Etat d'import", value: videoImport.busy ? "upload et analyse en cours" : analysis ? "analyse terminee" : uploaded ? "video envoyee au backend" : "attente de selection" },
                { label: "Dernier score reel", value: analysis?.scientific_summary?.global_risk_score ? `${Math.round(analysis.scientific_summary.global_risk_score)}/100` : latestSummary?.global_risk_score ? `${Math.round(latestSummary.global_risk_score)}/100` : "non disponible" },
              ]}
            />
          </ShellCard>
        </div>
      </DesktopPageFrame>
    );
  }

 
function renderScreeningPage() {
  const segments = [
    {
      name: "Epaule droite",
      region: "Membre superieur",
      score: 78,
      severity: "eleve",
      frequency: "Tres frequente",
      exposure: "Elevee",
      confidence: 0.86,
      probableMechanism: "Abduction repetee, elevation du bras, maintien statique intermittant",
      scientificNote:
        "Signal compatible avec une sollicitation repetitive de l'epaule, a confirmer par observation video et analyse du geste reel.",
      quickAction: "Revoir hauteur de travail et amplitude gestuelle",
      structuralAction: "Adapter poste, cadence et organisation des prises matiere",
      expectedBenefit: "Reduction de la contrainte proximale et baisse de la fatigue cumulative",
    },
    {
      name: "Poignet droit",
      region: "Membre superieur",
      score: 84,
      severity: "critique",
      frequency: "Tres frequente",
      exposure: "Elevee",
      confidence: 0.91,
      probableMechanism: "Precision repetitive, deviation du poignet, micro-ajustements frequents",
      scientificNote:
        "Signal de vigilance fort, possiblement lie a la repetitivite fine et a la contrainte articulaire distale.",
      quickAction: "Limiter torsions fines et revoir outils / appuis",
      structuralAction: "Optimiser sequence gestuelle et micro-pauses actives",
      expectedBenefit: "Diminution du cumul biomecanique distal et amelioration du confort operatoire",
    },
    {
      name: "Rachis lombaire",
      region: "Tronc",
      score: 67,
      severity: "modere",
      frequency: "Frequente",
      exposure: "Moderee a elevee",
      confidence: 0.79,
      probableMechanism: "Flexions du tronc, manutention, ajustements posturaux repetes",
      scientificNote:
        "Signal coherent avec une exposition du tronc a des flexions ou repositionnements repetes.",
      quickAction: "Rapprocher matiere et reduire les flexions inutiles",
      structuralAction: "Reconfigur?er implantation, hauteur et flux de manutention",
      expectedBenefit: "Baisse de la contrainte lombaire et meilleur controle postural",
    },
    {
      name: "Cou droit",
      region: "Cou / tete",
      score: 58,
      severity: "modere",
      frequency: "Occasionnelle a frequente",
      exposure: "Moderee",
      confidence: 0.71,
      probableMechanism: "Orientation visuelle prolongee, controle fin, inclinaisons cervicales",
      scientificNote:
        "Signal a surveiller, potentiellement associe a une exigence visuelle ou de precision.",
      quickAction: "Ameliorer angle visuel et lisibilite du travail",
      structuralAction: "Optimiser eclairage, plan de travail et reperes visuels",
      expectedBenefit: "Reduction de la fatigue cervicale et visuelle",
    },
  ];

  const severityStyle = (severity) => {
    const key = String(severity || "").toLowerCase();
    if (key === "faible") return { bg: "#dcfce7", fg: "#166534", strong: "#15803d" };
    if (key === "modere") return { bg: "#fef3c7", fg: "#92400e", strong: "#d97706" };
    if (key === "eleve") return { bg: "#fee2e2", fg: "#991b1b", strong: "#dc2626" };
    if (key === "critique") return { bg: "#fce7f3", fg: "#9d174d", strong: "#db2777" };
    return { bg: "#e2e8f0", fg: "#334155", strong: "#64748b" };
  };

  const toPct = (value) => `${Math.max(4, Math.min(100, Number(value) || 0))}%`;

  const screeningColors = {
    pageText: "#17243d",
    title: "#0f2a56",
    muted: "#475569",
    cardBg: "#ffffff",
    softBg: "#f8fbff",
    headerBg: "#eef6ff",
    border: "#cbd5e1",
    borderSoft: "#dbe4f0",
    rowBorder: "#e2e8f0",
    barTrack: "#dbe4f0",
  };
const smartStatCardStyle = {
  background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
  border: `1px solid ${screeningColors.borderSoft}`,
  borderRadius: 20,
  padding: 16,
  boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
  color: screeningColors.pageText,
};

const smartStatLabelStyle = {
  color: screeningColors.muted,
  fontSize: 12,
  fontWeight: 900,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
};

const smartStatValueStyle = {
  color: screeningColors.title,
  fontSize: 30,
  fontWeight: 950,
  lineHeight: 1.1,
  marginTop: 8,
};

const smartStatMetaStyle = {
  color: screeningColors.muted,
  fontSize: 12,
  lineHeight: 1.45,
  marginTop: 8,
};

const narrativeBlockStyle = {
  background:"rgba(13, 17, 10, 0.95)",
  border: `1px solid ${screeningColors.borderSoft}`,
  borderRadius: 18,
  padding: 16,
  color: screeningColors.pageText,
  lineHeight: 1.65,
  fontSize: 14,
  fontWeight: 600,
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
};

  const enrichedSegments = segments.map((segment) => {
    const exposureWeight =
      String(segment.exposure || "").toLowerCase().includes("elevee") ? 1 :
      String(segment.exposure || "").toLowerCase().includes("moderee") ? 0.72 :
      0.45;

    const priorityIndex = Math.round(
      (Number(segment.score || 0) * 0.5) +
      (Number(segment.confidence || 0) * 100 * 0.3) +
      (exposureWeight * 100 * 0.2)
    );

    return {
      ...segment,
      priorityIndex,
    };
  });

  const sortedSegments = [...enrichedSegments].sort((a, b) => b.priorityIndex - a.priorityIndex);

  const stats = {
    totalSegments: sortedSegments.length,
    criticalCount: sortedSegments.filter((s) => ["critique", "eleve"].includes(String(s.severity).toLowerCase())).length,
    avgConfidence: sortedSegments.length
      ? (sortedSegments.reduce((sum, s) => sum + Number(s.confidence || 0), 0) / sortedSegments.length).toFixed(2)
      : "0.00",
    avgPriority: sortedSegments.length
      ? Math.round(sortedSegments.reduce((sum, s) => sum + Number(s.priorityIndex || 0), 0) / sortedSegments.length)
      : 0,
  };

  const topSegmentsText = sortedSegments
    .slice(0, 3)
    .map((s) => s.name.toLowerCase())
    .join(", ");

  return (
    <DesktopPageFrame
      title="Screening TMS"
      subtitle="Depistage probable par segment corporel avec priorisation prevention, en langage prudent, scientifique et oriente action."
    >
          <div
      className="screening-tms-visibility-fix"
      style={{
        width: "100%",
        maxWidth: 1320,
        margin: "0 auto",
        padding: "0 24px 32px",
        display: "grid",
        gap: 22,
        color: "#F8FAFC",
      }}
    >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <div style={smartStatCardStyle}>
            <div style={smartStatLabelStyle}>Segments visibles</div>
            <div style={smartStatValueStyle}>{stats.totalSegments}</div>
            <div style={smartStatMetaStyle}>Segments actuellement qualifies dans le screening</div>
          </div>

          <div style={smartStatCardStyle}>
            <div style={smartStatLabelStyle}>Niveau d'alerte</div>
            <div style={smartStatValueStyle}>{stats.criticalCount}</div>
            <div style={smartStatMetaStyle}>Segments de priorite elevee ou critique</div>
          </div>

          <div style={smartStatCardStyle}>
            <div style={smartStatLabelStyle}>Confiance moyenne</div>
            <div style={smartStatValueStyle}>{stats.avgConfidence}</div>
            <div style={smartStatMetaStyle}>Robustesse moyenne du screening automatique</div>
          </div>

          <div style={smartStatCardStyle}>
            <div style={smartStatLabelStyle}>Indice smart priority</div>
            <div style={smartStatValueStyle}>{stats.avgPriority}</div>
            <div style={smartStatMetaStyle}>Combinaison score, exposition et confiance</div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 22,
          }}
        >
<ShellCard
  title="Body map textuelle intelligente  corps humain reel"
  subtitle="Carte corporelle anatomique relle des segments exposs avec hotspots TMS."
>
  <div
    style={{
      width: "100%",
      maxWidth: 1180,
      margin: "0 auto",
      display: "grid",
      gap: 22,
    }}
  >
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(340px, 0.9fr) minmax(420px, 1.1fr)",
        gap: 22,
        alignItems: "stretch",
      }}
    >
      <div
        style={{
          position: "relative",
          minHeight: 620,
          borderRadius: 28,
          overflow: "hidden",
          border: "1px solid rgba(191, 215, 255, 0.75)",
          background:
            "radial-gradient(circle at 50% 18%, rgba(41,121,212,0.20), transparent 34%), linear-gradient(180deg, #f8fbff 0%, #ffffff 48%, #eef6ff 100%)",
          boxShadow:
            "0 28px 70px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255,255,255,0.95)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(30,95,168,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(30,95,168,0.06) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            opacity: 0.8,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 5,
            padding: 22,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 12px",
              borderRadius: 999,
              background: "#eaf2ff",
              border: "1px solid #bfd7ff",
              color: "#0f2a56",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            Carte anatomique TMS
          </div>

          <h3
            style={{
              margin: "14px 0 6px",
              color: "#0f2a56",
              fontSize: 24,
              lineHeight: 1.1,
              fontWeight: 900,
            }}
          >
            Carte corporelle des segments exposs
          </h3>

          <p
            style={{
              margin: 0,
              color: "#475569",
              fontSize: 13,
              lineHeight: 1.55,
              maxWidth: 350,
            }}
          >
            Visualisation des zones corporelles prioritaires : paule, poignet,
            rachis lombaire et cou.
          </p>
        </div>

        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "57%",
            transform: "translate(-50%, -50%)",
            width: "88%",
            maxWidth: 410,
            height: 520,
            zIndex: 2,
          }}
        >
          <img
            src="/reference-media/body-map/human-body-real.png.jpg"
            alt="Carte corporelle anatomique TMS"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              filter:
                "drop-shadow(0 18px 28px rgba(15, 23, 42, 0.18)) saturate(1.05) contrast(1.05)",
              userSelect: "none",
              pointerEvents: "none",
            }}
          />

          <div
            title="paule droite  exposition leve"
            style={{
              position: "absolute",
              left: "66%",
              top: "28%",
              width: 78,
              height: 78,
              borderRadius: 999,
              background:
                "radial-gradient(circle, rgba(220,38,38,0.78) 0%, rgba(220,38,38,0.28) 48%, rgba(220,38,38,0) 72%)",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 28px rgba(220,38,38,0.48)",
              border: "1px solid rgba(220,38,38,0.45)",
            }}
          />

          <div
            title="Poignet droit  exposition critique"
            style={{
              position: "absolute",
              left: "76%",
              top: "56%",
              width: 72,
              height: 72,
              borderRadius: 999,
              background:
                "radial-gradient(circle, rgba(219,39,119,0.86) 0%, rgba(219,39,119,0.32) 48%, rgba(219,39,119,0) 74%)",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 32px rgba(219,39,119,0.55)",
              border: "1px solid rgba(219,39,119,0.55)",
            }}
          />

          <div
            title="Rachis lombaire  exposition modre"
            style={{
              position: "absolute",
              left: "50%",
              top: "55%",
              width: 104,
              height: 86,
              borderRadius: 999,
              background:
                "radial-gradient(circle, rgba(217,119,6,0.78) 0%, rgba(217,119,6,0.26) 52%, rgba(217,119,6,0) 76%)",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 30px rgba(217,119,6,0.42)",
              border: "1px solid rgba(217,119,6,0.42)",
            }}
          />

          <div
            title="Cou droit  exposition modre"
            style={{
              position: "absolute",
              left: "56%",
              top: "17%",
              width: 62,
              height: 62,
              borderRadius: 999,
              background:
                "radial-gradient(circle, rgba(217,119,6,0.72) 0%, rgba(217,119,6,0.24) 52%, rgba(217,119,6,0) 76%)",
              transform: "translate(-50%, -50%)",
              boxShadow: "0 0 24px rgba(217,119,6,0.38)",
              border: "1px solid rgba(217,119,6,0.42)",
            }}
          />

          {[
            {
              label: "Cou droit",
              value: "Modr",
              left: "62%",
              top: "9%",
              color: "#d97706",
            },
            {
              label: "paule droite",
              value: "lev",
              left: "78%",
              top: "23%",
              color: "#dc2626",
            },
            {
              label: "Poignet droit",
              value: "Critique",
              left: "82%",
              top: "47%",
              color: "#db2777",
            },
            {
              label: "Lombaire",
              value: "Modr",
              left: "57%",
              top: "64%",
              color: "#d97706",
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                position: "absolute",
                left: item.left,
                top: item.top,
                transform: "translate(-50%, -50%)",
                padding: "6px 9px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.92)",
                border: `1px solid ${item.color}`,
                boxShadow: "0 10px 22px rgba(15,23,42,0.12)",
                backdropFilter: "blur(10px)",
                color: "#0f2a56",
                fontSize: 11,
                fontWeight: 900,
                whiteSpace: "nowrap",
                zIndex: 6,
              }}
            >
              <span style={{ color: item.color }}></span> {item.label}
              <div
                style={{
                  marginTop: 2,
                  color: item.color,
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            right: 18,
            bottom: 18,
            zIndex: 6,
            display: "grid",
            gap: 8,
            width: 170,
          }}
        >
          {[
            ["Critique", "#db2777"],
            ["lev", "#dc2626"],
            ["Modr", "#d97706"],
          ].map(([label, color]) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 10px",
                borderRadius: 14,
                background: "rgba(255,255,255,0.88)",
                border: "1px solid rgba(203,213,225,0.92)",
                color: "#17243d",
                fontSize: 12,
                fontWeight: 850,
                backdropFilter: "blur(10px)",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: color,
                  boxShadow: `0 0 18px ${color}`,
                }}
              />
              {label}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(260px, 1fr))",
          gap: 16,
          alignContent: "start",
        }}
      >
        {sortedSegments.map((segment) => {
          const sev = severityStyle(segment.severity);

          return (<div
              key={segment.name}
              style={{
                minWidth: 0,
                border: `1px solid ${screeningColors.border}`,
                borderRadius: 24,
                background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
                overflow: "hidden",
                boxShadow: "0 18px 42px rgba(15, 23, 42, 0.12)",
              }}
            >
              <div
                style={{
                  padding: "16px 18px",
                  borderBottom: `1px solid ${screeningColors.rowBorder}`,
                  background:
                    "linear-gradient(135deg, #eef6ff 0%, #ffffff 100%)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "flex-start",
                  }}
                >
                  <div>
                    <div
                      style={{
                        color: "#0f2a56",
                        fontSize: 18,
                        fontWeight: 900,
                        lineHeight: 1.12,
                      }}
                    >
                      {segment.name}
                    </div>
                    <div
                      style={{
                        marginTop: 7,
                        color: "#475569",
                        fontSize: 12,
                        fontWeight: 750,
                      }}
                    >
                      Rgion : {segment.region}
                    </div>
                  </div>

                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "7px 11px",
                      borderRadius: 999,
                      background: sev.bg,
                      color: sev.fg,
                      border: `1px solid ${sev.strong}`,
                      fontSize: 11,
                      fontWeight: 900,
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {segment.severity}
                  </span>
                </div>
              </div>

              <div style={{ padding: 18 }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 10,
                  }}
                >
                  {[
                    ["Score", segment.score],
                    ["Frequence", segment.frequency],
                    ["Exposition", segment.exposure],
                    ["Confiance", segment.confidence],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      style={{
                        border: "1px solid #e2e8f0",
                        background: "#ffffff",
                        borderRadius: 16,
                        padding: 12,
                      }}
                    >
                      <div
                        style={{
                          color: "#64748b",
                          fontSize: 11,
                          fontWeight: 850,
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {label}
                      </div>
                      <div
                        style={{
                          marginTop: 6,
                          color: "#0f2a56",
                          fontSize: 16,
                          fontWeight: 900,
                          lineHeight: 1.2,
                        }}
                      >
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 16 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      color: "#17243d",
                      fontSize: 13,
                      fontWeight: 850,
                      marginBottom: 8,
                    }}
                  >
                    <span>Priorit combine</span>
                    <span>{segment.priorityIndex}/100</span>
                  </div>

                  <div
                    style={{
                      width: "100%",
                      height: 14,
                      borderRadius: 999,
                      background: "#dbe4f0",
                      overflow: "hidden",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <div
                      style={{
                        width: toPct(segment.priorityIndex),
                        height: "100%",
                        background: `linear-gradient(90deg, ${sev.strong}, #1e5fa8)`,
                        borderRadius: 999,
                        boxShadow: `0 0 18px ${sev.strong}`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </div>
</ShellCard>
          <ShellCard
            title="Tableau segmentaire enrichi"
            subtitle="Score, severite, frequence, exposition, confiance, mecanisme probable et prudence scientifique."
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 980,
                  fontSize: 13,
                  background: "#ffffff",
                }}
              >
                <thead>
                  <tr>
                    {[
                      "Segment",
                      "Score",
                      "Severite",
                      "Frequence",
                      "Exposition",
                      "Confiance",
                      "Mecanisme probable",
                      "Lecture prudente",
                    ].map((header) => (
                      <th
                        key={header}
                        style={{
                          textAlign: "left",
                          padding: "11px 10px",
                          borderBottom: `1px solid ${screeningColors.border}`,
                          background: screeningColors.headerBg,
                          color: screeningColors.title,
                          fontSize: 12,
                          fontWeight: 900,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedSegments.map((segment) => {
                    const sev = severityStyle(segment.severity);
                    return (
                      <tr key={segment.name}>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.name}</td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.score}</td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "5px 10px",
                              borderRadius: 999,
                              background: sev.bg,
                              color: sev.fg,
                              border: `1px solid ${sev.strong}`,
                              fontSize: 12,
                              fontWeight: 900,
                            }}
                          >
                            {segment.severity}
                          </span>
                        </td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.frequency}</td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.exposure}</td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.confidence}</td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.probableMechanism}</td>
                        <td style={{ padding: 10, borderBottom: `1px solid ${screeningColors.rowBorder}`, color: screeningColors.pageText }}>{segment.scientificNote}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </ShellCard>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
          }}
        >
          <ShellCard
            title="Smart Priority Matrix"
            subtitle="Arbitrage prevention base sur la criticite combinee plutot que sur un seul score brut."
          >
            <div style={{ display: "grid", gap: 12, color: screeningColors.pageText }}>
              {sortedSegments.map((segment) => {
                const sev = severityStyle(segment.severity);

                return (<div
                    key={segment.name}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "180px 1fr 120px 120px",
                      gap: 12,
                      alignItems: "center",
                      border: `1px solid ${screeningColors.border}`,
                      borderRadius: 16,
                      padding: 14,
                      background: screeningColors.cardBg,
                      boxShadow: "0 8px 22px rgba(15, 23, 42, 0.06)",
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 900, color: screeningColors.title }}>
                      {segment.name}
                    </div>

                    <div
                      style={{
                        width: "100%",
                        height: 12,
                        borderRadius: 999,
                        background: "#e2e8f0",
                        overflow: "hidden",
                        border: `1px solid ${screeningColors.border}`,
                      }}
                    >
                      <div
                        style={{
                          width: toPct(segment.priorityIndex),
                          height: "100%",
                          background: sev.strong,
                          borderRadius: 999,
                        }}
                      />
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: screeningColors.title,
                        background: screeningColors.headerBg,
                        border: "1px solid #bfd7ff",
                        borderRadius: 999,
                        padding: "6px 10px",
                        textAlign: "center",
                      }}
                    >
                      Priorite {segment.priorityIndex}
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: screeningColors.muted,
                        background: "#f8fafc",
                        border: `1px solid ${screeningColors.borderSoft}`,
                        borderRadius: 999,
                        padding: "6px 10px",
                        textAlign: "center",
                      }}
                    >
                      Conf. {segment.confidence}
                    </div>
                  </div>
                );
              })}
            </div>
          </ShellCard>

         <ShellCard
  title="Narration scientifique automatique"
  subtitle="Synthese prudente, intelligible et exploitable pour l'ergonomie."
>
  <div style={{ display: "grid", gap: 12 }}>
    <div
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
        border: `1px solid ${screeningColors.borderSoft}`,
        borderRadius: 18,
        padding: 16,
        color: screeningColors.pageText,
        lineHeight: 1.65,
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
      }}
    >
      Le screening met en avant en priorite {topSegmentsText}. Cette lecture doit etre comprise comme un
      indicateur de vigilance ergonomique et non comme une conclusion diagnostique.
    </div>

    <div
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
        border: `1px solid ${screeningColors.borderSoft}`,
        borderRadius: 18,
        padding: 16,
        color: screeningColors.pageText,
        lineHeight: 1.65,
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
      }}
    >
      Les segments les plus saillants semblent associ?es a des combinaisons de repetitivite, precision gestuelle,
      elevation segmentaire et ajustements posturaux. La robustesse interpretative augmente lorsqu'on croise ces
      signaux avec la video, la chronoanalyse et l'activite reelle.
    </div>

    <div
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
        border: `1px solid ${screeningColors.borderSoft}`,
        borderRadius: 18,
        padding: 16,
        color: screeningColors.pageText,
        lineHeight: 1.65,
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
      }}
    >
      La priorisation prevention suggere d'agir d'abord sur les segments au plus fort indice combine,
      particulierement lorsque la severite, l'exposition et la confiance convergent.
    </div>
  </div>
</ShellCard>
        </div>

        <ShellCard
          title="Pistes de prevention ciblees"
          subtitle="Actions immediates, corrections structurelles et benefice attendu par segment."
        >
          <div style={{ display: "grid", gap: 12 }}>
            {sortedSegments.map((segment) => (
              <div
                key={segment.name}
                style={{
                  display: "grid",
                  gridTemplateColumns: "180px 1fr 1fr 1fr",
                  gap: 14,
                  border: `1px solid ${screeningColors.borderSoft}`,
                  borderRadius: 16,
                  padding: 14,
                  background: screeningColors.softBg,
                  color: screeningColors.pageText,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: screeningColors.title }}>
                    {segment.name}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 12, color: screeningColors.muted }}>
                    Region : {segment.region}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: screeningColors.title, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Action rapide
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, color: screeningColors.pageText, lineHeight: 1.5 }}>
                    {segment.quickAction}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: screeningColors.title, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Correction structurelle
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, color: screeningColors.pageText, lineHeight: 1.5 }}>
                    {segment.structuralAction}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: screeningColors.title, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Benefice attendu
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, color: screeningColors.pageText, lineHeight: 1.5 }}>
                    {segment.expectedBenefit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
} 

function renderFatiguePage() {
  const timeline = Array.isArray(fatigueDrift.timeline) ? fatigueDrift.timeline : [];

  const fatigueScore =
    fatigueDrift.fatigue_drift_score != null
      ? Math.round(fatigueDrift.fatigue_drift_score)
      : null;

  const dominantPattern = fatigueDrift.dominant_pattern || "a confirmer";
  const degradedSegment = (fatigueDrift.most_degraded_segments || [])[0] || "non determine";
  const vigilanceLevel = fatigueDrift.vigilance_level || "standard";

  const criticalBuckets = timeline
    .filter((bucket) => Number(bucket?.drift_score || 0) >= 60)
    .slice(0, 8);

  const timelineForDisplay = timeline.slice(0, 8);

  const vigilanceStyle = (level) => {
    const key = String(level || "").toLowerCase();
    if (key.includes("standard")) {
      return { bg: "#e2e8f0", fg: "#334155", strong: "#64748b" };
    }
    if (key.includes("surve")) {
      return { bg: "#fef3c7", fg: "#92400e", strong: "#d97706" };
    }
    if (key.includes("elev")) {
      return { bg: "#fee2e2", fg: "#991b1b", strong: "#dc2626" };
    }
    if (key.includes("renfor")) {
      return { bg: "#ffedd5", fg: "#9a3412", strong: "#ea580c" };
    }
    return { bg: "#e2e8f0", fg: "#334155", strong: "#64748b" };
  };

  const toneFromDrift = (score) => {
    const value = Number(score || 0);
    if (value >= 75) return "#dc2626";
    if (value >= 60) return "#ea580c";
    if (value >= 40) return "#d97706";
    return "#16a34a";
  };

  const toPct = (value) => `${Math.max(4, Math.min(100, Number(value) || 0))}%`;

  const activeVigilance = vigilanceStyle(vigilanceLevel);

  return (
    <DesktopPageFrame
      title="Timeline & fatigue"
      subtitle="Lecture temporelle du debut, milieu, fin, derive de fatigue et micro-pauses."
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <div style={fatigueStatCardStyle}>
            <div style={fatigueStatLabelStyle}>Score derive fatigue</div>
            <div style={fatigueStatValueStyle}>
              {fatigueScore != null ? `${fatigueScore}/100` : "derived"}
            </div>
            <div style={fatigueStatMetaStyle}>Synthese desktop rapide du module existant.</div>
          </div>

          <div style={fatigueStatCardStyle}>
            <div style={fatigueStatLabelStyle}>Pattern dominant</div>
            <div style={{ ...fatigueStatValueStyle, fontSize: 18 }}>
              {dominantPattern}
            </div>
            <div style={fatigueStatMetaStyle}>Mecanisme principal actuellement visible</div>
          </div>

          <div style={fatigueStatCardStyle}>
            <div style={fatigueStatLabelStyle}>Segment degrade</div>
            <div style={{ ...fatigueStatValueStyle, fontSize: 22 }}>
              {degradedSegment}
            </div>
            <div style={fatigueStatMetaStyle}>Segment le plus vulnerable dans la derive observee</div>
          </div>

          <div style={fatigueStatCardStyle}>
            <div style={fatigueStatLabelStyle}>Niveau vigilance</div>
            <div style={{ ...fatigueStatValueStyle, fontSize: 22 }}>
              {vigilanceLevel}
            </div>
            <div style={fatigueStatMetaStyle}>Niveau de surveillance prevention recommande</div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 0.9fr",
            gap: 18,
          }}
        >
          <ShellCard
            title="Indicateurs fatigue drift"
            subtitle="Lecture experte des variations temporelles et des micro-pauses."
          >
            {timelineForDisplay.length ? (
              <div style={{ display: "grid", gap: 12 }}>
                {timelineForDisplay.map((bucket, index) => {
                  const score = Math.round(bucket?.drift_score || 0);
                  const barColor = toneFromDrift(score);

                  return (<div
                      key={bucket.time_bucket || index}
                      style={{
                        border: "1px solid #e8eef7",
                        borderRadius: 16,
                        background: "#fcfdff",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 12,
                          alignItems: "center",
                          padding: "12px 14px",
                          borderBottom: "1px solid #eef3f8",
                        }}
                      >
                        <div>
                          <div
  style={{
    fontSize: 14,
    fontWeight: 900,
    color: "#0f2a56",
    lineHeight: 1.25,
  }}
>
                            {bucket.time_bucket || `Phase ${index + 1}`}
                          </div>
                          <div
  style={{
    marginTop: 4,
    fontSize: 12,
    fontWeight: 650,
    color: "#475569",
    lineHeight: 1.4,
  }}
>
                            Pace: {bucket.pace || "derived"} | Pauses: {bucket.pauses || "derived"}
                          </div>
                        </div>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "6px 10px",
                            borderRadius: 999,
                            background: `${barColor}22`,
                            color: barColor,
                            fontSize: 12,
                            fontWeight: 800,
                          }}
                        >
                          {score}/100
                        </span>
                      </div>

                      <div style={{ padding: 14 }}>
                        <div style={{ display: "grid", gap: 8 }}>
                          <div style={fatigueMetricRowStyle}>
                            <span>Tronc</span>
                            <strong>{bucket.trunk || "derived"}</strong>
                          </div>
                          <div style={fatigueMetricRowStyle}>
                            <span>Poignets</span>
                            <strong>{bucket.wrists || "derived"}</strong>
                          </div>
                        </div>

                        <div style={{ marginTop: 12 }}>
                          <div style={fatigueBarTrackStyle}>
                            <div
                              style={{
                                width: toPct(score),
                                height: "100%",
                                background: barColor,
                                borderRadius: 999,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
                Aucune segmentation temporelle detaillee disponible.
              </div>
            )}
          </ShellCard>

          <div style={{ display: "grid", gap: 18 }}>
            <ShellCard
              title="Phases critiques"
              subtitle="Timeline exploitable en mode expert."
            >
              {criticalBuckets.length ? (
                <div style={{ display: "grid", gap: 10 }}>
                  {criticalBuckets.map((bucket, index) => {
                    const score = Math.round(bucket?.drift_score || 0);
                    const color = toneFromDrift(score);

                    return (<div
                        key={bucket.time_bucket || index}
                        style={{
                          border: "1px solid #e8eef7",
                          borderRadius: 14,
                          padding: 12,
                          background: "#fafcff",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 12,
                          }}
                        >
                          <div style={{ fontWeight: 800, color: "#1e293b", fontSize: 13 }}>
                            {bucket.time_bucket || `Phase ${index + 1}`}
                          </div>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "5px 10px",
                              borderRadius: 999,
                              background: `${color}22`,
                              color,
                              fontSize: 12,
                              fontWeight: 800,
                            }}
                          >
                            score {score}
                          </span>
                        </div>
                        <div
                          style={{
                            marginTop: 8,
                            fontSize: 12,
                            color: "#5b6b88",
                            lineHeight: 1.6,
                          }}
                        >
                          Pace: {bucket.pace || "derived"}  Pauses: {bucket.pauses || "derived"}  Tronc: {bucket.trunk || "derived"}  Poignets: {bucket.wrists || "derived"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>
                  Aucune segmentation temporelle detaillee disponible.
                </div>
              )}
            </ShellCard>

            <ShellCard
              title="Lecture experte"
              subtitle="Narration prudente de la derive temporelle."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={fatigueInfoBlockStyle}>
                  La derive de fatigue est ici interpretee comme un signal temporel de vigilance ergonomique et non comme un diagnostic.
                </div>
                <div style={fatigueInfoBlockStyle}>
                  Les variations entre debut, milieu et fin doivent etre croisees avec la cadence, les micro-pauses, l'activite reelle et la posture observee.
                </div>
                <div style={fatigueInfoBlockStyle}>
                  Un segment degrade ou un pattern dominant doit guider la priorisation prevention, en particulier si les scores se repetent sur plusieurs buckets.
                </div>
              </div>
            </ShellCard>
          </div>
        </div>

     <ShellCard
  title="Chronologie fatigue-sensitive"
  subtitle="Vue lineaire de la derive, des micro-pauses et de la criticite par phase."
>
  <div
    style={{
      display: "grid",
      gap: 12,
      width: "100%",
    }}
  >
    {timelineForDisplay.length ? (
      timelineForDisplay.map((bucket, index) => {
        const score = Math.round(Number(bucket?.drift_score || 0));
        const phaseLabel = bucket?.time_bucket || `Phase ${index + 1}`;
        const segment =
          bucket?.segment ||
          bucket?.dominant_segment ||
          bucket?.degraded_segment ||
          "segment  confirmer";

        const tone =
          score >= 80
            ? "#b91c1c"
            : score >= 60
              ? "#d97706"
              : score >= 40
                ? "#1e5fa8"
                : "#0f766e";

        return (<div
            key={phaseLabel}
            style={{
              border: "1px solid #cbd5e1",
              borderRadius: 16,
              background: "#ffffff",
              padding: 14,
              boxShadow: "0 8px 22px rgba(15,23,42,0.06)",
              color: "#17243d",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 12,
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <div>
                <div
                  style={{
                    color: "#0f2a56",
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  {phaseLabel}
                </div>

                <div
                  style={{
                    marginTop: 4,
                    color: "#475569",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Segment : {segment}
                </div>
              </div>

              <div
                style={{
                  minWidth: 82,
                  textAlign: "center",
                  borderRadius: 999,
                  padding: "7px 10px",
                  background: `${tone}18`,
                  color: tone,
                  border: `1px solid ${tone}`,
                  fontWeight: 900,
                  fontSize: 12,
                }}
              >
                Score {score}
              </div>
            </div>

            <div
              style={{
                width: "100%",
                height: 10,
                borderRadius: 999,
                background: "#e2e8f0",
                overflow: "hidden",
                border: "1px solid #cbd5e1",
              }}
            >
              <div
                style={{
                  width: `${Math.max(4, Math.min(100, score))}%`,
                  height: "100%",
                  background: tone,
                  borderRadius: 999,
                }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(120px, 1fr))",
                gap: 10,
                marginTop: 12,
              }}
            >
              {[
                ["Pace", bucket?.pace || " mesurer"],
                ["Pauses", bucket?.pauses || " annoter"],
                ["Tronc", bucket?.trunk || " calculer"],
                ["Poignets", bucket?.wrists || " calculer"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    background: "#f8fafc",
                    padding: 10,
                  }}
                >
                  <div
                    style={{
                      color: "#64748b",
                      fontSize: 11,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      marginTop: 5,
                      color: "#0f2a56",
                      fontSize: 13,
                      fontWeight: 900,
                    }}
                  >
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })
    ) : (
      <div
        style={{
          border: "1px dashed #cbd5e1",
          borderRadius: 16,
          background: "#f8fafc",
          padding: 16,
          color: "#475569",
          fontWeight: 700,
        }}
      >
        Aucune chronologie disponible. Lance une analyse video pour alimenter les phases de fatigue.
      </div>
    )}
  </div>
</ShellCard>

        <ShellCard
          title="Pistes d'action anti-derive"
          subtitle="Corrections rapides et structurelles pour limiter la fatigue cumulative."
        >
          <div style={{ display: "grid", gap: 12 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "180px 1fr 1fr",
                gap: 14,
                border: "1px solid #e9eef6",
                borderRadius: 16,
                padding: 14,
                background: "#fbfdff",
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#1a2e5e" }}>
                  Priorite actuelle
                </div>
                <div style={{ marginTop: 6, fontSize: 12, color: "#64748b" }}>
                  Vigilance: {vigilanceLevel}
                </div>
              </div>

              <div>
                <div style={fatiguePreventionLabelStyle}>Action rapide</div>
                <div style={fatiguePreventionTextStyle}>
                  Stabiliser les micro-pauses, reduire les sequences longues sans recuperation et surveiller les pics de derive.
                </div>
              </div>

              <div>
                <div style={fatiguePreventionLabelStyle}>Action structurelle</div>
                <div style={fatiguePreventionTextStyle}>
                  Revoir cadence, rotation, alternance des taches et architecture du poste pour limiter la fatigue cumulative.
                </div>
              </div>
            </div>
          </div>
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}

const fatigueStatCardStyle = {
  background: "#ffffff",
  border: "1px solid #dde3ed",
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 10px 26px rgba(15,23,42,0.05)",
};

const fatigueStatLabelStyle = {
  fontSize: 12,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: 0.35,
};

const fatigueStatValueStyle = {
  marginTop: 6,
  fontSize: 28,
  fontWeight: 900,
  color: "#1a2e5e",
};

const fatigueStatMetaStyle = {
  marginTop: 8,
  fontSize: 12,
  color: "#5b6b88",
  lineHeight: 1.6,
};

const fatigueMetricRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  fontSize: 12,
  color: "#475569",
};

const fatigueBarTrackStyle = {
  width: "100%",
  height: 12,
  borderRadius: 999,
  background: "#e8eef6",
  overflow: "hidden",
};

const fatigueInfoBlockStyle = {
  background: "#f8fbff",
  border: "1px solid #e3edf8",
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: "#334155",
  lineHeight: 1.75,
};

const fatiguePreventionLabelStyle = {
  fontSize: 11,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: 0.35,
  marginBottom: 6,
};

const fatiguePreventionTextStyle = {
  fontSize: 13,
  color: "#1f2937",
  lineHeight: 1.7,
};
  function renderMediaPage() {
    const keyframes = Array.isArray(mediaBundle.keyframes) ? mediaBundle.keyframes : [];
    return (
      <DesktopPageFrame
  title="Galerie images & annotations"
  subtitle="Capsules HD, video locale, references corporelles et point d'entree pour annotations premium."
>
  {(() => {
    const referenceMediaLibrary = [
      {
        id: "tms-demo-local",
        type: "video",
        title: "Video de demonstration locale",
        subtitle: "Lecture native conserve pour les tests et la validation visuelle.",
        src: "/reference-media/tms-demo-local.mp4",
        category: "video",
      },
      {
        id: "human-body-real",
        type: "image",
        title: "Carte corporelle relle",
        subtitle: "Rfrence anatomique relle pour body-map TMS.",
        src: "/reference-media/body-map/human-body-real.png.jpg",
        category: "body-map",
      },
      {
        id: "additional-reference",
        type: "image",
        title: "Rfrence complmentaire",
        subtitle: "Image HD additionnelle pour annotations ergonomiques.",
        src: "/reference-media/additional-reference.jpg",
        category: "reference",
      },
      {
        id: "tms-manifestation",
        type: "image",
        title: "Manifestation TMS",
        subtitle: "Illustration des manifestations corporelles TMS.",
        src: "/reference-media/tms-manifestation.jpg",
        category: "tms",
      },
      {
        id: "visuel-5d",
        type: "image",
        title: "Visuel 5D",
        subtitle: "Rfrence visuelle premium 5D.",
        src: "/reference-media/visuel-5d.png",
        category: "premium",
      },
      {
        id: "visuel-bi",
        type: "image",
        title: "Visuel BI",
        subtitle: "Rfrence dashboard BI et cockpit dcisionnel.",
        src: "/reference-media/visuel-bi.png",
        category: "bi",
      },
      {
        id: "visuel-comparaison",
        type: "image",
        title: "Visuel comparaison",
        subtitle: "Reference prescrit / reel et ecarts d'activite.",
        src: "/reference-media/visuel-comparaison.png",
        category: "comparison",
      },
      {
        id: "visuel-diagnostic",
        type: "image",
        title: "Visuel diagnostic",
        subtitle: "Rfrence diagnostic TMS et lecture segmentaire.",
        src: "/reference-media/visuel-diagnostic.png",
        category: "diagnostic",
      },
      {
        id: "ref-44c3993b",
        type: "image",
        title: "Rfrence image HD 01",
        subtitle: "Support visuel pour galerie et annotations.",
        src: "/reference-media/44c3993b61cfee875aefdace5982dc02.jpg",
        category: "reference",
      },
      {
        id: "ref-624d45ed",
        type: "image",
        title: "Rfrence image HD 02",
        subtitle: "Support visuel pour galerie et annotations.",
        src: "/reference-media/624d45ede260838f0e4ab7619eb53661.jpg",
        category: "reference",
      },
      {
        id: "ref-ae9df6f6",
        type: "image",
        title: "Rfrence image HD 03",
        subtitle: "Support visuel pour galerie et annotations.",
        src: "/reference-media/ae9df6f689cb2c154ce87a0888a99c7f.jpg",
        category: "reference",
      },
      {
        id: "tms-sht-gif",
        type: "image",
        title: "Animation TMS",
        subtitle: "GIF explicatif des manifestations et mcanismes TMS.",
        src: "/reference-media/TMSsht.gif",
        category: "animation",
      },
      {
        id: "anatomy-immersive-reference",
        type: "image",
        title: "Rfrence anatomique immersive",
        subtitle: "Ancienne rfrence anatomique conserve si le fichier existe.",
        src: "/reference-media/anatomy-immersive-reference.jpg",
        category: "body-map",
      },
    ];

    const uniqueMediaItems = (items = []) => {
      const seen = new Set();

      return items.filter((item) => {
        const key = String(item.src || item.id || "").trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    const mediaItems = uniqueMediaItems(referenceMediaLibrary);
    const videoItems = mediaItems.filter((item) => item.type === "video");
    const imageItems = mediaItems.filter((item) => item.type !== "video");

    const mediaCardStyle = {
      border: "1px solid rgba(203, 213, 225, 0.95)",
      borderRadius: 22,
      background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
      overflow: "hidden",
      boxShadow: "0 16px 36px rgba(15,23,42,0.10)",
    };

    const mediaTitleStyle = {
      color: "#0f2a56",
      fontSize: 14,
      fontWeight: 900,
      lineHeight: 1.25,
    };

    const mediaSubtitleStyle = {
      marginTop: 6,
      color: "#475569",
      fontSize: 12,
      lineHeight: 1.45,
    };

    const mediaPathStyle = {
      marginTop: 10,
      color: "#64748b",
      fontSize: 11,
      wordBreak: "break-all",
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    };

    return (<div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.05fr 0.95fr",
            gap: 16,
            alignItems: "stretch",
          }}
        >
          <ShellCard
            title="Video de demonstration locale"
            subtitle="Lecture native conserve pour les tests et la validation visuelle."
          >
            {videoItems.length ? (
              <div style={{ display: "grid", gap: 14 }}>
                {videoItems.map((item) => (
                  <div key={item.id} style={mediaCardStyle}>
                    <div
                      style={{
                        height: 340,
                        background: "#000",
                        position: "relative",
                      }}
                    >
                      <video
                        src={item.src}
                        controls
                        preload="metadata"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          background: "#000",
                        }}
                      />
                    </div>

                    <div style={{ padding: 14 }}>
                      <div style={mediaTitleStyle}>{item.title}</div>
                      <div style={mediaSubtitleStyle}>{item.subtitle}</div>
                      <div style={mediaPathStyle}>{item.src}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  border: "1px dashed #cbd5e1",
                  borderRadius: 18,
                  padding: 18,
                  color: "#475569",
                  background: "#f8fafc",
                }}
              >
                Aucune video locale disponible dans public/reference-media.
              </div>
            )}
          </ShellCard>

          <ShellCard
            title="References anatomiques"
            subtitle="Body map immersive, image segmentaire et references corporelles conserves dans le projet."
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              {imageItems
                .filter((item) => item.category === "body-map" || item.category === "tms")
                .slice(0, 4)
                .map((item) => (
                  <div key={item.id} style={mediaCardStyle}>
                    <div
                      style={{
                        height: 220,
                        background:
                          "linear-gradient(135deg, #eef6ff 0%, #ffffff 100%)",
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      <img
                        src={item.src}
                        alt={item.title}
                        loading="lazy"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />

                      <div
                        style={{
                          position: "absolute",
                          top: 10,
                          left: 10,
                          padding: "5px 9px",
                          borderRadius: 999,
                          background: "rgba(255,255,255,0.9)",
                          border: "1px solid rgba(203,213,225,0.9)",
                          color: "#0f2a56",
                          fontSize: 11,
                          fontWeight: 900,
                          textTransform: "uppercase",
                        }}
                      >
                        {item.category}
                      </div>
                    </div>

                    <div style={{ padding: 12 }}>
                      <div style={mediaTitleStyle}>{item.title}</div>
                      <div style={mediaSubtitleStyle}>{item.subtitle}</div>
                    </div>
                  </div>
                ))}
            </div>
          </ShellCard>
        </div>

        <ShellCard
          title="Bibliothque HD sans doublons"
          subtitle="Toutes les images et videos detectees dans public/reference-media sont centralises par chemin unique."
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 16,
            }}
          >
            {mediaItems.map((item) => (
              <div key={item.id} style={mediaCardStyle}>
                <div
                  style={{
                    height: 190,
                    background:
                      item.type === "video"
                        ? "#000"
                        : "linear-gradient(135deg, #eef6ff 0%, #ffffff 100%)",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {item.type === "video" ? (
                    <video
                      src={item.src}
                      controls
                      muted
                      preload="metadata"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        background: "#000",
                      }}
                    />
                  ) : (
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}

                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      padding: "5px 9px",
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.92)",
                      border: "1px solid rgba(203,213,225,0.9)",
                      color: "#0f2a56",
                      fontSize: 11,
                      fontWeight: 900,
                      textTransform: "uppercase",
                    }}
                  >
                    {item.type}
                  </div>
                </div>

                <div style={{ padding: 14 }}>
                  <div style={mediaTitleStyle}>{item.title}</div>
                  <div style={mediaSubtitleStyle}>{item.subtitle}</div>
                  <div style={mediaPathStyle}>{item.src}</div>
                </div>
              </div>
            ))}
          </div>
        </ShellCard>

        <ShellCard
          title="Captures et keyframes"
          subtitle="Les annotations visuelles seront lies par compte et par analyse."
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 12,
            }}
          >
            {(keyframes.length
              ? keyframes
              : [
                  {
                    caption: "Aucune capture analyse",
                    linked_segment: " calculer",
                  },
                  {
                    caption: "Upload video requis",
                    linked_segment: " annoter",
                  },
                  {
                    caption: "Annotations futures Tauri",
                    linked_segment: " connecter",
                  },
                ]
            )
              .slice(0, 6)
              .map((frame, index) => (
                <div
                  key={frame.id || index}
                  style={{
                    padding: 14,
                    borderRadius: 18,
                    background: "#ffffff",
                    border: "1px solid #dbe4f0",
                    minHeight: 120,
                    boxShadow: "0 10px 24px rgba(15,23,42,0.06)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 900,
                      color: "#0f2a56",
                    }}
                  >
                    Frame {frame.frame_id || index + 1}
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 12,
                      color: "#475569",
                      lineHeight: 1.45,
                    }}
                  >
                    {frame.caption ||
                      frame.annotation ||
                      "Capture relie  un score et une recommandation."}
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 12,
                      color: "#1e5fa8",
                      fontWeight: 800,
                    }}
                  >
                    {frame.segment ||
                      frame.linked_segment ||
                      "segment non prcis"}
                  </div>
                </div>
              ))}
          </div>
        </ShellCard>

        <div
          style={{
            border: "1px dashed #bfd7ff",
            borderRadius: 18,
            padding: 14,
            background: "#f8fbff",
            color: "#475569",
            fontSize: 13,
            lineHeight: 1.55,
          }}
        >
          Les mdias sont chargs depuis{" "}
          <strong>public/reference-media</strong>. Les doublons sont vits
          automatiquement par chemin <strong>src</strong>.
        </div>
      </div>
    );
  })()}
</DesktopPageFrame>
    );
  }

function renderHistoryPage() {
  const items = Array.isArray(historyItems) ? historyItems : [];

  const historyRows = items.length
    ? items.map((item, index) => ({
        id: item.id || `analysis-${index}`,
        title: `Analyse #${item.id || index + 1}`,
        createdAt: item.created_at || item.createdAt || null,
        risk: item?.summary?.global_risk_score || item?.risk_score || item?.result?.risk || "derived",
        station: item?.station || item?.metadata?.station || "station non renseigne",
        operator: item?.operator || item?.metadata?.operator || "operatrice non renseigne",
        status: item?.status || "termine",
        routeHint: item?.last_route || "dashboard",
      }))
    : [];

  const latestEntry = historyRows[0] || null;

  const statusTone = (status) => {
    const s = String(status || "").toLowerCase();
    if (s.includes("term")) {
      return { bg: "rgba(34,197,94,0.14)", border: "rgba(34,197,94,0.24)", color: "#86efac" };
    }
    if (s.includes("cours") || s.includes("running")) {
      return { bg: "rgba(245,158,11,0.14)", border: "rgba(245,158,11,0.24)", color: "#fcd34d" };
    }
    return { bg: "rgba(166,120,183,0.14)", border: APP_THEME.border, color: APP_THEME.textSecondary };
  };

  return (
    <DesktopPageFrame
      title="Historique"
      subtitle="Analyses priv?es par utilisateur, reprise rapide et navigation vers la derniere vue."
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <div style={historyStatCardStyle}>
            <div style={historyStatLabelStyle}>Historique des analyses</div>
            <div style={historyStatValueStyle}>{historyRows.length}</div>
            <div style={historyStatMetaStyle}>
              Chaque entre reste isole au compte local connect.
            </div>
          </div>

          <div style={historyStatCardStyle}>
            <div style={historyStatLabelStyle}>Derniere analyse</div>
            <div style={historyStatValueStyle}>
              {latestEntry ? latestEntry.id : "N/A"}
            </div>
            <div style={historyStatMetaStyle}>
              Reprise rapide de la session analytique la plus recente.
            </div>
          </div>

          <div style={historyStatCardStyle}>
            <div style={historyStatLabelStyle}>Station</div>
            <div style={historyStatValueStyle}>
              {latestEntry ? latestEntry.station : "N/A"}
            </div>
            <div style={historyStatMetaStyle}>
              Derniere station observee dans l'historique.
            </div>
          </div>

          <div style={historyStatCardStyle}>
            <div style={historyStatLabelStyle}>Navigation</div>
            <div style={historyStatValueStyle}>
              {latestEntry ? latestEntry.routeHint : "dashboard"}
            </div>
            <div style={historyStatMetaStyle}>
              Derniere vue probable ? recharger c?t? desktop.
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 18 }}>
          <ShellCard
            title="Historique des analyses"
            subtitle="Chaque entre reste isole au compte local connect."
          >
            <div style={{ display: "grid", gap: 12 }}>
              {historyRows.length ? (
                historyRows.map((row) => {
                  const tone = statusTone(row.status);
                  return (<div
                      key={row.id}
                      style={{
                        background: APP_THEME.bgSecondary,
                        border: `1px solid ${APP_THEME.border}`,
                        borderRadius: 18,
                        padding: 14,
                        display: "grid",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 12,
                          alignItems: "start",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: APP_THEME.textPrimary }}>
                            {row.title}
                          </div>
                          <div style={{ marginTop: 4, fontSize: 12, color: APP_THEME.textSecondary }}>
                            {formatDateTime(row.createdAt)}
                          </div>
                        </div>

                        <span
                          style={{
                            padding: "6px 10px",
                            borderRadius: 999,
                            background: tone.bg,
                            border: `1px solid ${tone.border}`,
                            color: tone.color,
                            fontSize: 11,
                            fontWeight: 800,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.status}
                        </span>
                      </div>

                      <div style={{ display: "grid", gap: 8 }}>
                        <div style={historyInfoRowStyle}>
                          <span>Risque / score</span>
                          <strong>{String(row.risk)}</strong>
                        </div>
                        <div style={historyInfoRowStyle}>
                          <span>Station</span>
                          <strong>{row.station}</strong>
                        </div>
                        <div style={historyInfoRowStyle}>
                          <span>Operatrice</span>
                          <strong>{row.operator}</strong>
                        </div>
                        <div style={historyInfoRowStyle}>
                          <span>Derniere vue</span>
                          <strong>{row.routeHint}</strong>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => handleRouteChange("dashboard")}
                          style={ghostButtonStyle()}
                        >
                          Reprendre
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRouteChange("video")}
                          style={primaryButtonStyle()}
                        >
                          Ouvrir analyse
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={historyNarrativeBlockStyle}>
                  Aucune analyse dans l'historique pour ce compte.
                </div>
              )}
            </div>
          </ShellCard>

          <div style={{ display: "grid", gap: 18 }}>
            <ShellCard
              title="Lecture priv?e & tracabilite"
              subtitle="Protection du compte local et logique de reprise controlee."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={historyNarrativeBlockStyle}>
                  L'historique reste isol? au compte local connect?, afin d'eviter le melange des analyses entre utilisateurs.
                </div>
                <div style={historyNarrativeBlockStyle}>
                  Chaque entree peut servir de point de reprise vers le dashboard, l'analyse video, ou la derniere vue sauvegardee.
                </div>
                <div style={historyNarrativeBlockStyle}>
                  En mode backend-local, certaines m?tadonnees peuvent rester partielles si le backend n'est pas completement disponible.
                </div>
              </div>
            </ShellCard>

            <ShellCard
              title="Synthese premium"
              subtitle="Version direction / HSE / ergonomie."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={historyNarrativeBlockStyle}>
                  L'historique devient ici un outil de memoire analytique, de continuite d'enquete ergonomique et de tracabilite des progres.
                </div>
                <div style={historyNarrativeBlockStyle}>
                  Il doit permettre la reprise rapide, la comparaison temporelle et la consolidation des preuves d'analyse.
                </div>
              </div>
            </ShellCard>
          </div>
        </div>
      </div>
    </DesktopPageFrame>
  );
}

  function renderExportsPage() {
  const activeAnalysis =
    latestBundle ||
    latestSummary ||
    history?.[0] ||
    {};

  const latestAnalysisId =
    activeAnalysis?.analysis_id ||
    activeAnalysis?.id ||
    latestBundle?.analysis_id ||
    latestSummary?.analysis_id ||
    history?.[0]?.id ||
    "";

  const pdfUrl = latestAnalysisId
    ? `${apiBase}/download/pdf-report/${latestAnalysisId}`
    : "";

  const scientificUrl = latestAnalysisId
    ? `${apiBase}/analysis/${latestAnalysisId}/scientific-bundle`
    : "";

const activeReportSource =
  latestBundle ||
  latestSummary ||
  history?.[0] ||
  {};

 const reportBundle = buildScientificReportBundle({
  analysis: activeReportSource,
  operator:
    activeAnalysis?.operator ||
    activeAnalysis?.operator_name ||
    latestBundle?.operator ||
    latestSummary?.operator ||
    session?.user?.username ||
    "Operatrice SBM",
  station:
    activeAnalysis?.station ||
    activeAnalysis?.workstation ||
    latestBundle?.station ||
    latestSummary?.station ||
    "Poste textile",
  scenario:
    activeAnalysis?.scenario ||
    latestBundle?.scenario ||
    latestSummary?.scenario ||
    "Analyse experte TMS",
    taskSheet:
      latestBundle?.task_sheet ||
      latestSummary?.task_sheet ||
      "Fiche tche derive",
    theoreticalCycle:
      latestBundle?.theoretical_cycle ||
      latestSummary?.theoretical_cycle ||
      "Cycle thorique driv",
    persisted: Boolean(latestAnalysisId),
  });

  const reportStats = [
    {
      label: "Generated at",
      value: reportBundle.meta.generatedAtLabel,
    },
    {
      label: "Sections",
      value: reportBundle.sections.length,
    },
    {
      label: "Bundle risk",
      value: `${reportBundle.scores.overallRisk}/10  ${reportBundle.scores.riskLabel}`,
    },
    {
      label: "Figures",
      value: reportBundle.figures.length,
    },
    {
      label: "References APA",
      value: reportBundle.apaReferences.length,
    },
  ];

  return (
    <DesktopPageFrame
      title="Exports"
      subtitle="PDF premium, JSON analytique, HTML imprimable, bundle scientifique actif et passerelle Power BI."
    >
      <div style={{ display: "grid", gap: 16 }}>
        <ShellCard
          title="Rapport scientifique complet"
          subtitle="Moteur actif : sections, figures, causes racines, references APA, JSON, HTML imprimable et PDF."
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(120px, 1fr))",
              gap: 12,
              marginBottom: 16,
            }}
          >
            {reportStats.map((item) => (
              <div
                key={item.label}
                style={{
                  border: `1px solid ${APP_THEME.border}`,
                  background: APP_THEME.surfaceSoft || APP_THEME.surface,
                  borderRadius: 16,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    color: APP_THEME.textMuted,
                    fontSize: 12,
                    marginBottom: 6,
                  }}
                >
                  {item.label}
                </div>
                <strong style={{ color: APP_THEME.textPrimary }}>
                  {item.value}
                </strong>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
            <button
              type="button"
              onClick={() => downloadJson(reportBundle)}
              style={primaryButtonStyle()}
            >
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => openPrintableHtml(reportBundle)}
              style={ghostButtonStyle()}
            >
              Export HTML imprimable
            </button>

            <button
              type="button"
              onClick={async () => {
                try {
                  await requestBackendScientificPdf(reportBundle);
                } catch (error) {
                  console.error(error);
                  openPrintableHtml(reportBundle);
                  alert(
                    "Le PDF backend n'est pas encore disponible. La version HTML imprimable est ouverte : utilisez Ctrl+P puis Enregistrer en PDF."
                  );
                }
              }}
              style={primaryButtonStyle()}
            >
              PDF scientifique complet
            </button>

            <button
              type="button"
              onClick={() => pdfUrl && openExternalOrSameWindow(pdfUrl)}
              style={ghostButtonStyle()}
              disabled={!pdfUrl}
            >
              Tlcharger le PDF backend existant
            </button>

            <button
              type="button"
              onClick={() => scientificUrl && openExternalOrSameWindow(scientificUrl)}
              style={ghostButtonStyle()}
              disabled={!scientificUrl}
            >
              Bundle scientifique backend
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <ReportListBlock
              title="Sections obligatoires"
              items={reportBundle.sections}
              renderItem={(section) => (
                <>
                  <strong>{section.title}</strong>
                  <br />
                  <span>{section.content}</span>
                </>
              )}
            />

            <ReportListBlock
              title="Causes racines probables"
              items={reportBundle.rootCauses}
              renderItem={(cause) => (
                <>
                  <strong>{cause.family}</strong>  {cause.cause}
                  <br />
                  <small>
                    Preuve : {cause.evidence} | Priorit : {cause.priority}
                  </small>
                </>
              )}
            />

            <ReportListBlock
              title="Figures et schmas"
              items={reportBundle.figures}
              renderItem={(figure) => (
                <>
                  <strong>{figure.title}</strong>
                  <br />
                  <span>{figure.description}</span>
                </>
              )}
            />

            <ReportListBlock
              title="References APA"
              items={reportBundle.apaReferences}
              ordered
              renderItem={(ref) => <>{ref.text}</>}
            />

            <ReportListBlock
              title="Architecture des sections"
              items={reportBundle.architecture}
              ordered
              renderItem={(item) => <>{item}</>}
            />

            <ReportListBlock
              title="Rgles observ / calcul / interprt / hypothtique"
              items={reportBundle.evidenceRules}
              renderItem={(rule) => (
                <>
                  <strong>{rule.label}</strong>  {rule.meaning}
                </>
              )}
            />

            <ReportListBlock
              title="Tables Power BI"
              items={reportBundle.powerBiTables}
              renderItem={(table) => (
                <>
                  <strong>{table.name}</strong>
                  <br />
                  <small>Colonnes : {table.columns.join(", ")}</small>
                </>
              )}
            />

            <ReportListBlock
              title="Sections premium par audience"
              items={reportBundle.premiumAudienceSections}
              renderItem={(section) => (
                <>
                  <strong>{section.audience}</strong>  {section.focus}
                </>
              )}
            />
          </div>

          <div
            style={{
              border: `1px solid ${APP_THEME.border}`,
              background: APP_THEME.surfaceSoft || APP_THEME.surface,
              borderRadius: 18,
              padding: 16,
              marginTop: 16,
            }}
          >
            <h4 style={{ marginTop: 0, color: APP_THEME.textPrimary }}>
              Contexte de rapport actif
            </h4>

        <SimpleMetricGrid
  items={[
    {
      label: "Oprateur",
      value: reportBundle.context.operator,
    },
    {
      label: "Premium mode",
      value: reportBundle.context.premiumMode ? "oui" : "non",
    },
    {
      label: "Station",
      value: reportBundle.context.station,
    },
    {
      label: "Scnario",
      value: reportBundle.context.scenario,
    },
    {
      label: "Fiche tche",
      value: reportBundle.context.taskSheet,
    },
    {
      label: "Cycle thorique",
      value: reportBundle.context.theoreticalCycle,
    },
    {
      label: "Analyse persiste",
      value: reportBundle.context.persisted ? "oui" : "non",
    },
  ]}
/>
          </div>

          <div
            style={{
              border: `1px solid ${APP_THEME.border}`,
              background: APP_THEME.surfaceSoft || APP_THEME.surface,
              borderRadius: 18,
              padding: 16,
              marginTop: 16,
            }}
          >
            <h4 style={{ marginTop: 0, color: APP_THEME.textPrimary }}>
              Endpoints reporting
            </h4>
            <ul style={{ color: APP_THEME.textMuted, margin: 0 }}>
              <li>JSON : {reportBundle.endpoints.json}</li>
              <li>HTML : {reportBundle.endpoints.html}</li>
              <li>PDF : {reportBundle.endpoints.pdf}</li>
              <li>Versioning : {reportBundle.endpoints.versioning}</li>
            </ul>
          </div>

          <div
            style={{
              border: `1px solid ${APP_THEME.border}`,
              background: APP_THEME.surfaceSoft || APP_THEME.surface,
              borderRadius: 18,
              padding: 16,
              marginTop: 16,
            }}
          >
            <h4 style={{ marginTop: 0, color: APP_THEME.textPrimary }}>
              Exports et versionning
            </h4>
            <p style={{ color: APP_THEME.textMuted, margin: 0 }}>
              Version : <strong>{reportBundle.meta.version}</strong>{" "}
              Software : <strong>{reportBundle.meta.software}</strong>{" "}
              Exports : <strong>{reportBundle.meta.exports.join(", ")}</strong>
            </p>
          </div>

          <p style={{ color: APP_THEME.textMuted, fontSize: 13, marginTop: 16 }}>
            Le HTML export embarque le bundle courant et la galerie scientifique ;
            le PDF dtaill backend consolide les champs de l'analyse stocke pour
            un rendu documentaire plus stable.
          </p>
        </ShellCard>

        <ShellCard
          title="Politique du rapport"
          subtitle="Le desktop preserve le rapport long multi-pages, jamais un fallback r?sum?."
        >
          <SimpleMetricGrid
  items={[
    {
      label: "Type",
      value:
        blueprint.report_policy?.report_type ||
        blueprint.report_policy?.minimum_output ||
        "rapport complet",
    },
    {
      label: "Package",
      value: "PDF / JSON / HTML / Power BI",
    },
    {
      label: "Derniere analyse",
      value: latestAnalysisId || "non persiste",
    },
    {
      label: "Bundle backend",
      value: scientificUrl ? "disponible si backend actif" : "non disponible",
    },
  ]}
/>
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}

function ReportListBlock({ title, items = [], renderItem, ordered = false }) {
  const ListTag = ordered ? "ol" : "ul";

  return (<div
      style={{
        border: `1px solid ${APP_THEME.border}`,
        background: APP_THEME.surfaceSoft || APP_THEME.surface,
        borderRadius: 18,
        padding: 16,
      }}
    >
      <h4 style={{ marginTop: 0, color: APP_THEME.textPrimary }}>{title}</h4>

      {!items.length ? (
        <p style={{ color: APP_THEME.textMuted, margin: 0 }}>Aucune donne.</p>
      ) : (
        <ListTag
          style={{
            margin: 0,
            paddingLeft: ordered ? 22 : 20,
            color: APP_THEME.textPrimary,
          }}
        >
          {items.map((item, index) => (
            <li
              key={
                item.id ||
                item.name ||
                item.title ||
                item.label ||
                item.audience ||
                index
              }
              style={{ marginBottom: 10 }}
            >
              {renderItem(item)}
            </li>
          ))}
        </ListTag>
      )}
    </div>
  );
}

function SimpleMetricGrid({ items = [] }) {
  return (<div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 10,
      }}
    >
      {items.map((item, index) => (
        <div
          key={`${item.label}-${index}`}
          style={{
            border: `1px solid ${APP_THEME.border}`,
            background: APP_THEME.surfaceSoft || APP_THEME.surface || "#f8fafc",
            borderRadius: 14,
            padding: 12,
          }}
        >
          <div
            style={{
              color: APP_THEME.textMuted || "#64748b",
              fontSize: 12,
              marginBottom: 6,
            }}
          >
            {item.label}
          </div>

          <strong
            style={{
              color: APP_THEME.textPrimary || "#17243d",
              fontSize: 14,
            }}
          >
            {item.value ?? "-"}
          </strong>
        </div>
      ))}
    </div>
  );
}

  function renderPowerBiPage() {
  const powerBiData = typeof analysisData !== "undefined" && analysisData ? analysisData : {};
  const executive = normalizeExecutiveAnalysis(
    typeof selectedAnalysis !== "undefined" && selectedAnalysis
      ? selectedAnalysis
      : typeof currentAnalysis !== "undefined" && currentAnalysis
      ? currentAnalysis
      : powerBiData
  );

  const roiValue =
    executive?.roi_prevention != null
      ? `${Math.round(executive.roi_prevention)}%`
      : "a calculer";

  const costOfInaction =
    executive?.cost_of_inaction != null
      ? `${Math.round(executive.cost_of_inaction)} TND`
      : "derived";

  const topSegments =
    Array.isArray(executive?.top_segments) && executive.top_segments.length
      ? executive.top_segments.join(", ")
      : "derived";

  const siteValue =
    executive?.site || executive?.atelier || executive?.workshop || "atelier / site";

  const dataMartTables = [
    {
      name: "fact_analyses_tms",
      grain: "1 analyse video / observation",
      keys: "analysis_id, operator_id, station_id, site_id, datetime_id",
      description: "Table centrale pour les analyses ergonomiques, scores methodes et syntheses derivees.",
    },
    {
      name: "fact_prescrit_reel",
      grain: "1 sous-tache mesuree",
      keys: "task_id, analysis_id, operator_id, station_id",
      description: "Comparaison du temps prescrit, temps reel, performance, ecart et causes probables.",
    },
    {
      name: "fact_fatigue_timeline",
      grain: "1 bucket temporel",
      keys: "timeline_bucket_id, analysis_id, operator_id",
      description: "Derive de fatigue, micro-pauses, segments degrades et niveaux de vigilance par phase.",
    },
    {
      name: "dim_operator",
      grain: "1 operateur / operatrice",
      keys: "operator_id",
      description: "Profil operateur, anciennete, polyvalence et informations de segmentation BI.",
    },
    {
      name: "dim_station",
      grain: "1 station / poste",
      keys: "station_id",
      description: "Referentiel des stations, ateliers, familles de postes et contraintes dominantes.",
    },
    {
      name: "dim_site",
      grain: "1 site / atelier",
      keys: "site_id",
      description: "Structuration multi-sites, multi-ateliers et lecture direction / HSE / management.",
    },
  ];

  const kpiCards = [
    {
      label: "ROI prevention",
      value: roiValue,
      meta: "Synthese direction / HSE / management.",
    },
    {
      label: "Cout de l'inaction",
      value: costOfInaction,
      meta: "Charge potentielle si les facteurs critiques persistent.",
    },
    {
      label: "Top segments",
      value: topSegments,
      meta: "Segments les plus saillants dans la lecture executive.",
    },
    {
      label: "Atelier / site",
      value: siteValue,
      meta: "Niveau d'agregation BI actuellement disponible.",
    },
  ];

  return (
    <DesktopPageFrame
      title="Power BI / analytics"
      subtitle="Tables analytiques, contrats data mart et lecture BI propre par site, atelier, station et operateur."
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          {kpiCards.map((card) => (
            <div key={card.label} style={biStatCardStyle}>
              <div style={biStatLabelStyle}>{card.label}</div>
              <div style={biStatValueStyle}>{card.value}</div>
              <div style={biStatMetaStyle}>{card.meta}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 0.9fr",
            gap: 18,
          }}
        >
          <ShellCard
            title="Tables Power BI"
            subtitle="Contrat de tables propres, directement exploitable dans le desktop et l'export."
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 920,
                }}
              >
                <thead>
                  <tr>
                    {["Table", "Granularite", "Cles", "Description"].map((header) => (
                      <th key={header} style={biHeadCellStyle}>
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dataMartTables.map((table) => (
                    <tr key={table.name}>
                      <td style={biBodyCellStyle}>{table.name}</td>
                      <td style={biBodyCellStyle}>{table.grain}</td>
                      <td style={biBodyCellStyle}>{table.keys}</td>
                      <td style={biBodyCellStyle}>{table.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ShellCard>

          <div style={{ display: "grid", gap: 18 }}>
            <ShellCard
              title="Lecture executive"
              subtitle="Vue direction / HSE / management."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={biNarrativeBlockStyle}>
                  Cette vue consolide les indicateurs utiles a la decision a partir des analyses ergonomiques,
                  des derives temporelles, des ecarts prescrit/reel et des signaux segmentaires.
                </div>
                <div style={biNarrativeBlockStyle}>
                  La logique BI vise une lecture multi-niveaux: site, atelier, station, operateur, afin de
                  soutenir le pilotage prevention et la priorisation des actions correctives.
                </div>
                <div style={biNarrativeBlockStyle}>
                  Les indicateurs marques "derived" ou "a calculer" doivent etre consideres comme des champs
                  prets a etre alimentes des la premiere analyse chargee ou l'activation complete du backend.
                </div>
              </div>
            </ShellCard>

            <ShellCard
              title="Lecture data mart"
              subtitle="Structure cible pour Power BI, export et tableaux de bord."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={biInfoRowStyle}>
                  <span>Grain analytique principal</span>
                  <strong>Analyse / sous-tache / bucket temporel</strong>
                </div>
                <div style={biInfoRowStyle}>
                  <span>Axes de coupe BI</span>
                  <strong>Site, atelier, station, operateur, periode</strong>
                </div>
                <div style={biInfoRowStyle}>
                  <span>Usage prioritaire</span>
                  <strong>Direction, HSE, encadrement, ergonomie</strong>
                </div>
                <div style={biInfoRowStyle}>
                  <span>Mode courant</span>
                  <strong>backend-local</strong>
                </div>
              </div>
            </ShellCard>
          </div>
        </div>

                <ShellCard
          title="Contrat Power BI"
          subtitle="Le contrat Power BI apparaitra apres la premiere analyse chargee."
        >
          <div style={{ display: "grid", gap: 12 }}>
            <div style={biContractBlockStyle}>
              <strong>Objectif :</strong> fournir une couche analytique propre, stable et exportable pour Power BI,
              avec separation claire entre faits, dimensions, indicateurs derives et metadonnees d'analyse.
            </div>
            <div style={biContractBlockStyle}>
              <strong>Mesures attendues :</strong> score composite TMS, ROI prevention, cout de l'inaction, derive fatigue,
              ecart prescrit/reel, criticite segmentaire, exposition repetitive et indice de confiance.
            </div>
            <div style={biContractBlockStyle}>
              <strong>Dimensions attendues :</strong> date, operateur, poste, station, atelier, site, scenario, commande,
              reference matiere et type d'operation.
            </div>
            <div style={biContractBlockStyle}>
              <strong>Sorties :</strong> desktop analytics, export CSV/Excel, dashboard BI, synthese executive et lecture multi-sites.
            </div>
          </div>
        </ShellCard>

        <ShellCard
          title="Module Prescrit vs Rel"
          subtitle="Analyse ergonomique du travail prescrit, du travail reel, des ecarts, des causes probables et de la lecture BI premium."
        >
          <PrescritReelDashboardPage />
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}
const biStatCardStyle = {
  background: "linear-gradient(180deg, #2B1636 0%, #3E224A 100%)",
  border: "1px solid rgba(166,120,183,0.24)",
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 14px 34px rgba(10, 4, 16, 0.38)",
};

const biStatLabelStyle = {
  fontSize: 12,
  color: "#C8B6D6",
  textTransform: "uppercase",
  letterSpacing: 0.35,
};

const biStatValueStyle = {
  marginTop: 6,
  fontSize: 24,
  fontWeight: 900,
  color: "#EDE6F4",
  lineHeight: 1.3,
};

const biStatMetaStyle = {
  marginTop: 8,
  fontSize: 12,
  color: "#C8B6D6",
  lineHeight: 1.6,
};

const biHeadCellStyle = {
  textAlign: "left",
  padding: "11px 12px",
  fontSize: 12,
  color: "#F5F2F8",
  background: "linear-gradient(135deg, #6B3D7A 0%, #A678B7 100%)",
  borderBottom: "1px solid rgba(166,120,183,0.24)",
  whiteSpace: "nowrap",
};

const biBodyCellStyle = {
  padding: "11px 12px",
  fontSize: 13,
  color: "#EDE6F4",
  borderBottom: "1px solid rgba(166,120,183,0.14)",
  verticalAlign: "top",
};

const biNarrativeBlockStyle = {
  background: "#1A1022",
  border: "1px solid rgba(166,120,183,0.18)",
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: "#C8B6D6",
  lineHeight: 1.75,
};

const biInfoRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  fontSize: 13,
  color: "#EDE6F4",
  borderBottom: "1px solid rgba(166,120,183,0.12)",
  paddingBottom: 8,
};

const biContractBlockStyle = {
  background: "#1A1022",
  border: "1px solid rgba(166,120,183,0.18)",
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: "#C8B6D6",
  lineHeight: 1.75,
};

const actionsStatCardStyle = {
  background: APP_THEME.gradientPanel,
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 14px 34px rgba(10, 4, 16, 0.28)",
};

const standardsStatCardStyle = {
  background: APP_THEME.gradientPanel,
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 14px 34px rgba(10, 4, 16, 0.28)",
};

const standardsStatLabelStyle = {
  fontSize: 12,
  color: APP_THEME.textSecondary,
  textTransform: "uppercase",
  letterSpacing: 0.35,
};

const standardsStatValueStyle = {
  marginTop: 6,
  fontSize: 24,
  fontWeight: 900,
  color: APP_THEME.textPrimary,
  lineHeight: 1.3,
};

const standardsStatMetaStyle = {
  marginTop: 8,
  fontSize: 12,
  color: APP_THEME.textSecondary,
  lineHeight: 1.6,
};

const standardsNarrativeBlockStyle = {
  background: "rgba(166,120,183,0.08)",
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: APP_THEME.textSecondary,
  lineHeight: 1.75,
};

const beforeAfterStatCardStyle = {
  background: APP_THEME.gradientPanel,
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 14px 34px rgba(10, 4, 16, 0.28)",
};

const beforeAfterStatLabelStyle = {
  fontSize: 12,
  color: APP_THEME.textSecondary,
  textTransform: "uppercase",
  letterSpacing: 0.35,
};

const beforeAfterStatValueStyle = {
  marginTop: 6,
  fontSize: 24,
  fontWeight: 900,
  color: APP_THEME.textPrimary,
  lineHeight: 1.3,
};

const beforeAfterStatMetaStyle = {
  marginTop: 8,
  fontSize: 12,
  color: APP_THEME.textSecondary,
  lineHeight: 1.6,
};

const beforeAfterNarrativeBlockStyle = {
  background: "rgba(166,120,183,0.08)",
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: APP_THEME.textSecondary,
  lineHeight: 1.75,
};

const beforeAfterMetricCellStyle = {
  background: APP_THEME.bgSecondary,
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 14,
  padding: 12,
};

const beforeAfterMetricLabelStyle = {
  fontSize: 12,
  color: APP_THEME.textSecondary,
};

const beforeAfterMetricValueStyle = {
  marginTop: 6,
  fontSize: 22,
  fontWeight: 900,
  lineHeight: 1.2,
};

const historyStatCardStyle = {
  background: APP_THEME.gradientPanel,
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 14px 34px rgba(10, 4, 16, 0.28)",
};

const historyStatLabelStyle = {
  fontSize: 12,
  color: APP_THEME.textSecondary,
  textTransform: "uppercase",
  letterSpacing: 0.35,
};

const historyStatValueStyle = {
  marginTop: 6,
  fontSize: 24,
  fontWeight: 900,
  color: APP_THEME.textPrimary,
  lineHeight: 1.3,
};

const historyStatMetaStyle = {
  marginTop: 8,
  fontSize: 12,
  color: APP_THEME.textSecondary,
  lineHeight: 1.6,
};

const historyInfoRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  fontSize: 13,
  color: APP_THEME.textPrimary,
  borderBottom: "1px solid rgba(166,120,183,0.12)",
  paddingBottom: 8,
};

const historyNarrativeBlockStyle = {
  background: "rgba(166,120,183,0.08)",
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: APP_THEME.textSecondary,
  lineHeight: 1.75,
};
const actionsStatLabelStyle = {
  fontSize: 12,
  color: APP_THEME.textSecondary,
  textTransform: "uppercase",
  letterSpacing: 0.35,
};

const actionsStatValueStyle = {
  marginTop: 6,
  fontSize: 24,
  fontWeight: 900,
  color: APP_THEME.textPrimary,
  lineHeight: 1.3,
};

const actionsStatMetaStyle = {
  marginTop: 8,
  fontSize: 12,
  color: APP_THEME.textSecondary,
  lineHeight: 1.6,
};

const actionsInfoRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  fontSize: 13,
  color: APP_THEME.textPrimary,
  borderBottom: "1px solid rgba(166,120,183,0.12)",
  paddingBottom: 8,
};

const actionsNarrativeBlockStyle = {
  background: "rgba(166,120,183,0.08)",
  border: `1px solid ${APP_THEME.border}`,
  borderRadius: 14,
  padding: 12,
  fontSize: 13,
  color: APP_THEME.textSecondary,
  lineHeight: 1.75,
}; 

 function renderBeforeAfterPage() {
  const comparison = backendData.beforeAfter || null;

  const projectionBefore =
    Number(latestSummary?.global_risk_score || latestSummary?.risk_score || 72);

  const projectedGain =
    topActions.length > 0 ? Math.min(28, 8 + topActions.length * 3) : 12;

  const projectionAfter = Math.max(0, projectionBefore - projectedGain);

  const validationLabel = comparison
    ? "comparaison backend"
    : "projection locale";

  const beforeAfterRows = comparison?.segments_comparison || [
    {
      segment: "Poignet droit",
      before: 84,
      after: 66,
      delta: -18,
      interpretation: "Baisse projete significative si actions gestuelles et recuperation sont mises en ?uvre.",
    },
    {
      segment: "paule droite",
      before: 78,
      after: 63,
      delta: -15,
      interpretation: "Amlioration attendue apr?s reconfigur?ation de la hauteur et rduction de llvation du bras.",
    },
    {
      segment: "Tronc / lombaires",
      before: 67,
      after: 58,
      delta: -9,
      interpretation: "Gain probable si rduction des flexions et rapprochement mati?re.",
    },
  ];

  const globalDelta =
    comparison?.global_delta != null
      ? comparison.global_delta
      : projectionAfter - projectionBefore;

  const globalGain = Math.abs(globalDelta);

  const scoreTone = (score) => {
    if (score >= 80) return "#fca5a5";
    if (score >= 65) return "#fdba74";
    if (score >= 50) return "#fde68a";
    return "#86efac";
  };

  const deltaTone = (delta) => {
    if (delta <= -15) return "#86efac";
    if (delta <= -8) return "#bbf7d0";
    if (delta < 0) return "#fde68a";
    return "#fca5a5";
  };

  const evidenceNarrative = comparison
    ? "Comparaison backend fonde sur au moins deux analyses historises."
    : "Projection locale derive du screening, des actions correctives et des gains attendus.";

  const decisionBoard = [
    {
      title: "Amliorations les plus probables",
      text: "Les gains attendus paraissent les plus robustes sur les segments deja cibls par des actions correctives concrtes.",
    },
    {
      title: "Points  confirmer",
      text: "Les ameliorations projetes doivent etre confirmes par une nouvelle analyse video et un controle terrain avant / apr?s.",
    },
    {
      title: "Lecture managriale",
      text: "Le module avant / apr?s sert  objectiver la preuve d'am?lioration et  prioriser les investissements correctifs les plus efficients.",
    },
  ];

  return (
    <DesktopPageFrame
      title="Avant / apr?s correction"
      subtitle="Preuve d'amlioration multi-analyses et comparaison projete depuis le bundle existant."
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <div style={beforeAfterStatCardStyle}>
            <div style={beforeAfterStatLabelStyle}>Projection bundle</div>
            <div style={beforeAfterStatValueStyle}>{projectionBefore}</div>
            <div style={beforeAfterStatMetaStyle}>
              Projection simple depuis les gains attendus du screening.
            </div>
          </div>

          <div style={beforeAfterStatCardStyle}>
            <div style={beforeAfterStatLabelStyle}>Score avant</div>
            <div style={{ ...beforeAfterStatValueStyle, color: scoreTone(projectionBefore) }}>
              {projectionBefore}
            </div>
            <div style={beforeAfterStatMetaStyle}>Niveau de risque ou score global initial.</div>
          </div>

          <div style={beforeAfterStatCardStyle}>
            <div style={beforeAfterStatLabelStyle}>Projection apr?s</div>
            <div style={{ ...beforeAfterStatValueStyle, color: scoreTone(projectionAfter) }}>
              {projectionAfter}
            </div>
            <div style={beforeAfterStatMetaStyle}>Projection apr?s mise en ?uvre des actions prioritaires.</div>
          </div>

          <div style={beforeAfterStatCardStyle}>
            <div style={beforeAfterStatLabelStyle}>Gain potentiel</div>
            <div style={{ ...beforeAfterStatValueStyle, color: "#86efac" }}>
              {globalGain}
            </div>
            <div style={beforeAfterStatMetaStyle}>
              Validation: {validationLabel}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 18 }}>
          <ShellCard
            title="Comparaison backend"
            subtitle="Appelle la route avant/apr?s si au moins deux analyses sont disponibles."
          >
            <div style={{ display: "grid", gap: 12 }}>
              <div style={beforeAfterNarrativeBlockStyle}>
                {comparison
                  ? "La comparaison structure est calcule  partir des analyses historises disponibles."
                  : "La comparaison structure apparat ds que deux analyses sont presentes dans l'historique."}
              </div>

              {beforeAfterRows.map((row, index) => (
                <div
                  key={row.segment || index}
                  style={{
                    background: APP_THEME.bgSecondary,
                    border: `1px solid ${APP_THEME.border}`,
                    borderRadius: 18,
                    padding: 14,
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto",
                      gap: 12,
                      alignItems: "center",
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 800, color: APP_THEME.textPrimary }}>
                      {row.segment}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 900, color: deltaTone(row.delta) }}>
                      {row.delta > 0 ? `+${row.delta}` : row.delta}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div style={beforeAfterMetricCellStyle}>
                      <div style={beforeAfterMetricLabelStyle}>Avant</div>
                      <div style={{ ...beforeAfterMetricValueStyle, color: scoreTone(row.before) }}>
                        {row.before}
                      </div>
                    </div>
                    <div style={beforeAfterMetricCellStyle}>
                      <div style={beforeAfterMetricLabelStyle}>Aprs</div>
                      <div style={{ ...beforeAfterMetricValueStyle, color: scoreTone(row.after) }}>
                        {row.after}
                      </div>
                    </div>
                  </div>

                  <div style={beforeAfterNarrativeBlockStyle}>
                    {row.interpretation}
                  </div>
                </div>
              ))}
            </div>
          </ShellCard>

          <div style={{ display: "grid", gap: 18 }}>
            <ShellCard
              title="Lecture dvidence"
              subtitle="Qualite de preuve et niveau de confiance de la projection."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={beforeAfterNarrativeBlockStyle}>
                  <strong style={{ color: APP_THEME.textPrimary }}>Source :</strong> {evidenceNarrative}
                </div>
                <div style={beforeAfterNarrativeBlockStyle}>
                  <strong style={{ color: APP_THEME.textPrimary }}>InterprEtation :</strong> une amlioration projete ne vaut preuve robuste quaprs nouvelle mesure terrain ou nouvelle analyse video.
                </div>
                <div style={beforeAfterNarrativeBlockStyle}>
                  <strong style={{ color: APP_THEME.textPrimary }}>Usage :</strong> cette page sert  objectiver la dynamique de progres, pas  conclure seule  une conformit dfinitive.
                </div>
              </div>
            </ShellCard>

            <ShellCard
              title="Lecture stratgique premium"
              subtitle="Version direction / HSE / ergonomie / production."
            >
              <div style={{ display: "grid", gap: 10 }}>
                {decisionBoard.map((item) => (
                  <div key={item.title} style={beforeAfterNarrativeBlockStyle}>
                    <strong style={{ color: APP_THEME.textPrimary }}>{item.title} :</strong> {item.text}
                  </div>
                ))}
              </div>
            </ShellCard>
          </div>
        </div>
      </div>
    </DesktopPageFrame>
  );
}

function renderActionsPage() {
  const roadmapActions = Array.isArray(latestActions) && latestActions.length
    ? latestActions
    : [
        {
          id: "quick-1",
          title: "Rehausser la zone de travail principale",
          category: "Technique",
          priority: "Haute",
          horizon: "Quick win",
          owner: "Mthodes / Maintenance",
          cost: "Faible",
          feasibility: "leve",
          expected_impact: "Rduction de la flexion du tronc et amlioration de la posture de travail.",
          status: " lancer",
          lever: "Hauteur poste",
          risk_target: "Tronc / lombaires",
        },
        {
          id: "org-1",
          title: "Introduire des micro-pauses structures",
          category: "Organisationnelle",
          priority: "Haute",
          horizon: "Court terme",
          owner: "Production",
          cost: "Faible",
          feasibility: "Moyenne",
          expected_impact: "Rduction de la derive de fatigue et amlioration de la recuperation.",
          status: " valider",
          lever: "Recuperation / cadence",
          risk_target: "Fatigue cumulative",
        },
        {
          id: "training-1",
          title: "Former aux stratgies gestuelles plus conomes",
          category: "Formation",
          priority: "Moyenne",
          horizon: "Planifie",
          owner: "HSE / Ergonomie",
          cost: "Modr",
          feasibility: "leve",
          expected_impact: "Diminution des gestes contraignants et amlioration de la variabilit motrice.",
          status: "Planifie",
          lever: "Comptences gestuelles",
          risk_target: "Poignet / paule",
        },
        {
          id: "redesign-1",
          title: "Reconfigur?er le flux mati?re et la zone de prehension",
          category: "Redesign",
          priority: "Haute",
          horizon: "Moyen terme",
          owner: "Mthodes / Production",
          cost: "Modr  lev",
          feasibility: "Moyenne",
          expected_impact: "Rduction des dplacements inutiles, meilleure fluidit op?ratoire et baisse des gestes de compensation.",
          status: " cadrer",
          lever: "Implantation / flux",
          risk_target: "epaules / tronc / cadence",
        },
      ];

  const normalizedActions = roadmapActions.map((action, index) => {
    const priorityWeight =
      String(action.priority || "").toLowerCase().includes("haute") ? 90 :
      String(action.priority || "").toLowerCase().includes("moyenne") ? 65 :
      40;

    const feasibilityWeight =
      String(action.feasibility || "").toLowerCase().includes("lev") ||
      String(action.feasibility || "").toLowerCase().includes("elev")
        ? 85
        : String(action.feasibility || "").toLowerCase().includes("moy")
        ? 60
        : 35;

    const costPenalty =
      String(action.cost || "").toLowerCase().includes("faible") ? 10 :
      String(action.cost || "").toLowerCase().includes("mod") ? 20 :
      32;

    const actionabilityScore = Math.max(
      0,
      Math.round(priorityWeight * 0.5 + feasibilityWeight * 0.35 - costPenalty * 0.15)
    );

    return {
      ...action,
      actionabilityScore,
      sequence: index + 1,
    };
  });

  const sortedActions = [...normalizedActions].sort(
    (a, b) => b.actionabilityScore - a.actionabilityScore
  );

  const quickWins = sortedActions.filter((a) =>
    String(a.horizon || "").toLowerCase().includes("quick") ||
    String(a.horizon || "").toLowerCase().includes("court")
  );

  const redesignActions = sortedActions.filter((a) =>
    String(a.category || "").toLowerCase().includes("redesign") ||
    String(a.category || "").toLowerCase().includes("tech") ||
    String(a.category || "").toLowerCase().includes("organ")
  );

  const governanceBoard = [
    { role: "Production", mission: "Arbitrer faisabilit terrain et fentres dimplmentation." },
    { role: "Mthodes", mission: "Piloter la reconfigur?ation poste / flux / cadence." },
    { role: "HSE / Ergonomie", mission: "Valider la coherence prevention et les indicateurs avant / apr?s." },
    { role: "Management", mission: "Prioriser les investissements et scuriser la continuite oprationnelle." },
  ];

  const beforeAfterIndicators = sortedActions.map((action, index) => ({
    id: action.id || `baa-${index}`,
    indicator: action.title,
    before: "Etat initial ? documenter",
    after: "Etat post-action ? mesurer",
    metric: action.expected_impact || "Impact attendu  confirmer",
    risk_target: action.risk_target || "Cible  prciser",
  }));

  const statusTone = (status) => {
    const s = String(status || "").toLowerCase();
    if (s.includes("fait") || s.includes("term")) {
      return { bg: "rgba(34,197,94,0.14)", color: "#86efac", border: "rgba(34,197,94,0.24)" };
    }
    if (s.includes("valid")) {
      return { bg: "rgba(168,85,247,0.14)", color: "#d8b4fe", border: "rgba(168,85,247,0.24)" };
    }
    if (s.includes("lancer")) {
      return { bg: "rgba(249,115,22,0.14)", color: "#fdba74", border: "rgba(249,115,22,0.24)" };
    }
    if (s.includes("cadr")) {
      return { bg: "rgba(244,114,182,0.14)", color: "#f9a8d4", border: "rgba(244,114,182,0.24)" };
    }
    return { bg: "rgba(166,120,183,0.14)", color: APP_THEME.textSecondary, border: APP_THEME.border };
  };

  const scoreTone = (score) => {
    if (score >= 80) return "#86efac";
    if (score >= 65) return "#fde68a";
    if (score >= 50) return "#fdba74";
    return "#fca5a5";
  };

  return (
    <DesktopPageFrame
      title="Actions correctives"
      subtitle="Quick wins, redesign et suivi avant / apres sans casser la logique prevention existante."
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <div style={actionsStatCardStyle}>
            <div style={actionsStatLabelStyle}>Roadmap corrective</div>
            <div style={actionsStatValueStyle}>{sortedActions.length}</div>
            <div style={actionsStatMetaStyle}>Actions techniques, organisationnelles et formation.</div>
          </div>

          <div style={actionsStatCardStyle}>
            <div style={actionsStatLabelStyle}>Quick wins</div>
            <div style={actionsStatValueStyle}>{quickWins.length}</div>
            <div style={actionsStatMetaStyle}>Mesures rapides  faible friction de dploiement.</div>
          </div>

          <div style={actionsStatCardStyle}>
            <div style={actionsStatLabelStyle}>Redesign</div>
            <div style={actionsStatValueStyle}>{redesignActions.length}</div>
            <div style={actionsStatMetaStyle}>Transformations techniques et organisationnelles.</div>
          </div>

          <div style={actionsStatCardStyle}>
            <div style={actionsStatLabelStyle}>Suivi avant / apr?s</div>
            <div style={actionsStatValueStyle}>{beforeAfterIndicators.length}</div>
            <div style={actionsStatMetaStyle}>Indicateurs  mesurer pour objectiver lamlioration.</div>
          </div>

          <div style={actionsStatCardStyle}>
            <div style={actionsStatLabelStyle}>God mode index</div>
            <div style={actionsStatValueStyle}>
              {sortedActions.length
                ? Math.round(sortedActions.reduce((sum, a) => sum + a.actionabilityScore, 0) / sortedActions.length)
                : 0}
            </div>
            <div style={actionsStatMetaStyle}>Indice de dployabilit croisant priorit, cot et faisabilit.</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 18 }}>
          <ShellCard
            title="Roadmap corrective orchestre"
            subtitle="Priorisation multi-leviers avec score dactionnabilit."
          >
            <div style={{ display: "grid", gap: 12 }}>
              {sortedActions.map((action, index) => {
                const tone = statusTone(action.status);
                return (<div
                    key={action.id || `action-${index}`}
                    style={{
                      background: APP_THEME.bgSecondary,
                      border: `1px solid ${APP_THEME.border}`,
                      borderRadius: 18,
                      padding: 14,
                      display: "grid",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto",
                        gap: 12,
                        alignItems: "start",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: APP_THEME.textPrimary }}>
                          {action.sequence}. {action.title}
                        </div>
                        <div style={{ marginTop: 4, fontSize: 12, color: APP_THEME.textSecondary }}>
                          {action.category}  {action.horizon}  cible: {action.risk_target || " prciser"}
                        </div>
                      </div>

                      <span
                        style={{
                          padding: "6px 10px",
                          borderRadius: 999,
                          background: tone.bg,
                          color: tone.color,
                          border: `1px solid ${tone.border}`,
                          fontSize: 11,
                          fontWeight: 800,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {action.status || " suivre"}
                      </span>
                    </div>

                    <div style={{ display: "grid", gap: 8 }}>
                      <div style={actionsInfoRowStyle}>
                        <span>Responsable</span>
                        <strong>{action.owner || " affecter"}</strong>
                      </div>
                      <div style={actionsInfoRowStyle}>
                        <span>Cot</span>
                        <strong>{action.cost || " estimeer"}</strong>
                      </div>
                      <div style={actionsInfoRowStyle}>
                        <span>Faisabilit</span>
                        <strong>{action.feasibility || " confirmer"}</strong>
                      </div>
                      <div style={actionsInfoRowStyle}>
                        <span>Levier principal</span>
                        <strong>{action.lever || " prciser"}</strong>
                      </div>
                      <div style={actionsInfoRowStyle}>
                        <span>Actionability score</span>
                        <strong style={{ color: scoreTone(action.actionabilityScore) }}>
                          {action.actionabilityScore}/100
                        </strong>
                      </div>
                    </div>

                    <div style={actionsNarrativeBlockStyle}>
                      <strong style={{ color: APP_THEME.textPrimary }}>Impact attendu :</strong>{" "}
                      {action.expected_impact || "Impact  documenter apr?s analyse complte."}
                    </div>
                  </div>
                );
              })}
            </div>
          </ShellCard>

          <div style={{ display: "grid", gap: 18 }}>
            <ShellCard
              title="Arbitrage quick wins vs redesign"
              subtitle="Dcision intelligente entre action immdiate et transformation structurelle."
            >
              <div style={{ display: "grid", gap: 10 }}>
                <div style={actionsNarrativeBlockStyle}>
                  <strong style={{ color: APP_THEME.textPrimary }}>Quick wins :</strong>  privilgier lorsque limpact est rapide,
                  le cot faible et la faisabilit leve sans perturber fortement la production.
                </div>
                <div style={actionsNarrativeBlockStyle}>
                  <strong style={{ color: APP_THEME.textPrimary }}>Redesign :</strong>  engager lorsque les contraintes sont systmiques
                  et quune correction locale ne suffit plus  rduire le risque.
                </div>
                <div style={actionsNarrativeBlockStyle}>
                  <strong style={{ color: APP_THEME.textPrimary }}>Principe god mode :</strong> ne pas empiler des actions isoles,
                  mais construire une squence cohrente de transformation prventive.
                </div>
              </div>
            </ShellCard>

            <ShellCard
              title="Gouvernance de dploiement"
              subtitle="Rpartition des rles pour excuter la roadmap sans friction."
            >
              <div style={{ display: "grid", gap: 10 }}>
                {governanceBoard.map((item) => (
                  <div
                    key={item.role}
                    style={{
                      background: APP_THEME.bgSecondary,
                      border: `1px solid ${APP_THEME.border}`,
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 800, color: APP_THEME.textPrimary }}>
                      {item.role}
                    </div>
                    <div style={{ marginTop: 6, fontSize: 12, color: APP_THEME.textSecondary, lineHeight: 1.6 }}>
                      {item.mission}
                    </div>
                  </div>
                ))}
              </div>
            </ShellCard>
          </div>
        </div>

        <ShellCard
          title="Avant / apr?s pilot"
          subtitle="Mesures de preuve et validation de lefficacit des actions correctives."
        >
          <div style={{ display: "grid", gap: 12 }}>
            {beforeAfterIndicators.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.1fr 0.8fr 0.8fr 1fr 0.8fr",
                  gap: 14,
                  padding: 14,
                  borderRadius: 18,
                  background: APP_THEME.bgSecondary,
                  border: `1px solid ${APP_THEME.border}`,
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>Indicateur</div>
                  <div style={{ marginTop: 6, fontSize: 13, fontWeight: 800, color: APP_THEME.textPrimary }}>
                    {item.indicator}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>Avant</div>
                  <div style={{ marginTop: 6, fontSize: 13, color: APP_THEME.textPrimary }}>{item.before}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>Aprs</div>
                  <div style={{ marginTop: 6, fontSize: 13, color: APP_THEME.textPrimary }}>{item.after}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>Mesure attendue</div>
                  <div style={{ marginTop: 6, fontSize: 13, color: APP_THEME.textPrimary }}>{item.metric}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>Cible risque</div>
                  <div style={{ marginTop: 6, fontSize: 13, color: APP_THEME.textPrimary }}>{item.risk_target}</div>
                </div>
              </div>
            ))}
          </div>
        </ShellCard>

        <ShellCard
          title="Lecture stratgique premium"
          subtitle="Version direction / HSE / ergonomie / production."
        >
          <div style={{ display: "grid", gap: 10 }}>
            <div style={actionsNarrativeBlockStyle}>
              La logique corrective ne doit pas se limiter  une juxtaposition de mesures. Elle doit articuler quick wins,
              redesign progressif, accompagnement des oprateurs et suivi mesurable.
            </div>
            <div style={actionsNarrativeBlockStyle}>
              Une action correcte en god mode est une action priorise, gouverne, mesure et relie explicitement
               une cible de risque,  un responsable et  un horizon raliste.
            </div>
            <div style={actionsNarrativeBlockStyle}>
              Le suivi avant / apr?s devient ici un dispositif de preuve defficacit, utile  la fois pour la prevention,
              le management et la demonstration scientifique.
            </div>
          </div>
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}

  function renderSettingsPage() {
    return (
      <DesktopPageFrame title="Parametres" subtitle="Theme, langue, reprise de session, verrouillage et preferences desktop.">
        <ShellCard title="Preferences desktop" subtitle="Enregistrees par compte et rechargees au demarrage.">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Theme</span>
              <select value={settingsForm.theme} onChange={(event) => setSettingsForm((current) => ({ ...current, theme: event.target.value }))} style={inputStyle()}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Langue</span>
              <select value={settingsForm.language} onChange={(event) => setSettingsForm((current) => ({ ...current, language: event.target.value }))} style={inputStyle()}>
                <option value="fr">Francais</option>
                <option value="en">English</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Auto-lock (minutes)</span>
              <input type="number" min="1" max="120" value={settingsForm.autoLockMinutes} onChange={(event) => setSettingsForm((current) => ({ ...current, autoLockMinutes: Number(event.target.value || 10) }))} style={inputStyle()} />
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Workspace par defaut</span>
              <input value={settingsForm.lastWorkspace} onChange={(event) => setSettingsForm((current) => ({ ...current, lastWorkspace: event.target.value }))} style={inputStyle()} />
            </label>
          </div>
          <div style={{ marginTop: 14, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12 }}>
              <input type="checkbox" checked={settingsForm.rememberMe} onChange={(event) => setSettingsForm((current) => ({ ...current, rememberMe: event.target.checked }))} />
              Se souvenir de moi
            </label>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12 }}>
              <input type="checkbox" checked={settingsForm.sidebarCollapsed} onChange={(event) => setSettingsForm((current) => ({ ...current, sidebarCollapsed: event.target.checked }))} />
              Sidebar compacte
            </label>
          </div>
          <div style={{ marginTop: 16 }}>
            <button type="button" onClick={savePreferences} style={primaryButtonStyle()} disabled={busy}>
              Enregistrer les preferences
            </button>
          </div>
        </ShellCard>
      </DesktopPageFrame>
    );
  }

  function renderProfilePage() {
    return (
      <DesktopPageFrame title="Profil utilisateur" subtitle="Compte local, avatar optionnel, role, preferences et traces de connexion.">
        <ShellCard title="Informations du profil" subtitle="Chaque utilisateur dispose de ses propres analyses, exports et historiques.">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Pr?nom</span>
              <input value={profileForm.firstName} onChange={(event) => setProfileForm((current) => ({ ...current, firstName: event.target.value }))} style={inputStyle()} />
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Nom</span>
              <input value={profileForm.lastName} onChange={(event) => setProfileForm((current) => ({ ...current, lastName: event.target.value }))} style={inputStyle()} />
            </label>
            <label style={{ display: "grid", gap: 6, gridColumn: "1 / -1" }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Avatar / chemin local</span>
              <input value={profileForm.avatarPath} onChange={(event) => setProfileForm((current) => ({ ...current, avatarPath: event.target.value }))} style={inputStyle()} />
            </label>
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" onClick={saveProfile} style={primaryButtonStyle()} disabled={busy}>
              Mettre a jour le profil
            </button>
            <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)", alignSelf: "center" }}>
              Username: {session?.user?.username || "derived"} | Role: {session?.user?.role || "owner"}
            </div>
          </div>
        </ShellCard>
      </DesktopPageFrame>
    );
  }

  function renderSecurityPage() {
    return (
      <DesktopPageFrame title="Securite & session" subtitle="Hash + salt, verrouillage, journal des evenements et re-authentification locale.">
        <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 16 }}>
          <ShellCard title="Changer le mot de passe" subtitle="Action protegee et journalisee localement.">
            <div style={{ display: "grid", gap: 10 }}>
              <PasswordField label="Mot de passe actuel" value={passwordForm.currentPassword} onChange={(value) => setPasswordForm((current) => ({ ...current, currentPassword: value }))} placeholder="Mot de passe actuel" show={showPassword} onToggle={() => setShowPassword((current) => !current)} />
              <PasswordField label="Nouveau mot de passe" value={passwordForm.newPassword} onChange={(value) => setPasswordForm((current) => ({ ...current, newPassword: value }))} placeholder="Nouveau mot de passe" show={showSignupPassword} onToggle={() => setShowSignupPassword((current) => !current)} />
              <PasswordField label="Confirmation" value={passwordForm.confirmPassword} onChange={(value) => setPasswordForm((current) => ({ ...current, confirmPassword: value }))} placeholder="Confirmation du mot de passe" show={showSignupConfirm} onToggle={() => setShowSignupConfirm((current) => !current)} />
              <div>
                <button type="button" onClick={submitPasswordChange} style={primaryButtonStyle()} disabled={busy}>
                  Mettre a jour le mot de passe
                </button>
              </div>
            </div>
          </ShellCard>
          <ShellCard title="Journal des connexions" subtitle="Evenements sensibles lies a ce poste desktop et a ce compte.">
            <div style={{ display: "grid", gap: 10, maxHeight: 420, overflow: "auto" }}>
              {securityEvents.length ? securityEvents.map((event) => (
                <div key={event.id} style={{ padding: 12, borderRadius: 16, background: "rgba(255,255,255,0.03)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong>{event.eventType}</strong>
                    <span style={{ fontSize: 11, color: "var(--desktop-text-secondary)" }}>{formatDateTime(event.createdAt)}</span>
                  </div>
                  <div style={{ marginTop: 6, fontSize: 11, color: "var(--desktop-text-secondary)" }}>{event.message}</div>
                </div>
              )) : <div style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Aucun evenement de securite pour le moment.</div>}
            </div>
          </ShellCard>
        </div>
      </DesktopPageFrame>
    );
  }

  function renderSupportPage() {
    return (
      <DesktopPageFrame title="Support / aide" subtitle="Architecture desktop, version de l'application, raccourcis et statut de connectivite locale.">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <ShellCard title="A propos" subtitle="Base desktop native autour du cockpit scientifique existant.">
            <MetricList
              items={[
                { label: "Version app", value: latestBundle?.versioning?.software_version || "Desktop Preview 0.1.0" },
                { label: "Mode runtime", value: authState?.appSettings?.mode || "browser-dev" },
                { label: "API backend", value: apiBase },
                { label: "Health", value: backendData.health?.status || "indisponible" },
              ]}
            />
          </ShellCard>
          <ShellCard title="Raccourcis utiles" subtitle="Optimises pour une experience desktop rapide.">
            <div style={{ display: "grid", gap: 8, fontSize: 12 }}>
              <div><strong>Ctrl + L</strong> : verrouiller rapidement la session</div>
              <div><strong>Alt + 1..9</strong> : navigation rapide dans les pages majeures</div>
              <div><strong>Workspace</strong> : ouvre le cockpit complet existant</div>
              <div><strong>Exports</strong> : ouvre directement les endpoints backend preserves</div>
            </div>
          </ShellCard>
        </div>
      </DesktopPageFrame>
    );
  }

function renderFallbackPage() {
  return (
    <DesktopPageFrame
      title={activeNav.label}
      subtitle={activeNav.description}
    >
      <div
        style={{
          minHeight: "60vh",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            padding: 28,
            borderRadius: 28,
            textAlign: "center",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
          }}
        >
          {/* ICON */}
          <div
            style={{
              width: 70,
              height: 70,
              margin: "0 auto 18px",
              borderRadius: 20,
              display: "grid",
              placeItems: "center",
              fontSize: 28,
              background:
                "linear-gradient(135deg, rgba(112,245,216,0.2), rgba(131,231,255,0.12))",
              border: "1px solid rgba(112,245,216,0.25)",
            }}
          >
            ⚙️
          </div>

          {/* TITLE */}
          <h2
            style={{
              margin: "0 0 10px",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: -0.3,
              color: "var(--desktop-text-primary)",
            }}
          >
            Module en cours de construction
          </h2>

          {/* DESCRIPTION */}
          <p
            style={{
              margin: "0 0 18px",
              fontSize: 13,
              lineHeight: 1.7,
              color: "var(--desktop-text-secondary)",
            }}
          >
            Cette section est en cours d’enrichissement. La navigation desktop
            est déjà active, et ce module sera progressivement spécialisé sans
            impacter les fonctionnalités existantes.
          </p>

          {/* ACTION */}
          <button
            type="button"
            onClick={() => handleRouteChange("workspace")}
            style={{
              padding: "10px 16px",
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              background:
                "linear-gradient(135deg, #70f5d8, #83e7ff)",
              color: "#041018",
              border: "none",
              boxShadow: "0 8px 25px rgba(112,245,216,0.3)",
            }}
          >
            Ouvrir le cockpit complet
          </button>
        </div>
      </div>
    </DesktopPageFrame>
  );
}
function renderQuestionnairePage() {
  const questionnaireLang =
    typeof window !== "undefined"
      ? (
          window.localStorage.getItem("ergoai_lang") ||
          window.localStorage.getItem("i18nextLng") ||
          document.documentElement.lang ||
          "fr"
        ).slice(0, 2)
      : "fr";
  return (
    <DesktopPageFrame
      title="Questionnaires"
      subtitle="Auto-valuation TMS, fatigue, psychosocial et environnement."
      right={
        <button
          type="button"
          onClick={() => handleRouteChange("dashboard")}
          style={ghostButtonStyle()}
        >
          Retour Dashboard
        </button>
      }
    >
      <MultilingualQuestionnaireModule
        P={P}
        operatorName={op.name}
        station={op.role}
        lang={questionnaireLang}
        uiLang={questionnaireLang}
      />
    </DesktopPageFrame>
  );
}

function renderROIPage() {
  return (
    <DesktopPageFrame
      title="ROI prevention"
      subtitle="Calcul du retour sur prevention TMS adapte au contexte PME textile tunisienne."
      right={
        <button
          type="button"
          onClick={() => handleRouteChange("dashboard")}
          style={ghostButtonStyle()}
        >
          Retour Dashboard
        </button>
      }
    >
      <PreventionROIModule P={P} />
    </DesktopPageFrame>
  );
}

function renderStandardsPage() {
  const standards = [
    {
      key: "iso11226",
      title: "ISO 11226",
      level: "MEDIUM",
      score: 68,
      domain: "Postures statiques",
      shortText: "Flexion du tronc et maintien prolong possibles selon poste.",
      scientific:
        "Lecture oriente postures statiques prolongees, maintien segmentaire et exigences de duree d'exposition. Le signal suggre une vigilance modre  significative sur les postures maintenues.",
      requirement:
        "Documenter precisement angle, duree de maintien et frequence d'exposition pour consolider la conformit.",
      priority: "Tronc / rachis / maintien postural",
      confidence: 78,
    },
    {
      key: "iso11228",
      title: "ISO 11228",
      level: "LOW",
      score: 54,
      domain: "Manutention manuelle",
      shortText: "Donnees poids/frequence necessaires pour calcul robuste.",
      scientific:
        "Lecture prudente car lvaluation manutention manuelle dpend fortement de la charge, de la frequence, de la distance et des conditions de prise.",
      requirement:
        "Completer poids, frequence, hauteur de prise/dpose et distance de deplacement pour interprtation robuste.",
      priority: "Flux / manutention / prise mati?re",
      confidence: 52,
    },
    {
      key: "rula_reba",
      title: "RULA / REBA",
      level: "HIGH",
      score: 82,
      domain: "Postures membres suprieurs",
      shortText: "Poignets, epaules et tronc en priorit.",
      scientific:
        "Signal fort sur les segments distaux et proximaux, particulirement utile pour objectiver rapidement les contraintes posturales observes sur les membres suprieurs et le tronc.",
      requirement:
        "Verifier les postures cles sur images/video et stabiliser le scoring sur les sequences les plus critiques.",
      priority: "Poignets / epaules / tronc",
      confidence: 88,
    },
    {
      key: "ocra",
      title: "OCRA",
      level: "MEDIUM",
      score: 76,
      domain: "Rptitivit",
      shortText: "Frequence gestes fins et recuperation ? objectiver.",
      scientific:
        "Lecture focalisee sur la repetitivite, la recuperation, la frequence gestuelle, les postures associ?es et les facteurs complementaires. Trs utile si l'activite comporte gestes fins rpts.",
      requirement:
        "Objectiver frequence, temps de recuperation, stereotypie, force et facteurs complementaires.",
      priority: "Rptitivit fine / recuperation / cadence",
      confidence: 74,
    },
  ];

  const levelTone = (level) => {
    const value = String(level || "").toUpperCase();
    if (value === "HIGH" || value === "VERY HIGH") {
      return {
        bg: "rgba(239,68,68,0.14)",
        border: "rgba(239,68,68,0.28)",
        color: "#fca5a5",
      };
    }
    if (value === "MEDIUM") {
      return {
        bg: "rgba(245,158,11,0.14)",
        border: "rgba(245,158,11,0.28)",
        color: "#fcd34d",
      };
    }
    return {
      bg: "rgba(34,197,94,0.14)",
      border: "rgba(34,197,94,0.28)",
      color: "#86efac",
    };
  };

  const strongestStandard =
    [...standards].sort((a, b) => b.score - a.score)[0] || null;

  const averageScore = standards.length
    ? Math.round(standards.reduce((sum, item) => sum + item.score, 0) / standards.length)
    : 0;

  const highPriorityCount = standards.filter((item) => item.level === "HIGH").length;

  const normativeSynthesis = [
    "La lecture multi-standards ne remplace pas l'analyse de l'activite relle, mais elle permet de structurer les priorits de prevention.",
    "Les convergences entre RULA/REBA et OCRA renforcent la plausibilit dune exposition combine posture + repetitivite.",
    "Les resultats ISO doivent rester prudents lorsque les variables de duree, de charge ou de frequence ne sont pas completement objectives.",
  ];

  const convergenceMatrix = [
    {
      axis: "Tronc / posture maintenue",
      standards: "ISO 11226 + RULA / REBA",
      interpretation: "Convergence probable sur le maintien postural et les flexions soutenues.",
    },
    {
      axis: "Membres suprieurs",
      standards: "RULA / REBA + OCRA",
      interpretation: "Convergence probable sur la combinaison posture + repetitivite.",
    },
    {
      axis: "Manutention / charge",
      standards: "ISO 11228",
      interpretation: "Lecture encore partielle tant que poids/frequence/distance restent incomplets.",
    },
  ];

  return (
    <DesktopPageFrame
      title="Standards ergonomiques"
      subtitle="Lecture synthetique ISO 11226, ISO 11228, RULA, REBA, OCRA et priorisation."
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <div style={standardsStatCardStyle}>
            <div style={standardsStatLabelStyle}>Retour dashboard</div>
            <div style={standardsStatValueStyle}>{averageScore}/100</div>
            <div style={standardsStatMetaStyle}>
              Conformite ergonomique & standards.
            </div>
          </div>

          <div style={standardsStatCardStyle}>
            <div style={standardsStatLabelStyle}>Standard dominant</div>
            <div style={standardsStatValueStyle}>
              {strongestStandard ? strongestStandard.title : "N/A"}
            </div>
            <div style={standardsStatMetaStyle}>
              Mthode donnant actuellement le signal le plus fort.
            </div>
          </div>

          <div style={standardsStatCardStyle}>
            <div style={standardsStatLabelStyle}>Signal lev</div>
            <div style={standardsStatValueStyle}>{highPriorityCount}</div>
            <div style={standardsStatMetaStyle}>
              Standards prsentant une criticite haute.
            </div>
          </div>

          <div style={standardsStatCardStyle}>
            <div style={standardsStatLabelStyle}>Lecture globale</div>
            <div style={standardsStatValueStyle}>God mode</div>
            <div style={standardsStatMetaStyle}>
              Lecture multi-normative, convergences et prudence dinterprtation.
            </div>
          </div>
        </div>

        <ShellCard
          title="Conformite ergonomique & standards"
          subtitle="Lecture synthetique ISO / RULA / REBA / OCRA pour orienter la prevention."
        >
          <div style={{ display: "grid", gap: 12 }}>
            {standards.map((item) => {
              const tone = levelTone(item.level);
              return (<div
                  key={item.key}
                  style={{
                    background: APP_THEME.bgSecondary,
                    border: `1px solid ${APP_THEME.border}`,
                    borderRadius: 18,
                    padding: 16,
                    display: "grid",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto auto",
                      gap: 12,
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 900, color: APP_THEME.textPrimary }}>
                        {item.title}
                      </div>
                      <div style={{ marginTop: 4, fontSize: 12, color: APP_THEME.textSecondary }}>
                        {item.domain}
                      </div>
                    </div>

                    <span
                      style={{
                        padding: "6px 10px",
                        borderRadius: 999,
                        background: tone.bg,
                        border: `1px solid ${tone.border}`,
                        color: tone.color,
                        fontSize: 11,
                        fontWeight: 800,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.level}
                    </span>

                    <div
                      style={{
                        minWidth: 60,
                        textAlign: "right",
                        fontSize: 24,
                        fontWeight: 900,
                        color: APP_THEME.textPrimary,
                      }}
                    >
                      {item.score}
                    </div>
                  </div>

                  <div style={standardsNarrativeBlockStyle}>{item.shortText}</div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div style={standardsNarrativeBlockStyle}>
                      <strong style={{ color: APP_THEME.textPrimary }}>Lecture scientifique :</strong>{" "}
                      {item.scientific}
                    </div>
                    <div style={standardsNarrativeBlockStyle}>
                      <strong style={{ color: APP_THEME.textPrimary }}>Donnees  consolider :</strong>{" "}
                      {item.requirement}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center" }}>
                    <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>
                      Priorite prevention: <strong style={{ color: APP_THEME.textPrimary }}>{item.priority}</strong>
                    </div>
                    <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>
                      Confiance: <strong style={{ color: APP_THEME.textPrimary }}>{item.confidence}%</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ShellCard>

        <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 18 }}>
          <ShellCard
            title="Matrice de convergence normative"
            subtitle="Convergences, complmentarits et angles morts entre standards."
          >
            <div style={{ display: "grid", gap: 12 }}>
              {convergenceMatrix.map((item) => (
                <div
                  key={item.axis}
                  style={{
                    background: APP_THEME.bgSecondary,
                    border: `1px solid ${APP_THEME.border}`,
                    borderRadius: 16,
                    padding: 14,
                    display: "grid",
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 800, color: APP_THEME.textPrimary }}>
                    {item.axis}
                  </div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary }}>
                    Standards mobiliss: <strong style={{ color: APP_THEME.textPrimary }}>{item.standards}</strong>
                  </div>
                  <div style={{ fontSize: 12, color: APP_THEME.textSecondary, lineHeight: 1.7 }}>
                    {item.interpretation}
                  </div>
                </div>
              ))}
            </div>
          </ShellCard>

          <ShellCard
            title="Synthese normative premium"
            subtitle="Lecture direction / HSE / ergonomie / production."
          >
            <div style={{ display: "grid", gap: 10 }}>
              {normativeSynthesis.map((text, index) => (
                <div key={index} style={standardsNarrativeBlockStyle}>
                  {text}
                </div>
              ))}
            </div>
          </ShellCard>
        </div>
      </div>
    </DesktopPageFrame>
  );
}
function renderSynthesisPage() {
  return (
    <DesktopPageFrame
      title="Synthese executive"
      subtitle="Resume decisionnel pour direction, RH, production et prevention."
      right={
        <button
          type="button"
          onClick={() => handleRouteChange("dashboard")}
          style={ghostButtonStyle()}
        >
          Retour Dashboard
        </button>
      }
    >
      <ExecutiveSynthesisModule
        P={P}
        questionnaireScore={68}
        roiPercent={220}
      />
    </DesktopPageFrame>
  );
}

function renderComparisonPage() {
  const activeVideoAnalysis =
    latestBundle ||
    latestSummary ||
    history?.[0] ||
    {};

  const gapAnalysis = compareUserPrescritWithVideoReal({
    prescritForm,
    videoAnalysis: activeVideoAnalysis,
  });

  const expected = gapAnalysis.expected || {};
  const observed = gapAnalysis.observed || {};
  const delta = gapAnalysis.delta || {};
  const differences = Array.isArray(gapAnalysis.possible_causes)
    ? gapAnalysis.possible_causes
    : [];

  return (
    <DesktopPageFrame
      title="Comparaison fiche / reel"
      subtitle="Le prescrit est saisi ou importe par l'utilisateur ; le reel est calcule depuis la video analysee."
    >
      <div style={{ display: "grid", gap: 16 }}>
        <ShellCard
          title="Fiche prescrite - saisie ou import"
          subtitle="Ecris le travail prescrit manuellement ou importee une fiche. La video sert uniquement au travail reel observe."
        >
          <div style={{ display: "grid", gap: 12 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(180px, 1fr))",
                gap: 10,
              }}
            >
              <input
                placeholder="Nom operation ex: Assemblage ourlet"
                value={prescritForm.operationName}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    operationName: e.target.value,
                  }))
                }
                style={inputStyle()}
              />

              <input
                placeholder="Poste ex: Piquage / Coupe / Repassage"
                value={prescritForm.station}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    station: e.target.value,
                  }))
                }
                style={inputStyle()}
              />

              <input
                placeholder="Code fiche ex: SBM-OP-001"
                value={prescritForm.taskSheetCode}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    taskSheetCode: e.target.value,
                  }))
                }
                style={inputStyle()}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(180px, 1fr))",
                gap: 10,
              }}
            >
              <input
                placeholder="Cycle attendu en secondes ex: 42"
                value={prescritForm.expectedCycleSec}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    expectedCycleSec: e.target.value,
                  }))
                }
                style={inputStyle()}
              />

              <input
                placeholder="Cadence attendue par minute ex: 1.43"
                value={prescritForm.expectedCadencePerMin}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    expectedCadencePerMin: e.target.value,
                  }))
                }
                style={inputStyle()}
              />
            </div>

            <textarea
              placeholder="Posture prescrite : ex. dos droit, epaules rel?ch?es, poignets neutres..."
              value={prescritForm.prescribedPosture}
              onChange={(e) =>
                setPrescritForm((prev) => ({
                  ...prev,
                  prescribedPosture: e.target.value,
                }))
              }
              style={{ ...inputStyle(), minHeight: 76, resize: "vertical" }}
            />

            <textarea
              placeholder="Reach attendu / zone d'atteinte : ex. mati?re proche du corps, prise < 40 cm..."
              value={prescritForm.expectedReach}
              onChange={(e) =>
                setPrescritForm((prev) => ({
                  ...prev,
                  expectedReach: e.target.value,
                }))
              }
              style={{ ...inputStyle(), minHeight: 76, resize: "vertical" }}
            />

            <textarea
              placeholder="etapes prescrites : une etape par ligne"
              value={prescritForm.expectedStepsText}
              onChange={(e) =>
                setPrescritForm((prev) => ({
                  ...prev,
                  expectedStepsText: e.target.value,
                }))
              }
              style={{ ...inputStyle(), minHeight: 120, resize: "vertical" }}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(180px, 1fr))",
                gap: 10,
              }}
            >
              <textarea
                placeholder="Standard qualite : ex. couture droite, marge respectee, absence de defaut..."
                value={prescritForm.qualityStandard}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    qualityStandard: e.target.value,
                  }))
                }
                style={{ ...inputStyle(), minHeight: 76, resize: "vertical" }}
              />

              <textarea
                placeholder="Outils / materiel : ex. machine plate, ciseaux, table, fer..."
                value={prescritForm.tools}
                onChange={(e) =>
                  setPrescritForm((prev) => ({
                    ...prev,
                    tools: e.target.value,
                  }))
                }
                style={{ ...inputStyle(), minHeight: 76, resize: "vertical" }}
              />
            </div>

            <textarea
              placeholder="Notes prescriptives complementaires"
              value={prescritForm.notes}
              onChange={(e) =>
                setPrescritForm((prev) => ({
                  ...prev,
                  notes: e.target.value,
                }))
              }
              style={{ ...inputStyle(), minHeight: 76, resize: "vertical" }}
            />

            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <label style={ghostButtonStyle()}>
                Telecharger fiche TXT/CSV/MD/JSON/PDF/DOCX
                <input
                  type="file"
                  accept=".txt,.csv,.md,.json,.pdf,.doc,.docx"
                  style={{ display: "none" }}
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;

                    const text = await readPrescritFile(file);
                    setPrescritRawText(text);

                    const parsed = parsePrescritText(text);

                    setPrescritForm((prev) => ({
                      ...prev,
                      operationName:
                        parsed.operationName || prev.operationName,
                      expectedCycleSec:
                        parsed.expectedCycleSec !== ""
                          ? parsed.expectedCycleSec
                          : prev.expectedCycleSec,
                      expectedCadencePerMin:
                        parsed.expectedCadencePerMin !== ""
                          ? parsed.expectedCadencePerMin
                          : prev.expectedCadencePerMin,
                      prescribedPosture:
                        parsed.prescribedPosture || prev.prescribedPosture,
                      expectedReach:
                        parsed.expectedReach || prev.expectedReach,
                      qualityStandard:
                        parsed.qualityStandard || prev.qualityStandard,
                      expectedStepsText:
                        parsed.expectedStepsText || prev.expectedStepsText,
                      notes: parsed.notes || prev.notes,
                    }));
                  }}
                />
              </label>

              <button
                type="button"
                style={primaryButtonStyle()}
                onClick={() => {
                  setPrescritForm(EMPTY_PRESCRIT_FORM);
                  setPrescritRawText("");
                }}
              >
                Reinitialiser fiche
              </button>
            </div>

            {prescritRawText ? (
              <details>
                <summary
                  style={{
                    color: APP_THEME.textPrimary,
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  Voir le texte importe
                </summary>

                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    border: `1px solid ${APP_THEME.border}`,
                    background: APP_THEME.surfaceSoft || APP_THEME.surface,
                    color: APP_THEME.textMuted,
                    borderRadius: 14,
                    padding: 12,
                    maxHeight: 220,
                    overflow: "auto",
                    marginTop: 10,
                  }}
                >
                  {prescritRawText}
                </pre>
              </details>
            ) : null}
          </div>
        </ShellCard>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          <ShellCard
            title="Travail prescrit"
            subtitle="Fiche saisie ou importee : cadence cible, posture, standards operatoires."
          >
            <MetricList
              items={[
                {
                  label: "Operation",
                  value: expected.operationName || " saisir",
                },
                {
                  label: "Poste",
                  value: expected.station || prescritForm.station || " saisir",
                },
                {
                  label: "Code fiche",
                  value: expected.taskSheetCode || "non renseign",
                },
                {
                  label: "Cycle attendu",
                  value:
                    expected.cycle_time_sec != null
                      ? `${expected.cycle_time_sec} s`
                      : " saisir",
                },
                {
                  label: "Cadence attendue",
                  value:
                    expected.cadence_per_min != null
                      ? `${expected.cadence_per_min}/min`
                      : " saisir",
                },
                {
                  label: "Posture prescrite",
                  value: expected.posture || " saisir",
                },
                {
                  label: "Reach attendu",
                  value: expected.reach || " saisir",
                },
                {
                  label: "Standard qualite",
                  value: expected.qualityStandard || "non renseign",
                },
                {
                  label: "Outils",
                  value: expected.tools || "non renseign",
                },
              ]}
            />
          </ShellCard>

          <ShellCard
            title="Travail reel observe"
            subtitle="Donnees extraites de la video analysee : cycle, cadence, posture et segment dominant."
          >
            <MetricList
              items={[
                {
                  label: "Cycle observe",
                  value:
                    observed.cycle_time_sec != null
                      ? `${observed.cycle_time_sec} s`
                      : "non detecte",
                },
                {
                  label: "Cadence observee",
                  value:
                    observed.cadence_per_min != null
                      ? `${observed.cadence_per_min}/min`
                      : "non detectee",
                },
                {
                  label: "Posture observee",
                  value: observed.posture || "non documentee",
                },
                {
                  label: "Reach observe",
                  value: observed.reach || "non documente",
                },
                {
                  label: "Segment dominant",
                  value: observed.dominant_segment || "non documente",
                },
              ]}
            />
          </ShellCard>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          <ShellCard
            title="Deltas quantifies"
            subtitle="Ecart entre la fiche prescrite saisie/importee et l'analyse reelle de la video."
          >
            <MetricList
              items={[
                {
                  label: "Delta cycle",
                  value:
                    delta.cycle_time_sec != null
                      ? `${delta.cycle_time_sec} s (${delta.cycle_percent ?? "n/a"}%)`
                      : "attend le cycle prescrit",
                },
                {
                  label: "Delta cadence",
                  value:
                    delta.cadence_per_min != null
                      ? `${delta.cadence_per_min}/min (${delta.cadence_percent ?? "n/a"}%)`
                      : "attend la cadence prescrite",
                },
                {
                  label: "Micro-pauses",
                  value: delta.micro_pause_gap || "? mesurer par annotation video",
                },
                {
                  label: "Deviation severity",
                  value: gapAnalysis.deviation_severity || " confirmer",
                },
                {
                  label: "Score de d?viation",
                  value:
                    gapAnalysis.deviation_score != null
                      ? `${gapAnalysis.deviation_score}/100`
                      : "non calcul",
                },
                {
                  label: "Conformite",
                  value:
                    gapAnalysis.conformity_score != null
                      ? `${gapAnalysis.conformity_score}/100`
                      : "non calculee",
                },
                {
                  label: "Statut preuve",
                  value: gapAnalysis.evidence_status || "non documente",
                },
              ]}
            />
          </ShellCard>

          <ShellCard
            title="Causes probables"
            subtitle="Lecture ergonomique, organisationnelle, production et qualite."
          >
            <div style={{ display: "grid", gap: 10 }}>
              {(differences.length
                ? differences
                : [
                    "Renseigne ou importee la fiche prescrite pour activer l'interprEtation compl?te des ecarts.",
                  ]
              )
                .slice(0, 8)
                .map((item, index) => (
                  <div
                    key={index}
                    style={{
                      border: `1px solid ${APP_THEME.border}`,
                      background: APP_THEME.surfaceSoft || APP_THEME.surface,
                      borderRadius: 14,
                      padding: 12,
                      color: APP_THEME.textMuted,
                    }}
                  >
                    {typeof item === "string"
                      ? item
                      : item?.cause ||
                        item?.label ||
                        item?.description ||
                        JSON.stringify(item)}
                  </div>
                ))}
            </div>
          </ShellCard>
        </div>

        <ShellCard
          title="etapes prescrites"
          subtitle="Liste des etapes th?oriques saisies ou importees depuis la fiche."
        >
          {Array.isArray(expected.steps) && expected.steps.length ? (
            <ol style={{ color: APP_THEME.textPrimary, margin: 0, paddingLeft: 22 }}>
              {expected.steps.map((step, index) => (
                <li key={`${step}-${index}`} style={{ marginBottom: 8 }}>
                  {step}
                </li>
              ))}
            </ol>
          ) : (
            <div
              style={{
                color: APP_THEME.textMuted,
                border: `1px dashed ${APP_THEME.border}`,
                borderRadius: 14,
                padding: 14,
              }}
            >
              Aucune etape prescrite saisie. Ajoute les etapes dans la zone
              etapes prescrites : une etape par ligne.
            </div>
          )}
        </ShellCard>

        <ShellCard
          title="Lecture m?thodologique"
          subtitle="S?paration scientifique entre travail prescrit et travail reel."
        >
          <div
            style={{
              display: "grid",
              gap: 10,
              color: APP_THEME.textMuted,
              lineHeight: 1.6,
            }}
          >
            <div>
              <strong style={{ color: APP_THEME.textPrimary }}>Travail prescrit :</strong>{" "}
              provient uniquement de la fiche saisie par toi ou importee depuis un
              document.
            </div>

            <div>
              <strong style={{ color: APP_THEME.textPrimary }}>Travail reel :</strong>{" "}
              provient de l'analyse video backend : cadence, cycle, posture dominante,
              segment corporel sollicit?.
            </div>

            <div>
              <strong style={{ color: APP_THEME.textPrimary }}>ecarts :</strong>{" "}
              calculs automatiquement lorsque le cycle attendu et/ou la cadence
              attendue sont renseigns.
            </div>

            <div>
              <strong style={{ color: APP_THEME.textPrimary }}>Prudence :</strong>{" "}
              les resultats doivent etre valid?s par observation terrain, entretien
              operatrice et fiche op?ratoire officielle.
            </div>
          </div>
        </ShellCard>
      </div>
    </DesktopPageFrame>
  );
}

function renderDemoVideoPage() {
  return (
    <DesktopPageFrame
      title="Demonstration video TMS"
      subtitle="Visualisation locale int?gr?e : gestes, cadence, posture et lecture biom?canique."
    >
      <TmsDemoVideoGallery
        P={APP_THEME}
        items={buildDemoVideoLibrary({
          analysis: analysis || analysisResult || currentAnalysis || null,
          operationGap: operationGap || gapAnalysis || null,
          segmentDiagnostic: segmentDiagnostic || segmentData || null,
        })}
      />
    </DesktopPageFrame>
  );
}

  function renderPageContent() {
    switch (route) {
      case "dashboard":
        return renderDashboardPage();
      case "workspace":
        return (
          <DesktopPageFrame title="Cockpit complet" subtitle="Aucun module existant n'est remplace: le cockpit historique reste disponible tel quel dans la coque desktop.">
            <ShellCard title="Workspace analytique" subtitle="Version web existante preservee dans l'experience desktop.">
              <CockpitWorkspace />
            </ShellCard>
          </DesktopPageFrame>
        );
      case "video":
        return renderVideoPage();
      case "demo-video":
  return renderDemoVideoPage();
      case "comparison":
        return renderComparisonPage();
      case "screening":
        return renderScreeningPage();
      case "fatigue":
        return renderFatiguePage();
      case "media":
        return renderMediaPage();
      case "history":
        return renderHistoryPage();
      case "exports":
        return renderExportsPage();
      case "powerbi":
        return renderPowerBiPage();
      case "actions":
        return renderActionsPage();
      case "beforeafter":
        return renderBeforeAfterPage();
      case "questionnaire":
        return renderQuestionnairePage();

      case "roi":
        return renderROIPage();

      case "standards":
        return renderStandardsPage();

      case "synthesis":
        return renderSynthesisPage();
      case "settings":
        return renderSettingsPage();
      case "profile":
        return renderProfilePage();
      case "security":
        return renderSecurityPage();
      case "support":
        return renderSupportPage();
      default:
        return renderFallbackPage();
    }
  }
  /* COCKPIT_INITIAL_APP_ONLY_GUARD */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.pathname.startsWith("/cockpit")) return;
    if (screen !== "app") setScreen("app");
  }, []);


if (booting) {
    return <SplashScreen version={latestBundle?.versioning?.software_version || "Desktop Preview 0.1.0"} />;
  }

  if (screen === "welcome") {
    return (
      <AuthShell
        title="Bienvenue"
        subtitle="Premi?re ouverture de l'application desktop. Cr?e ton compte local s?curis? pour isoler analyses, exports et historique."
        statusItems={desktopStatusItems}
        footer={
          authState?.hasAccounts ? (
            <button type="button" onClick={() => setScreen("login")} style={ghostButtonStyle()}>
              Un compte existe deja ? Se connecter
            </button>
          ) : null
        }
      >
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ fontSize: 13, color: "var(--desktop-text-secondary)", lineHeight: 1.7 }}>
            L'application conserve le cockpit TMS existant et y ajoute un conteneur desktop natif, une authentification locale forte et une navigation multi-pages premium.
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setScreen("signup")} style={primaryButtonStyle()}>
              Creer un compte
            </button>
            <button type="button" onClick={() => setScreen("login")} style={ghostButtonStyle()}>
              Se connecter
            </button>
          </div>
          {error ? <div style={{ color: "#ff9fa8", fontSize: 12 }}>{error}</div> : null}
        </div>
      </AuthShell>
    );
  }

  if (screen === "login") {
    return (
      <AuthShell
        title="Connexion securisee"
        subtitle="Authentification locale avec session persistante, journal des connexions et verrouillage apres tentatives multiples."
        statusItems={desktopStatusItems}
        footer={
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <button type="button" onClick={() => setScreen("signup")} style={ghostButtonStyle()}>
              Creer un compte
            </button>
            <button type="button" onClick={() => setScreen("forgot")} style={ghostButtonStyle()}>
              Mot de passe oubli?
            </button>
          </div>
        }
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitLogin();
          }}
          style={{ display: "grid", gap: 12 }}
        >
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Email ou username</span>
            <input value={loginForm.identifier} onChange={(event) => setLoginForm((current) => ({ ...current, identifier: event.target.value }))} placeholder="nom@entreprise.fr" style={inputStyle()} />
          </label>
          <PasswordField label="Mot de passe" value={loginForm.password} onChange={(value) => setLoginForm((current) => ({ ...current, password: value }))} placeholder="Mot de passe" show={showPassword} onToggle={() => setShowPassword((current) => !current)} />
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12 }}>
            <input type="checkbox" checked={loginForm.rememberMe} onChange={(event) => setLoginForm((current) => ({ ...current, rememberMe: event.target.checked }))} />
            Se souvenir de moi sur ce poste
          </label>
          <button type="submit" style={primaryButtonStyle()} disabled={busy}>
            {busy ? "Connexion..." : "Se connecter"}
          </button>
          {info ? <div style={{ color: "#83e7ff", fontSize: 12 }}>{info}</div> : null}
          {error ? <div style={{ color: "#ff9fa8", fontSize: 12 }}>{error}</div> : null}
        </form>
      </AuthShell>
    );
  }

  if (screen === "signup") {
    return (
      <AuthShell
        title="Creer un compte local"
        subtitle="Compte desktop prot?g? par hash + salt, avec preferences isol?es, historique priv? et phrase de recuperation optionnelle."
        statusItems={desktopStatusItems}
        footer={
          <button type="button" onClick={() => setScreen("login")} style={ghostButtonStyle()}>
            Retour ? la connexion
          </button>
        }
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitSignup();
          }}
          style={{ display: "grid", gap: 12 }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Pr?nom</span>
              <input value={signupForm.firstName} onChange={(event) => setSignupForm((current) => ({ ...current, firstName: event.target.value }))} style={inputStyle()} />
            </label>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Nom</span>
              <input value={signupForm.lastName} onChange={(event) => setSignupForm((current) => ({ ...current, lastName: event.target.value }))} style={inputStyle()} />
            </label>
          </div>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Username</span>
            <input value={signupForm.username} onChange={(event) => setSignupForm((current) => ({ ...current, username: event.target.value }))} style={inputStyle()} />
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Email</span>
            <input value={signupForm.email} onChange={(event) => setSignupForm((current) => ({ ...current, email: event.target.value }))} style={inputStyle()} />
          </label>
          <PasswordField label="Mot de passe" value={signupForm.password} onChange={(value) => setSignupForm((current) => ({ ...current, password: value }))} placeholder="Mot de passe fort" show={showSignupPassword} onToggle={() => setShowSignupPassword((current) => !current)} />
          <PasswordField label="Confirmation" value={signupForm.passwordConfirmation} onChange={(value) => setSignupForm((current) => ({ ...current, passwordConfirmation: value }))} placeholder="Confirmer le mot de passe" show={showSignupConfirm} onToggle={() => setShowSignupConfirm((current) => !current)} />
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Phrase de recuperation (optionnelle)</span>
            <input value={signupForm.recoveryPhrase} onChange={(event) => setSignupForm((current) => ({ ...current, recoveryPhrase: event.target.value }))} style={inputStyle()} />
          </label>
          <div style={{ ...cardStyle(), padding: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 800 }}>Robustesse du mot de passe: {strength.label}</div>
            <div style={{ marginTop: 8, width: "100%", height: 8, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div style={{ width: `${strength.score}%`, height: "100%", background: toneFromScore(strength.score) }} />
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: "var(--desktop-text-secondary)" }}>
              {strengthFeedback.length ? strengthFeedback.join(" | ") : "Utilise une combinaison longue avec majuscule, minuscule, chiffre et caract?re sp?cial."}
            </div>
          </div>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12 }}>
            <input type="checkbox" checked={signupForm.acceptTerms} onChange={(event) => setSignupForm((current) => ({ ...current, acceptTerms: event.target.checked }))} />
            J'accepte les conditions locales d'usage et l'isolation des donnees par compte.
          </label>
          <button type="submit" style={primaryButtonStyle()} disabled={busy}>
            {busy ? "Cr?ation..." : "Crer le compte"}
          </button>
          {error ? <div style={{ color: "#ff9fa8", fontSize: 12 }}>{error}</div> : null}
        </form>
      </AuthShell>
    );
  }

  if (screen === "forgot") {
    return (
      <AuthShell
        title="Recuperation locale"
        subtitle="Logique locale securisee bas?e sur la phrase de recuperation du compte. Aucun mot de passe n'est stock? en clair."
        statusItems={desktopStatusItems}
        footer={<button type="button" onClick={() => setScreen("login")} style={ghostButtonStyle()}>Retour  la connexion</button>}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitPasswordReset();
          }}
          style={{ display: "grid", gap: 12 }}
        >
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Email ou username</span>
            <input value={resetForm.identifier} onChange={(event) => setResetForm((current) => ({ ...current, identifier: event.target.value }))} style={inputStyle()} />
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Phrase de recuperation</span>
            <input value={resetForm.recoveryPhrase} onChange={(event) => setResetForm((current) => ({ ...current, recoveryPhrase: event.target.value }))} style={inputStyle()} />
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Nouveau mot de passe</span>
            <input type="password" value={resetForm.newPassword} onChange={(event) => setResetForm((current) => ({ ...current, newPassword: event.target.value }))} style={inputStyle()} />
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Confirmation</span>
            <input type="password" value={resetForm.confirmPassword} onChange={(event) => setResetForm((current) => ({ ...current, confirmPassword: event.target.value }))} style={inputStyle()} />
          </label>
          <button type="submit" style={primaryButtonStyle()} disabled={busy}>
            Reinitialiser
          </button>
          {info ? <div style={{ color: "#83e7ff", fontSize: 12 }}>{info}</div> : null}
          {error ? <div style={{ color: "#ff9fa8", fontSize: 12 }}>{error}</div> : null}
        </form>
      </AuthShell>
    );
  }

  if (screen === "locked") {
    return (
      <AuthShell
        title="Session verrouill?e"
        subtitle="La session a ?t? verrouill?e manuellement ou apr?s inactivite. Entre ton mot de passe pour reprendre rapidement."
        statusItems={desktopStatusItems}
        footer={<button type="button" onClick={handleLogout} style={ghostButtonStyle()}>Changer de compte</button>}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitUnlock();
          }}
          style={{ display: "grid", gap: 12 }}
        >
          <div style={{ fontSize: 13, color: "var(--desktop-text-secondary)" }}>
            Utilisateur: <strong style={{ color: "#fafafa" }}>{session?.user?.email || session?.user?.username || "compte local"}</strong>
          </div>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, color: "var(--desktop-text-secondary)" }}>Mot de passe</span>
            <input type="password" value={unlockPassword} onChange={(event) => setUnlockPassword(event.target.value)} style={inputStyle()} />
          </label>
          <button type="submit" style={primaryButtonStyle()} disabled={busy}>
            Dverrouiller
          </button>
          {info ? <div style={{ color: "#83e7ff", fontSize: 12 }}>{info}</div> : null}
          {error ? <div style={{ color: "#ff9fa8", fontSize: 12 }}>{error}</div> : null}
        </form>
      </AuthShell>
    );
  }
  const executiveSource =
  typeof analysisData !== "undefined" ? analysisData :
  typeof selectedAnalysis !== "undefined" ? selectedAnalysis :
  typeof currentAnalysis !== "undefined" ? currentAnalysis :
  typeof result !== "undefined" ? result :
  {};

const executive = normalizeExecutiveAnalysis(executiveSource);

  const executiveCompositeScore = executive.composite || 0;
  const executiveDeepRisk = executive.deepRisk || 0;
  const executiveConfidenceIndex = executive.confidence || 0;
  const executivePredictiveScore = executive.frequency || 0;
  const executiveRiskColor = getRiskColor(P, executive.currentClassification || executive.risk);

  return (
    <DesktopAppShell
      session={session}
      route={route}
      onRouteChange={handleRouteChange}
      onLock={handleLock}
      onLogout={handleLogout}
    >
      {renderPageContent()}
      <div style={{ marginTop: 18, fontSize: 11, color: "var(--desktop-text-secondary)" }}>
        Vue active: {activeNav.label} | Auto-lock: {Math.round(autoLockMs / 60000)} min | Mode: {authState?.appSettings?.mode || "browser-dev"}
      </div>
    </DesktopAppShell>
  );
}






























