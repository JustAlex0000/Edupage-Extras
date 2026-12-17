const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createPackageStaging } = require("../scripts-dev/package-policy");
const { chromium } = require("playwright");

test("clock mode changes the toolbar globally and restores the normal popup", async t => {
  const root = createPackageStaging("ee-toolbar-");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium", headless: true,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`],
  });
  t.after(async () => {
    await context.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker", { timeout: 8000 });
  const url = file => new URL("/menu/" + file, worker.url()).href;
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(url("settings.html"));
  const toggle = page.locator("#ee-stealth");
  assert.equal(await toggle.isChecked(), false);
  await toggle.check({ force: true });
  await page.waitForFunction(async popup => (await chrome.action.getPopup({})) === popup, url("clock.html"));
  const clock = await context.newPage();
  await clock.goto(url("clock.html"));
  await clock.locator("time").waitFor();
  assert.equal(await clock.title(), await page.evaluate(() => chrome.action.getTitle({})));
  await toggle.uncheck({ force: true });
  await page.waitForFunction(async popup => (await chrome.action.getPopup({})) === popup, url("menu.html"));
  assert.equal(await page.evaluate(() => chrome.action.getTitle({})), await page.evaluate(() => chrome.runtime.getManifest().name));
});
