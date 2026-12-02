// scripts/inject-debug-desktopapp.cjs
const fs = require("fs");

const file = "app/DesktopAppClient.jsx";
let code = fs.readFileSync(file, "utf8");

if (!fs.existsSync(`${file}.debug.bak`)) {
  fs.copyFileSync(file, `${file}.debug.bak`);
}

const debugBlock = `
  const __debugComponents = {
    DesktopShell,
    HeroHeader,
    StatCard,
    VideoAnalysisCard,
    PreventionROICard,
    PsychosocialMatrixCard,
    FatigueCard,
    LongitudinalHealthCard,
    FactoryRiskMapCard,
    AIAgentReasoningCard,
  };

  console.table(__debugComponents);

  for (const [name, value] of Object.entries(__debugComponents)) {
    if (value === undefined) {
      throw new Error("UNDEFINED_COMPONENT_IN_DESKTOPAPPCLIENT: " + name);
    }
  }
`;

if (code.includes("UNDEFINED_COMPONENT_IN_DESKTOPAPPCLIENT")) {
  console.log("Debug block already injected.");
  process.exit(0);
}

code = code.replace(/(\n\s*return\s*\()/, `${debugBlock}$1`);

fs.writeFileSync(file, code, "utf8");
console.log("Debug injected into app/DesktopAppClient.jsx");