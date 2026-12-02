const fs = require("fs");

const files = [
  "app/ergo-components-primary.jsx",
  "app/DesktopAppClient.jsx",
  "app/CockpitClient.jsx",
];

const replacements = [
  ["FranÃ§ais", "Français"],
  ["franÃ§ais", "français"],
  ["Ã‰", "É"],
  ["Ã€", "À"],
  ["Ã©", "é"],
  ["Ã¨", "è"],
  ["Ãª", "ê"],
  ["Ã«", "ë"],
  ["Ã ", "à"],
  ["Ã¢", "â"],
  ["Ã§", "ç"],
  ["Ã¹", "ù"],
  ["Ã»", "û"],
  ["Ã®", "î"],
  ["Ã´", "ô"],
  ["Å“", "œ"],
  ["â€™", "'"],
  ["â€“", "-"],
  ["â€”", "-"],
  ["â€¢", "•"],
  ["Ã¢â‚¬Â¢", "•"],
  ["ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢", "•"],
  ["Â·", "·"],
  ["Â", ""],

  ["Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©", "العربية"],
  ["ØªÙˆÙ†Ø³ÙŠ", "تونسي"],
  ["Ù„Ø§ / Ø¶Ø¹ÙŠÙ", "لا / ضعيف"],
  ["Ù‚Ù„ÙŠÙ„Ù‹Ø§", "قليلًا"],
  ["ØºØ§Ù„Ø¨Ù‹Ø§", "غالبًا"],
  ["Ø¨Ù‚ÙˆØ©", "بقوة"],
  ["Ø´ÙˆÙŠØ©", "شوية"],
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;

  let text = fs.readFileSync(file, "utf8");

  for (const [bad, good] of replacements) {
    text = text.split(bad).join(good);
  }

  fs.writeFileSync(file, text, "utf8");
  console.log("Fixed encoding:", file);
}

console.log("DONE");
