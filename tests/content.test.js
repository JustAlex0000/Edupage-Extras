const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createClassList() {
  const values = new Set();
  return {
    add(...tokens) {
      tokens.forEach((token) => values.add(token));
    },
    remove(...tokens) {
      tokens.forEach((token) => values.delete(token));
    },
    toggle(token, force) {
      if (force === undefined) {
        if (values.has(token)) {
          values.delete(token);
          return false;
        }
        values.add(token);
        return true;
      }
      if (force) {
        values.add(token);
        return true;
      }
      values.delete(token);
      return false;
    },
    contains(token) {
      return values.has(token);
    },
  };
}

function loadContentInternals(pathname = "/") {
  const scriptPath = path.join(__dirname, "..", "scripts", "content.js");
  const source = fs.readFileSync(scriptPath, "utf8");

  const documentElement = {
    classList: createClassList(),
    style: {
      setProperty() {},
    },
    dataset: {},
    querySelectorAll() {
      return [];
    },
  };
  const localValues = new Map();

  const context = {
    console,
    localStorage: {
      getItem(key) { return localValues.get(key) || null; },
      setItem(key, value) { localValues.set(key, value); },
    },
    location: { pathname },
    document: {
      readyState: "complete",
      documentElement,
      body: {},
      addEventListener() {},
      querySelectorAll() {
        return [];
      },
      createElement() {
        return {
          id: "",
          textContent: "",
          remove() {},
        };
      },
      getElementById() {
        return null;
      },
      head: {
        appendChild() {},
        querySelector() {
          return null;
        },
      },
    },
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    chrome: {
      storage: {
        local: {
          get(_keys, callback) {
            callback({});
          },
          set(_values, callback) {
            if (callback) callback();
          },
        },
        onChanged: {
          addListener() {},
        },
      },
      runtime: {
        onMessage: {
          addListener() {},
        },
        getManifest() {
          return { version: "0.0.0-test" };
        },
      },
      i18n: {
        getMessage() {
          return "";
        },
      },
    },
    setTimeout,
    clearTimeout,
  };

  context.window = context;
  context.window.top = context.window;
  context.globalThis = context;
  context.__EE_TEST__ = true;

  const libSource = fs.readFileSync(path.join(__dirname, "..", "scripts", "lib", "ee-common.js"), "utf8");
  vm.runInNewContext(libSource + "\n" + source, context, { filename: scriptPath });
  return context.__eeTestExports;
}

function runTest(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error.stack || error.message || String(error));
    process.exitCode = 1;
  }
}

runTest("login routes suppress dark theme application", () => {
  const { shouldSuppressThemeForPath, resolveAppliedTheme } = loadContentInternals("/login/");

  assert.equal(shouldSuppressThemeForPath("/login/"), true);
  assert.equal(resolveAppliedTheme({ darkModeEnabled: true, theme: "forest", pathname: "/login/" }), "light");
});

runTest("non-login routes still apply the selected theme", () => {
  const { shouldSuppressThemeForPath, resolveAppliedTheme } = loadContentInternals("/dashboard");

  assert.equal(shouldSuppressThemeForPath("/dashboard"), false);
  assert.equal(resolveAppliedTheme({ darkModeEnabled: true, theme: "forest", pathname: "/dashboard" }), "forest");
});

runTest("stored light theme remains light when themes are enabled", () => {
  const { normalizeTheme, resolveAppliedTheme } = loadContentInternals("/dashboard");

  assert.equal(normalizeTheme("light"), "light");
  assert.equal(resolveAppliedTheme({ darkModeEnabled: true, theme: "light", pathname: "/dashboard" }), "light");
});

runTest("dark-mode normalizer only recolors visible non-heading borders", () => {
  const { hasVisibleBorder, isHeadingElement, isLinkElement } = loadContentInternals("/dashboard");
  const noBorder = {
    borderTopWidth: "0px", borderRightWidth: "0px", borderBottomWidth: "0px", borderLeftWidth: "0px",
    borderTopStyle: "none", borderRightStyle: "none", borderBottomStyle: "none", borderLeftStyle: "none",
    outlineWidth: "0px", outlineStyle: "none",
  };
  const bottomBorder = { ...noBorder, borderBottomWidth: "1px", borderBottomStyle: "solid" };

  assert.equal(hasVisibleBorder(noBorder), false);
  assert.equal(hasVisibleBorder(bottomBorder), true);
  assert.equal(isHeadingElement({ tagName: "H1" }), true);
  assert.equal(isHeadingElement({ tagName: "DIV" }), false);
  assert.equal(isLinkElement({ tagName: "A" }), true);
  assert.equal(isLinkElement({ tagName: "SPAN" }), false);
});

