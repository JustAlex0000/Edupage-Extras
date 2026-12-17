const test = require("node:test");
const assert = require("node:assert/strict");
const { update } = require("../scripts-dev/local-clock");

test("local clock round-trip preserves unrelated manifest edits and removes the local permission", () => {
  const raw = '{"name": "__MSG_extName__", "permissions": ["storage"], "version": "1"}';
  const installed = update(raw, "install");
  assert.equal(update(installed, "install"), installed);
  const clock = update(installed, "clock");
  assert.equal(JSON.parse(clock).name, "__MSG_eeClock__");
  assert.equal(update(clock, "normal"), installed);
  assert.equal(update(clock.replace('"1"', '"2"'), "remove"), raw.replace('"1"', '"2"'));
  assert.throws(() => update(raw, "clock"));
  assert.throws(() => update(installed, "other"));
});

test("Windows extension IDs normalize only the drive letter", () => {
  const { extensionId } = require("../scripts-dev/local-clock");
  assert.equal(extensionId("c:\\Repo"), extensionId("C:\\Repo"));
  assert.notEqual(extensionId("C:\\repo"), extensionId("C:\\Repo"));
});

test("removal works with the native permission last or alone", () => {
  for (const permissions of [["storage", "nativeMessaging"], ["nativeMessaging"]]) {
    const raw = JSON.stringify({ name: "__MSG_eeClock__", permissions });
    assert.deepEqual(JSON.parse(update(raw, "remove")), {
      name: "__MSG_extName__", permissions: permissions.slice(0, -1),
    });
  }
});

test("lost replies leave a retry until Settings confirms the original name", async () => {
  const vm = require("node:vm");
  const source = require("node:fs").readFileSync(require.resolve("../menu/stealth-settings"), "utf8");
  const state = { eeStealthMode: false };
  const modes = [];
  let change, ready, reloads = 0;
  const toggle = { addEventListener(_, callback) { change = callback; } };
  const context = {
    document: { getElementById: () => toggle, querySelector: () => ({ dataset: {} }) },
    EE: { withLanguageReady() {}, getMessage: key => key },
    OffscreenCanvas: class {},
    chrome: {
      action: { setPopup() {}, setIcon() {}, setTitle() {} },
      runtime: {
        getManifest: () => ({ permissions: ["nativeMessaging"] }),
        async sendNativeMessage(_, { mode }) {
          modes.push(mode);
          if (modes.length <= 2) throw Error("pipe closed");
          return { ok: true };
        },
        reload() { reloads++; },
      },
      storage: {
        local: {
          get(_, callback) { ready = callback(state); },
          async set(values) { Object.assign(state, values); },
        },
        onChanged: { addListener() {} },
      },
    },
  };
  vm.runInNewContext(source, context);
  await ready;
  toggle.checked = true;
  await change();
  assert.deepEqual(modes, ["clock", "normal"]);
  assert.deepEqual(state, { eeStealthMode: false, eeClockRecoveryPending: true });
  assert.equal(reloads, 0);
  vm.runInNewContext(source, context);
  await ready;
  assert.deepEqual(modes, ["clock", "normal", "normal"]);
  assert.equal(state.eeClockRecoveryPending, false);
  assert.equal(reloads, 1);
});
