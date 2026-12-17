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
