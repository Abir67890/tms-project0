const fs = require("fs");

const file = "app/ergo-components-primary.jsx";

const keepFirstOnly = [
  "Card",
  "SmallButton",
  "analyzeQuestionnaireResultsExpert",
  "exportQuestionnaireJson",
  "MultilingualQuestionnaireModule",
  "updateOperatorField",
];

function findFunctionStart(code, name, from = 0) {
  const re = new RegExp(`\\bfunction\\s+${name}\\s*\\(`, "g");
  re.lastIndex = from;
  const m = re.exec(code);
  return m ? m.index : -1;
}

function findFunctionEnd(code, start) {
  const open = code.indexOf("{", start);
  if (open === -1) return -1;

  let depth = 0;
  let quote = null;
  let template = false;

  for (let i = open; i < code.length; i++) {
    const c = code[i];
    const p = code[i - 1];

    if (quote) {
      if (c === quote && p !== "\\") quote = null;
      continue;
    }

    if (template) {
      if (c === "`" && p !== "\\") template = false;
      continue;
    }

    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }

    if (c === "`") {
      template = true;
      continue;
    }

    if (c === "{") depth++;
    if (c === "}") depth--;

    if (depth === 0) return i + 1;
  }

  return -1;
}

let code = fs.readFileSync(file, "utf8");
fs.copyFileSync(file, `${file}.safe-dedupe.bak`);

for (const name of keepFirstOnly) {
  const first = findFunctionStart(code, name);
  if (first === -1) continue;

  let next = findFunctionStart(code, name, first + 1);

  while (next !== -1) {
    const end = findFunctionEnd(code, next);

    if (end === -1) {
      console.log(`SKIP ${name}: cannot find end`);
      break;
    }

    code = code.slice(0, next) + "\n" + code.slice(end);
    console.log(`Removed duplicate ${name}`);

    next = findFunctionStart(code, name, first + 1);
  }
}

fs.writeFileSync(file, code, "utf8");
console.log("Done");