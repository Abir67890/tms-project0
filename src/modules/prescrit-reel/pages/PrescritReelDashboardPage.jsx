"use client";
import { useTMSVideo } from "../../../store/TMSVideoContext";

import React from "react";
import PrescritReelMainTable from "../components/tables/PrescritReelMainTable";

export default function PrescritReelDashboardPage() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <div style={{ padding: 24, display: "grid", gap: 18 }}>
      <HeaderZone />
      <KPIExecutiveStrip />
      <MainComparisonSection />
      <CriticalTasksSection />
      <CauseMatrixSection />
      <PhaseAnalyticsSection />
      <OperatorComparisonSection />
      <ExecutiveSummaryPanel />
      <BIContractPanel />
    </div>
  );
}

function HeaderZone() {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #dde3ed",
        borderRadius: 18,
        padding: 20,
      }}
    >
      <h1 style={{ margin: 0, color: "#1a2e5e" }}>Prescrit vs Réel Dashboard</h1>
      <p style={{ marginTop: 8, color: "#5b6b88" }}>
        Analyse ergonomique, chronométrage analytique, BI executive et lecture terrain.
      </p>
    </div>
  );
}

function KPIExecutiveStrip() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(180px, 1fr))",
        gap: 14,
      }}
    >
      <SimpleCard title="Performance globale" value="91.4 %" />
      <SimpleCard title="Écart global" value="+18.2 s" />
      <SimpleCard title="Temps prescrit" value="220 s" />
      <SimpleCard title="Temps réel" value="238.2 s" />
    </div>
  );
}

function SimpleCard({ title, value }) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #dde3ed",
        borderRadius: 16,
        padding: 16,
      }}
    >
      <div style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase" }}>
        {title}
      </div>
      <div style={{ marginTop: 6, fontSize: 26, fontWeight: 800, color: "#1a2e5e" }}>
        {value}
      </div>
    </div>
  );
}

function MainComparisonSection() {
  const enrichedRows = [];
  const filters = {};

  function handleSort() {}
  function handleFilter() {}
  function handleExport() {}

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #dde3ed",
        borderRadius: 18,
        padding: 16,
      }}
    >
      <h2 style={{ marginTop: 0, color: "#1a2e5e" }}>Tableau analytique central</h2>
      <PrescritReelMainTable
        rows={enrichedRows}
        filters={filters}
        onSort={handleSort}
        onFilter={handleFilter}
        onExport={handleExport}
        density="comfortable"
        viewMode="scientific"
      />
    </div>
  );
}

function CriticalTasksSection() {
  return <SectionPlaceholder title="Top sous-tâches critiques" />;
}

function CauseMatrixSection() {
  return <SectionPlaceholder title="Matrice sous-tâche × causes" />;
}

function PhaseAnalyticsSection() {
  return <SectionPlaceholder title="Comparaison par phase" />;
}

function OperatorComparisonSection() {
  return <SectionPlaceholder title="Vue comparative entre opératrices" />;
}

function ExecutiveSummaryPanel() {
  return <SectionPlaceholder title="Synthèse executive" />;
}

function BIContractPanel() {
  return <SectionPlaceholder title="Contrat BI / Data Mart" />;
}

function SectionPlaceholder({ title }) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #dde3ed",
        borderRadius: 18,
        padding: 16,
      }}
    >
      <h3 style={{ margin: 0, color: "#1a2e5e" }}>{title}</h3>
      <p style={{ marginTop: 8, color: "#5b6b88" }}>
        Section prête à être enrichie.
      </p>
    </div>
  );
}
