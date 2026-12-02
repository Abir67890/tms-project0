// scripts/fix-import-export-mismatches.cjs
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const EXTENSIONS = [".js", ".jsx", ".ts", ".tsx"];
const IGNORE = new Set(["node_modules", ".next", ".git", "dist", "build", ".backup-ergo"]);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;

    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath, files);
    } else if (EXTENSIONS.includes(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

function resolveImport(fromFile, importPath) {
  if (!importPath.startsWith(".")) return null;

  const base = path.resolve(path.dirname(fromFile), importPath);
  const candidates = [
    base,
    ...EXTENSIONS.map((ext) => base + ext),
    ...EXTENSIONS.map((ext) => path.join(base, "index" + ext)),
  ];

  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) || null;
}

function getExports(filePath) {
  const code = fs.readFileSync(filePath, "utf8");

  const named = new Set();
  const hasDefault = /export\s+default\b/.test(code);

  for (const match of code.matchAll(/export\s+(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)) {
    named.add(match[1]);
  }

  for (const match of code.matchAll(/export\s*\{([^}]+)\}/g)) {
    match[1]
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .forEach((item) => {
        const name = item.split(/\s+as\s+/)[1] || item.split(/\s+as\s+/)[0];
        named.add(name.trim());
      });
  }

  return { hasDefault, named };
}

function backup(filePath) {
  const backupPath = `${filePath}.import-fix.bak`;
  if (!fs.existsSync(backupPath)) {
    fs.copyFileSync(filePath, backupPath);
  }
}

function fixFile(filePath) {
  let code = fs.readFileSync(filePath, "utf8");
  let changed = false;

  code = code.replace(
    /import\s+\{\s*([A-Za-z_$][\w$]*)\s*\}\s+from\s+["']([^"']+)["'];?/g,
    (full, importName, importPath) => {
      const target = resolveImport(filePath, importPath);
      if (!target) return full;

      const exports = getExports(target);

      if (!exports.named.has(importName) && exports.hasDefault) {
        changed = true;
        return `import ${importName} from "${importPath}";`;
      }

      return full;
    }
  );

  code = code.replace(
    /import\s+([A-Za-z_$][\w$]*)\s+from\s+["']([^"']+)["'];?/g,
    (full, importName, importPath) => {
      const target = resolveImport(filePath, importPath);
      if (!target) return full;

      const exports = getExports(target);

      if (!exports.hasDefault && exports.named.has(importName)) {
        changed = true;
        return `import { ${importName} } from "${importPath}";`;
      }

      return full;
    }
  );

  if (changed) {
    backup(filePath);
    fs.writeFileSync(filePath, code, "utf8");
    console.log(`FIXED: ${path.relative(ROOT, filePath)}`);
  }
}

for (const file of walk(ROOT)) {
  fixFile(file);
}

console.log("Done. Backups created as *.import-fix.bak");