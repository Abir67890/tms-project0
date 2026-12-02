// scripts/auto-fix-ergo-runtime.cjs
const fs = require("fs");

const componentFile = "app/ergo-components-primary.jsx";
const desktopFile = "app/DesktopAppClient.jsx";

function backup(file) {
  if (fs.existsSync(file) && !fs.existsSync(`${file}.auto-fix.bak`)) {
    fs.copyFileSync(file, `${file}.auto-fix.bak`);
  }
}

function ensureFile(file) {
  if (!fs.existsSync(file)) {
    throw new Error(`Missing file: ${file}`);
  }
}

ensureFile(componentFile);
ensureFile(desktopFile);

backup(componentFile);
backup(desktopFile);

let componentsCode = fs.readFileSync(componentFile, "utf8");
let desktopCode = fs.readFileSync(desktopFile, "utf8");

componentsCode = componentsCode.replace(
  /\n\s*function\s+updateLogoFromFile\s*\(\s*file\s*\)\s*\{[\s\S]*?\n\s*\}\n(?=\s*return\s*\()/g,
  "\n"
);

const exportBlock = `
export {
  DeepTechBackground,
  HolographicHeader,
  PremiumQuickStats,
  PremiumFloatingAlert,
  QuantumTwinPanel,
  DNASpiralHistory,
  StressMannequins,
  SimulationRoadmap,
  ScientificEvaluationMatrix,
  ScientificMediaDemoLab,
  TextileEvidenceGrid,
  ReliabilityProtocolPanel
};
`;

if (!componentsCode.includes("export {") || !componentsCode.includes("DeepTechBackground")) {
  componentsCode += `\n${exportBlock}\n`;
}

desktopCode = desktopCode.replace(
  /import\s*\{[\s\S]*?\}\s*from\s*["']\.\/ergo-components-primary["'];?/,
  `import {
  DeepTechBackground,
  HolographicHeader,
  PremiumQuickStats,
  PremiumFloatingAlert,
  QuantumTwinPanel,
  DNASpiralHistory,
  StressMannequins,
  SimulationRoadmap,
  ScientificEvaluationMatrix,
  ScientificMediaDemoLab,
  TextileEvidenceGrid,
  ReliabilityProtocolPanel
} from "./ergo-components-primary";`
);

fs.writeFileSync(componentFile, componentsCode, "utf8");
fs.writeFileSync(desktopFile, desktopCode, "utf8");

console.log("DONE: Ergo runtime/import fix applied.");
console.log("Backups:");
console.log(`- ${componentFile}.auto-fix.bak`);
console.log(`- ${desktopFile}.auto-fix.bak`);