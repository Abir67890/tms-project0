const fs = require("fs");

const path = "app/ergo-components-primary.jsx";
let text = fs.readFileSync(path, "utf8");

fs.writeFileSync(path + ".before-mojibake-fix.jsx", text, "utf8");

function mojibakeScore(s) {
  return ((s.match(/[ÃÂØÙÐÑ]/g) || []).length);
}

function fixOnce(s) {
  try {
    return Buffer.from(s, "latin1").toString("utf8");
  } catch {
    return s;
  }
}

function fixIfBetter(s) {
  let best = s;
  let bestScore = mojibakeScore(s);

  for (let i = 0; i < 3; i++) {
    const candidate = fixOnce(best);
    const score = mojibakeScore(candidate);

    if (!candidate.includes("�") && score < bestScore) {
      best = candidate;
      bestScore = score;
    } else {
      break;
    }
  }

  return best;
}

// Fix quoted strings and template strings only.
text = text.replace(/(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/g, (match, quote, body) => {
  if (!/[ÃÂØÙÐÑ]/.test(body)) return match;
  return quote + fixIfBetter(body) + quote;
});

// Fix mojibake in comments too.
text = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => {
  if (!/[ÃÂØÙÐÑ]/.test(comment)) return comment;
  return fixIfBetter(comment);
});

text = text.replace(/\/\/.*/g, (comment) => {
  if (!/[ÃÂØÙÐÑ]/.test(comment)) return comment;
  return fixIfBetter(comment);
});

// Remove the duplicate alias causing compile errors.
text = text.replace(
  /\n\s*const\s+MultilingualQuestionnaireModule\s*=\s*QuestionnaireGodMode\s*;\s*/g,
  "\n"
);

fs.writeFileSync(path, text, "utf8");

console.log("Done: mojibake strings repaired, duplicate alias removed.");
