const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium, firefox } = require("playwright");
const catalog = require("../_locales/en/messages.json");

for (const [name, engine] of Object.entries({ chromium, firefox })) {
  test(`${name}: assignment info follows the open homework card and its preference`, async (t) => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.route("https://assignment.edupage.org/elearning/", route => route.fulfill({
      contentType: "text/html", body: '<div id="widget"><div class="hwDetails"><div class="hwCnt"><div class="etest-results-testAssignations"></div></div></div></div>',
    }));
    await page.goto("https://assignment.edupage.org/elearning/");
    await page.setViewportSize({ width: 320, height: 600 });
    await page.addStyleTag({ path: path.join(__dirname, "..", "scripts", "theme-static.css") });
    await page.evaluate(catalog => {
      window.EE = {
        getMessage: (key, args = []) => catalog[key].message.replace("$BEFORE$", args[0]).replace("$AFTER$", args[1]),
        getUILanguage: () => "en",
      };
      window.rows = new WeakMap();
      rows.set(document.querySelector("#widget"), {
        nezobrazovat_odpovede: 1,
        moredata: { etestCards: 8, wnd_enforcement: "1", zobrazovat_spravne_l2: "n",
          zobrazovat_spravne_l3: "y", zobrazovat_vysledok_l2: "y", zobrazovat_vysledok_l3: "y" },
        heslo: "synthetic-secret",
      });
      window.jQuery = element => ({ data: key => key === "edupage-homeworkakcia" && rows.has(element)
        ? { options: { superObj: { superRow: rows.get(element) } } } : undefined });
      window.chrome = { runtime: {}, storage: {
        local: { get: (_, callback) => callback({}) },
        onChanged: { addListener: callback => {
          window.toggleInfo = value => callback({ eeEtestAssignmentInfoEnabled: { newValue: value } }, "local");
        } },
      } };
    }, catalog);
    for (const file of ["etest-assignment-info-main.js", "etest-assignment-info.js"]) {
      await page.addScriptTag({ path: path.join(__dirname, "..", "scripts", file) });
    }
    const panel = page.locator(".ee-etest-assignment-info");
    assert.equal(await panel.count(), 0);
    await page.evaluate(() => toggleInfo(true));
    await panel.waitFor();
    assert.deepEqual(await panel.locator("dd").allTextContents(), [
      "8", "Yes", "No", "Before grading: No · After grading: Yes", "Yes",
    ]);
    assert.doesNotMatch(await panel.textContent(), /synthetic-secret/);
    assert.equal(await panel.locator(".ee-etest-assignment-status").count(), 3);
    assert.equal(await panel.evaluate(element => element.scrollWidth <= element.clientWidth), true);
    await page.evaluate(() => {
      const widget = document.querySelector("#widget");
      rows.set(widget, { hwRow: { etestCards: 3 } });
      const mount = document.querySelector(".etest-results-testAssignations");
      mount.replaceWith(mount.cloneNode());
    });
    await panel.getByText("3", { exact: true }).waitFor();
    assert.equal(await panel.count(), 1);
    assert.deepEqual(await panel.locator("dd").allTextContents(), ["3", "No", "Unknown", "Unknown", "Unknown"]);
    await page.evaluate(() => {
      const widget = document.querySelector("#widget");
      rows.get(widget).moredata = { wnd_enforcement: 1 };
      widget.click();
    });
    assert.equal(await panel.locator("dd").nth(1).textContent(), "No");
    await page.evaluate(() => toggleInfo(false));
    await panel.waitFor({ state: "detached" });
  });
}
