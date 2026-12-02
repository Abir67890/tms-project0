const fs = require("fs");

const file = "app/ergo-components-primary.jsx";

let text = fs.readFileSync(file, "utf8");

const replacements = [
  ["Ø§Ù„Ù„ØºØ©", "اللغة"],
  ["Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©", "العربية"],
  ["ØªÙˆÙ†Ø³ÙŠ", "تونسي"],
  ["Ù†ÙˆØ¹ Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù†", "نوع الاستبيان"],
  ["Ø§Ù„Ø§Ø³ØªØ¨ÙŠØ§Ù†Ø§Øª", "الاستبيانات"],
  ["Ù„Ø§ / Ø¶Ø¹ÙŠÙ", "لا / ضعيف"],
  ["Ù‚Ù„ÙŠÙ„Ù‹Ø§", "قليلًا"],
  ["ØºØ§Ù„Ø¨Ù‹Ø§", "غالبًا"],
  ["Ø¨Ù‚ÙˆØ©", "بقوة"],
  ["Ø´ÙˆÙŠØ©", "شوية"],

  ["SynthÃ¨se", "Synthèse"],
  ["synthÃ¨se", "synthèse"],
  ["Ã‰chelle", "Échelle"],
  ["Ã©chelle", "échelle"],
  ["Ã©valuation", "évaluation"],
  ["Ã©levÃ©", "élevé"],
  ["Ã©levée", "élevée"],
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
  ["Ã‰", "É"],
  ["Ã€", "À"],
  ["Å“", "œ"],
  ["â€™", "'"],
  ["â€“", "-"],
  ["â€”", "-"],
  ["â€¢", "•"],
  ["Ã¢â‚¬Â¢", "•"],
  ["ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢", "•"],
  ["Â·", "·"],
  ["Â", ""]
];

for (const [bad, good] of replacements) {
  text = text.split(bad).join(good);
}

fs.writeFileSync(file, text, "utf8");

console.log("DONE: fixed encoding in", file);
