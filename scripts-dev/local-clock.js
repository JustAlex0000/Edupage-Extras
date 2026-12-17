// Windows native messaging host for this unpacked checkout only.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
function extensionId(root) {
  const normalized = root.replace(/^[a-z](?=:)/, letter => letter.toUpperCase());
  return crypto.createHash("sha256").update(normalized, "utf16le").digest("hex")
  .slice(0, 32).replace(/./g, digit => String.fromCharCode(97 + parseInt(digit, 16)));
}
const id = extensionId(root);
const host = "org.edupage_extras.clock_" + id;
const origin = "chrome-extension://" + id + "/";
const file = path.join(root, "manifest.json");

function update(raw, mode) {
  const manifest = JSON.parse(raw);
  if (!["__MSG_extName__", "__MSG_eeClock__"].includes(manifest.name)) throw Error("Unexpected extension name");
  if (!["install", "remove", "clock", "normal"].includes(mode)) throw Error("Invalid mode");
  const installed = manifest.permissions.includes("nativeMessaging");
  if (!installed && mode === "install") {
    return raw.replace(/"permissions":\s*\[/, '"permissions": ["nativeMessaging", ');
  }
  if (mode === "install") return raw;
  if (mode === "remove") {
    const cleaned = raw.replace(/"nativeMessaging",\s*/, "");
    if (JSON.parse(cleaned).permissions.includes("nativeMessaging")) {
      manifest.permissions = manifest.permissions.filter(value => value !== "nativeMessaging");
      manifest.name = "__MSG_extName__";
      return JSON.stringify(manifest, null, 2) + "\n";
    }
    raw = cleaned;
  }
  else if (!installed) throw Error("Local integration is disabled");
  return raw.replace(/"name":\s*"__MSG_(extName|eeClock)__"/,
    mode === "clock" ? '"name": "__MSG_eeClock__"' : '"name": "__MSG_extName__"');
}

function write(mode) {
  const raw = fs.readFileSync(file, "utf8");
  const next = update(raw, mode);
  if (raw === next) return;
  JSON.parse(next);
  const temp = file + "." + process.pid + ".tmp";
  fs.writeFileSync(temp, next, { flag: "wx" });
  try {
    if (fs.readFileSync(file, "utf8") !== raw) throw Error("Manifest changed during update");
    fs.renameSync(temp, file);
  } finally { fs.rmSync(temp, { force: true }); }
}

function configure(mode) {
  if (process.platform !== "win32") throw Error("Windows only");
  const dir = path.join(process.env.LOCALAPPDATA, "EdupageExtras", id);
  const config = path.join(dir, "clock.json");
  const launcher = path.join(dir, "clock.cmd");
  const key = "HKCU\\Software\\Google\\Chrome\\NativeMessagingHosts\\" + host;
  if (mode === "remove") {
    write("remove");
    // DeleteSubKey ignores an absent key but still reports access errors.
    execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
      `$ErrorActionPreference = 'Stop'; [Microsoft.Win32.Registry]::CurrentUser.DeleteSubKey('${key.slice(5)}', $false)`]);
    for (const entry of [config, launcher]) fs.rmSync(entry, { force: true });
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(launcher, '@echo off\r\n"' + process.execPath + '" "' + __filename + '" "%~1"\r\n');
  fs.writeFileSync(config, JSON.stringify({
    name: host, description: "Edupage Extras local clock", type: "stdio",
    path: launcher, allowed_origins: [origin],
  }));
  execFileSync("reg.exe", ["add", key, "/ve", "/t", "REG_SZ", "/d", config, "/f"]);
  write("install");
}

function receive() {
  let buffer = Buffer.alloc(0);
  process.stdin.on("data", chunk => {
    buffer = Buffer.concat([buffer, chunk]);
    if (buffer.length < 4) return;
    const length = buffer.readUInt32LE();
    if (length > 64 || buffer.length > length + 4) return process.exit(1);
    if (buffer.length < length + 4) return;
    process.stdin.pause();
    const { mode } = JSON.parse(buffer.subarray(4).toString());
    if (mode !== "clock" && mode !== "normal") return process.exit(1);
    write(mode);
    const reply = Buffer.from(JSON.stringify({ ok: true }));
    const header = Buffer.alloc(4);
    header.writeUInt32LE(reply.length);
    process.stdout.write(Buffer.concat([header, reply]), () => process.exit(0));
  });
}

if (require.main === module) {
  const arg = process.argv[2];
  if (arg === origin) receive();
  else if (arg === "install" || arg === "remove") configure(arg);
  else throw Error("Use install or remove");
}
module.exports = { update, extensionId };