runTest("attendance status cells keep their dedicated semantic theme colors", () => {
  const { isAttendanceStatusElement } = loadContentInternals();
  const statusCell = {
    style: { backgroundColor: "rgb(202, 238, 215)" },
    matches: (selector) => selector === "td, .p2td, span",
    closest: (selector) => (selector === "table.dash_dochadzka, .attendance-box" ? {} : null),
  };
  const regularCell = { ...statusCell, style: { backgroundColor: "rgb(255, 255, 255)" } };
  const unexcusedCell = { ...statusCell, style: { backgroundColor: "rgb(226, 171, 179)" } };

  assert.equal(isAttendanceStatusElement(statusCell), true);
  assert.equal(isAttendanceStatusElement(unexcusedCell), true);
  assert.equal(isAttendanceStatusElement(regularCell), false);

  const css = fs.readFileSync(path.join(__dirname, "..", "scripts", "theme-static.css"), "utf8");
  assert.match(css, /--ee-attendance-excused-bg: #246b46;/);
  assert.match(css, /--ee-attendance-representation-bg: #315c7a;/);
  assert.match(css, /--ee-attendance-unexcused-bg: #7d3743;/);
  assert.match(css, /background-color: rgb\(202, 238, 215\)/);
  assert.match(css, /background-color: rgb\(206, 218, 226\)/);
  assert.match(css, /background-color: rgb\(226, 171, 179\)/);
  assert.match(css, /opacity: 1 !important;/);
  assert.match(css, /table\.dash_dochadzka \[style\*="background-color: rgb\(202, 238, 215\)"\]/);
  assert.match(css, /html\.ee-dark \.dash_dochadzka \.p2td \{\s*margin: 0 !important;\s*border: none !important;/);
});

runTest("update review links follow the current browser", () => {
  const { resolveReviewUrl, getUpdateToastExitDuration, UPDATE_TOAST_DURATION_MS } = loadContentInternals("/dashboard");

  assert.equal(
    resolveReviewUrl("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36"),
    "https://chromewebstore.google.com/detail/edupage-extras/ljakjcljhfkjgndmopmpaakklgnkccca/reviews",
  );
  assert.equal(
    resolveReviewUrl("Mozilla/5.0 (X11; Linux x86_64; rv:142.0) Gecko/20100101 Firefox/142.0"),
    "https://addons.mozilla.org/en-US/firefox/addon/edupage-extras/reviews/",
  );
  assert.equal(UPDATE_TOAST_DURATION_MS, 20_000);
  assert.equal(getUpdateToastExitDuration(false), 220);
  assert.equal(getUpdateToastExitDuration(true), 0);
});

runTest("update toast countdown uses one smooth CSS transition", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "scripts", "content.js"), "utf8");

  assert.match(source, /"transition: transform 20s linear"/);
  assert.doesNotMatch(source, /setInterval\(updateProgress/);
});

runTest("an active eTest player suppresses the theme only when auto-off is enabled", () => {
  const { resolveAppliedTheme } = loadContentInternals("/dashboard");

  assert.equal(resolveAppliedTheme({
    darkModeEnabled: true,
    theme: "forest",
    pathname: "/dashboard",
    etestAutoThemeOffEnabled: true,
    etestPlayerActive: true,
  }), "light");
  assert.equal(resolveAppliedTheme({
    darkModeEnabled: true,
    theme: "forest",
    pathname: "/dashboard",
    etestAutoThemeOffEnabled: true,
    etestPlayerActive: false,
  }), "forest");
  assert.equal(resolveAppliedTheme({
    darkModeEnabled: true,
    theme: "forest",
    pathname: "/dashboard",
    etestAutoThemeOffEnabled: false,
    etestPlayerActive: true,
  }), "forest");
});

runTest("automatic eTest theme suppression defaults on but requires Stay Active Mode", () => {
  const { isEtestAutoThemeOffActive } = loadContentInternals("/dashboard");

  assert.equal(isEtestAutoThemeOffActive({
    eeActivityShieldEnabled: true,
  }), true);
  assert.equal(isEtestAutoThemeOffActive({
    eeActivityShieldEnabled: false,
  }), false);
  assert.equal(isEtestAutoThemeOffActive({
    eeActivityShieldEnabled: true,
    eeEtestAutoThemeOffEnabled: false,
  }), false);
});

runTest("custom theme pre-paint fallback matches the shared default background", () => {
  const context = {};
  context.globalThis = context;
  const libPath = path.join(__dirname, "..", "scripts", "lib", "ee-common.js");
  vm.runInNewContext(fs.readFileSync(libPath, "utf8"), context, { filename: libPath });

  const css = fs.readFileSync(path.join(__dirname, "..", "scripts", "instant-theme.css"), "utf8");
  const customRule = css.match(/html\.ee-theme-custom,[\s\S]*?\{([\s\S]*?)\}/);

  assert.ok(customRule, "expected the custom theme pre-paint rule");
  assert.match(
    customRule[1],
    new RegExp(`var\\(--ee-custom-bg-base, ${context.EE.DEFAULT_CUSTOM_THEME.bgBase}\\)`),
  );
});

runTest("built-in dark themes keep secondary text readable", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "scripts", "theme-static.css"), "utf8");
  const rules = [
    ["ee-dark", "#0c1220", "#b6c0d1"],
    ["ee-theme-ocean", "#071a1f", "#a8d0d1"],
    ["ee-theme-forest", "#11170f", "#b3c6aa"],
    ["ee-theme-emerald", "#071a12", "#a5d6bd"],
    ["ee-theme-purple", "#180b35", "#d2c2ee"],
  ];
  const luminanceForHex = (hex) => {
    const channels = hex.slice(1).match(/../g).map((part) => Number.parseInt(part, 16) / 255);
    const linear = channels.map((channel) => channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4);
    return (0.2126 * linear[0]) + (0.7152 * linear[1]) + (0.0722 * linear[2]);
  };

  for (const [theme, background, mutedText] of rules) {
    assert.match(css, new RegExp(`html\\.${theme}[\\s\\S]*?--ee-text-muted: ${mutedText}`));
    const contrast = (Math.max(luminanceForHex(background), luminanceForHex(mutedText)) + 0.05)
      / (Math.min(luminanceForHex(background), luminanceForHex(mutedText)) + 0.05);
    assert.ok(contrast >= 7, `${theme} muted text contrast should be at least 7:1, got ${contrast}`);
  }
});

