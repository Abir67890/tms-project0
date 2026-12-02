const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const EXT = [".js", ".jsx", ".ts", ".tsx"];

function walk(dir, files = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (["node_modules", ".next", ".git"].includes(f)) continue;

    if (fs.statSync(p).isDirectory()) walk(p, files);
    else if (EXT.includes(path.extname(f))) files.push(p);
  }
  return files;
}

function fix(content) {
  return content
    .replace(/Ã©/g, "é")
    .replace(/Ã¨/g, "è")
    .replace(/Ãª/g, "ê")
    .replace(/Ã /g, "à")
    .replace(/Ã¢/g, "â")
    .replace(/Ã®/g, "î")
    .replace(/Ã´/g, "ô")
    .replace(/Ã¹/g, "ù")
    .replace(/Ã§/g, "ç")
    .replace(/Ã‰/g, "É")
    .replace(/Ã€/g, "À")
    .replace(/Ã¢€š¬/g, "•")
    .replace(/Ã¢â‚¬â„¢/g, "’")
    .replace(/Ã¢â‚¬Å“/g, "“")
    .replace(/Ã¢â‚¬Â/g, "”");
}

for (const file of walk(ROOT)) {
  let c = fs.readFileSync(file, "utf8");
  const fixed = fix(c);

  if (fixed !== c) {
    fs.writeFileSync(file, fixed, "utf8");
    console.log("FIXED:", file);
  }
}

console.log("DONE");