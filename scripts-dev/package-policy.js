const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const ARTIFACTS_DIR = path.join(ROOT, "web-ext-artifacts");
const SHIP_ROOTS = ["manifest.json", "_locales", "images", "menu", "scripts", "LICENSE", "NOTICE"];
const EXCLUDED_ENTRIES = new Set(["scripts/_template-enhancer.js"]);

function createPackageStaging(prefix) {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    for (const entry of SHIP_ROOTS) {
      fs.cpSync(path.join(ROOT, entry), path.join(staging, entry), { recursive: true });
    }
    for (const entry of EXCLUDED_ENTRIES) {
      fs.rmSync(path.join(staging, entry), { force: true });
    }
    const file = path.join(staging, "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    manifest.permissions = manifest.permissions.filter(value => value !== "nativeMessaging");
    manifest.name = "__MSG_extName__";
    fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
    return staging;
  } catch (error) {
    fs.rmSync(staging, { recursive: true, force: true });
    throw error;
  }
}

function createFirefoxPackageStaging(prefix) {
  const staging = createPackageStaging(prefix);
  try {
    const manifestPath = path.join(staging, "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    delete manifest.background.service_worker;
    manifest.background.scripts = ["scripts/background-context.js", "scripts/lib/ee-common.js", "scripts/lib/ee-i18n.js", "scripts/lib/ee-timetable-comparison.js", "scripts/background.js", "scripts/timetable-comparison-background.js", "scripts/etest-archive-background.js"];
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
    return staging;
  } catch (error) {
    fs.rmSync(staging, { recursive: true, force: true });
    throw error;
  }
}

function isShippableEntry(entry) {
  const normalized = String(entry || "").replace(/\\/g, "/").replace(/\/+$/, "");
  if (!normalized || EXCLUDED_ENTRIES.has(normalized)) return false;
  return SHIP_ROOTS.some((root) => normalized === root || normalized.startsWith(`${root}/`));
}

module.exports = {
  ROOT,
  ARTIFACTS_DIR,
  SHIP_ROOTS,
  EXCLUDED_ENTRIES,
  createPackageStaging,
  createFirefoxPackageStaging,
  isShippableEntry,
};