runTest("known late-rendered widgets have static first-paint theme coverage", () => {
  const themeCss = fs.readFileSync(path.join(__dirname, "..", "scripts", "theme-static.css"), "utf8");
  const instantCss = fs.readFileSync(path.join(__dirname, "..", "scripts", "instant-theme.css"), "utf8");

  for (const selector of [
    ".hwsideElem", ".ui-datepicker-calendar", ".separator", ".zsvHeaderTitle",
    ".fixedCell", ".znZnamka", ".akceptujBtn", ".dropDownBtn", ".dropDownPanel",
    ".ecourse-standards-subject-item", ".ecourse-standards-hero", ".dash_dochadzka",
    ".dash_dochadzka.asc-dt.ziak", "thead tr.fixed", "th.head",
    ".etest-meditor-searchdiv", ".etest-studentVysledkyElem", ".hwAkcie", ".hwPoznamka",
    ".etest-meditor-test-item", ".etest-meditor-test-list-month",
  ]) {
    assert.match(themeCss, new RegExp(selector.replace(/\./g, "\\.")));
    assert.match(instantCss, new RegExp(selector.replace(/\./g, "\\.")));
  }
  const paddedAttendanceWrapper = 'div[style*="padding: 10px"]:has(.dash_dochadzka.asc-dt.ziak)';
  assert.ok(themeCss.includes(paddedAttendanceWrapper));
  assert.ok(instantCss.includes(paddedAttendanceWrapper));
  assert.match(themeCss, /html\.ee-dark \.usercalendarTitle \{\s*border: none !important;/);
  assert.match(themeCss, /html\.ee-hide-page-heroes \.hwHeroDiv\.messages/);
  assert.match(themeCss, /\.hwHeroDiv\.ucivo/);
  assert.match(themeCss, /\.hwHeroDiv\.results/);
  assert.match(themeCss, /html\.ee-dark \.ribbon-button\.sel/);
  assert.match(themeCss, /html\.ee-dark \.asc-ribbon \{/);
  assert.match(themeCss, /html\.ee-dark \.asc-ribbon-button\.selected,/);
  assert.match(themeCss, /html\.ee-dark \.ui-datepicker-orbit \.ui-datepicker thead,/);
  assert.match(instantCss, /html\.ee-dark \.ui-datepicker-orbit \.ui-datepicker thead,/);
  assert.match(themeCss, /html\.ee-dark \.ui-datepicker-orbit \.ui-datepicker tbody tr,/);
  assert.match(instantCss, /html\.ee-dark \.ui-datepicker-orbit \.ui-datepicker tbody tr,/);
  assert.match(themeCss, /html\.ee-hide-likes \.akcieList > li\.akciaItem:has\(> a\.akciaBtn\[data-akcia="thanks"\]\),/);
  assert.match(themeCss, /html\.ee-hide-likes \.akciaBtn:has\(i\.fa-thumbs-o-up\.fa-fw\),/);
  assert.match(themeCss, /html\.ee-hide-likes a\.thanksBtn,/);
  assert.match(themeCss, /html\.ee-hide-edupage-help #edubarHelpMenuBtn \{/);
  assert.match(themeCss, /html\.ee-hide-home-educational-games li\.testmegames,/);
  assert.match(themeCss, /html\.ee-hide-home-registration-surveys li\.signin \{/);
  assert.match(themeCss, /html\.ee-hide-home-educational-games li\.userButtonLast,/);
  assert.match(themeCss, /div:has\(> \.dash_dochadzka\.asc-dt\.ziak\) > div\[style\*="font-weight: bold"\]/);
  assert.match(themeCss, /html\.ee-dark \.etest-answer-num \{\s*color: var\(--ee-text\) !important;/);
  assert.match(themeCss, /html\.ee-hide-personal-info \.edubarProfilebox \.profilemenu \.userLogin/);
  assert.doesNotMatch(themeCss, /content: "---, ";/);
  assert.doesNotMatch(themeCss, /border-width: 1px !important;/);
  assert.match(themeCss, /--ee-current-period: color-mix\(in srgb, var\(--ee-link\) 28%, var\(--ee-card-bg\)\)/);
  assert.match(themeCss, /--ee-current-period: color-mix\(in srgb, var\(--ee-custom-accent, #4fc3f7\) 28%, var\(--ee-custom-bg-raised, #171d28\)\)/);
});

runTest("first-paint palette matches the final theme surfaces", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "scripts", "instant-theme.css"), "utf8");
  const expected = {
    ocean: ["#071a1f", "#0d242b", "#d8f3f0"],
    forest: ["#11170f", "#182015", "#e5f2df"],
    emerald: ["#071a12", "#0d241a", "#eafff3"],
    pink: ["#fff5fa", "#ffffff", "#25111b"],
    purple: ["#180b35", "#25134b", "#f4edff"],
  };

  for (const [theme, [page, card, text]] of Object.entries(expected)) {
    const tokenRule = css.match(new RegExp(`html\\.ee-theme-${theme} \\{([\\s\\S]*?)\\n\\}`))?.[1] || "";
    assert.match(tokenRule, new RegExp(`--ee-card-bg: ${card}`));
    assert.match(tokenRule, new RegExp(`--ee-text: ${text}`));
    assert.match(css, new RegExp(`html\\.ee-theme-${theme},[\\s\\S]*?background: ${page} !important`));
  }
});

runTest("cached theme bootstrap runs before the larger content script", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8"));
  const scripts = manifest.content_scripts[0].js;
  const styles = manifest.content_scripts[0].css;
  const bootstrapIndex = scripts.indexOf("scripts/theme-bootstrap.js");
  const contentIndex = scripts.indexOf("scripts/content.js");
  const source = fs.readFileSync(path.join(__dirname, "..", "scripts", "theme-bootstrap.js"), "utf8");

  assert.ok(bootstrapIndex >= 0 && bootstrapIndex < contentIndex);
  assert.deepEqual(styles, ["scripts/instant-theme.css", "scripts/theme-static.css", "scripts/timetable-comparison.css", "scripts/education-shortcuts.css"]);
  assert.match(source, /root\.classList\.add\("ee-dark", `ee-theme-\$\{theme\}`\)/);
  assert.match(source, /eeThemeCacheV1/);
  assert.match(source, /--ee-custom-table-header-bg/);
});

runTest("dark theme preserves native eTest copy-button styling", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "scripts", "theme-static.css"), "utf8");
  assert.match(
    css,
    /html\.ee-dark button:not\(\.ee-etest-copyall-btn\):not\(\.ee-etest-question-copy-btn\)/,
  );
});

runTest("page theme cache excludes the extension-local anonymizer alias", () => {
  const { writeThemeCache, readThemeCache } = loadContentInternals();
  writeThemeCache({ personalInfoHidden: true, anonymizerAlias: "Synthetic alias", darkModeEnabled: true });
  const cached = readThemeCache();
  assert.equal(cached.personalInfoHidden, true);
  assert.equal(cached.darkModeEnabled, true);
  assert.equal("anonymizerAlias" in cached, false);
});
