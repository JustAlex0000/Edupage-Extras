const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

function loadBackgroundInternals(settings = {}, overrides = {}, options = {}) {
  const scriptPath = path.join(__dirname, "..", "scripts", "background.js");
  let source = fs.readFileSync(scriptPath, "utf8");
  if (options.analyticsConfig) {
    source = source.replace(/const UMAMI_ORIGIN = "[^"]*";/, `const UMAMI_ORIGIN = ${JSON.stringify(options.analyticsConfig.origin)};`)
      .replace(/const UMAMI_WEBSITE_ID = "[^"]*";/, `const UMAMI_WEBSITE_ID = ${JSON.stringify(options.analyticsConfig.websiteId)};`);
  }
  const noop = () => {};
  const context = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    TextEncoder,
    Intl,
    Date,
    Math,
    Promise,
    AbortController,
    fetch: async () => {
      throw new Error("fetch should not be called in unit tests");
    },
    btoa(value) {
      return Buffer.from(String(value), "binary").toString("base64");
    },
    crypto: {
      subtle: {
        digest: async () => new ArrayBuffer(32),
      },
      getRandomValues(array) {
        return array.fill(1);
      },
    },
    chrome: {
      storage: {
        local: {
          get(_keys, callback) {
            callback(settings);
          },
          set(_values, callback) {
            if (callback) callback();
          },
          remove(_keys, callback) {
            if (callback) callback();
          },
        },
        onChanged: { addListener(listener) { options.storageListeners?.push(listener); } },
      },
      alarms: {
        clear(_name, callback) {
          if (callback) callback(false);
        },
        create: noop,
        onAlarm: { addListener: noop },
      },
      runtime: {
        id: "test-extension-id",
        getURL(relativePath) {
          return `chrome-extension://test-extension-id/${relativePath}`;
        },
        getManifest() {
          return { version: "0.0.0" };
        },
        openOptionsPage(callback) {
          options.onOpenOptions?.();
          callback?.();
        },
        onInstalled: { addListener: noop },
        onStartup: { addListener: noop },
        onMessage: { addListener(listener) { options.listeners?.push(listener); } },
      },
      commands: { onCommand: { addListener: noop } },
      notifications: {
        create(_id, _options, callback) {
          if (callback) callback();
        },
        clear: noop,
        onClicked: { addListener: noop },
        onButtonClicked: { addListener: noop },
      },
      tabs: {
        create: noop,
        onUpdated: { addListener: noop, removeListener: noop },
        get: noop,
        sendMessage: noop,
        remove: noop,
      },
      identity: {
        getRedirectURL() {
          return "https://example.test/redirect";
        },
        launchWebAuthFlow: noop,
      },
    },
    ...overrides,
  };

  Object.assign(context.chrome, overrides);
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

test("custom activity sites accept only exact canonical hosts outside static matches", () => {
  const { normalizeActivitySite } = loadBackgroundInternals();
  assert.equal(normalizeActivitySite("https://example.com/*"), "https://example.com/*");
  assert.equal(normalizeActivitySite("http://localhost/*"), "http://localhost/*");
  for (const value of ["https://*.example.com/*", "https://example.com:8443/*", "https://EXAMPLE.com/*", "https://user@example.com/*", "https://school.edupage.org/*", "https://test.nop.wtf/*", "file:///tmp/*"]) {
    assert.equal(normalizeActivitySite(value), null, value);
  }
});

test("custom activity registration tracks granted sites, updates, and removal", async () => {
  const settings = { eeActivityShieldSites: ["https://example.com/*", "https://denied.test/*", "https://*.evil.test/*", "https://example.com/*"] };
  let registered = [];
  const scripting = {
    async getRegisteredContentScripts() { return registered; },
    async registerContentScripts(scripts) { registered.push(...scripts); },
    async updateContentScripts(scripts) { for (const script of scripts) registered[registered.findIndex((item) => item.id === script.id)] = script; },
    async unregisterContentScripts() { registered = []; },
  };
  const permissions = { async contains({ origins }) { return origins[0] !== "https://denied.test/*"; } };
  const { syncActivitySites } = loadBackgroundInternals(settings, { scripting, permissions });
  await syncActivitySites();
  assert.equal(registered.length, 2);
  assert.deepEqual(Array.from(registered[0].matches), ["https://example.com/*"]);
  assert.equal(registered[0].world, "MAIN");
  assert.equal(registered[1].world, "ISOLATED");
  assert.equal(registered[0].runAt, "document_start");
  settings.eeActivityShieldSites = ["http://example.org/*"];
  await syncActivitySites();
  assert.deepEqual(Array.from(registered[1].matches), ["http://example.org/*"]);
  settings.eeActivityShieldSites = [];
  await syncActivitySites();
  assert.equal(registered.length, 0);
});

runTest("timetable date helpers reject calendar overflow dates", () => {
  const { parseDateOnly, toRfc3339 } = loadBackgroundInternals();

  assert.equal(parseDateOnly("2026-02-31"), null);
  assert.equal(parseDateOnly("2026-00-10"), null);
  assert.equal(toRfc3339("2026-02-31", "08:00"), null);
  assert.match(toRfc3339("2026-02-28", "08:00"), /^2026-02-28T08:00:00[+-]\d{2}:\d{2}$/);
});

runTest("timetable cache pruning removes expired and malformed origins", () => {
  const { pruneTimetableSyncCache } = loadBackgroundInternals();
  const now = 1_000_000;
  const cache = {
    "https://fresh.example": { fetchedAt: now - 1_000, liveWeek: {} },
    "https://expired.example": { fetchedAt: now - (11 * 60 * 1_000), liveWeek: {} },
    "https://malformed.example": { liveWeek: {} },
  };

  const pruned = pruneTimetableSyncCache(cache, now);

  assert.deepEqual(Object.keys(pruned), ["https://fresh.example"]);
});

runTest("theme shortcut messages carry the complete current theme state", () => {
  const { buildThemeUpdateMessage } = loadBackgroundInternals();
  const message = buildThemeUpdateMessage({
    themeMode: "forest",
    customThemeColors: { bgBase: "#123456" },
    cleanUiEnabled: true,
    hideHelpTextEnabled: true,
    eeHidePageHeroesEnabled: true,
    eeHideGradesLegendEnabled: true,
    eeHidePersonalInfoEnabled: true,
    eeAnonymizerAlias: "Demo account",
    eeHideLikesEnabled: true,
    eeHideEdupageHelpEnabled: true,
    eeHideEducationalGamesEnabled: true,
    eeHideTestYourselfEnabled: true,
    eeHideInteractiveBlackboardsEnabled: true,
    eeHidePhotosEnabled: true,
    eeHideRegistrationSurveysEnabled: true,
    eeRozvrhRoomChangeColor: "#111111",
    eeRozvrhSubstitutionColor: "#222222",
    eeRozvrhMovedColor: "#333333",
  }, true);

  assert.deepEqual(JSON.parse(JSON.stringify(message)), {
    type: "ee-set-theme",
    darkModeEnabled: true,
    theme: "forest",
    customTheme: { bgBase: "#123456" },
    cleanUiEnabled: true,
    hideHelpTextEnabled: true,
    hidePageHeroesEnabled: true,
    hideGradesLegendEnabled: true,
    hidePersonalInfoEnabled: true,
    anonymizerAlias: "Demo account",
    hideLikesEnabled: true,
    hideEdupageHelpEnabled: true,
    hideEducationalGamesEnabled: true,
    hideTestYourselfEnabled: true,
    hideInteractiveBlackboardsEnabled: true,
    hidePhotosEnabled: true,
    hideRegistrationSurveysEnabled: true,
    rozvrhRoomChangeColor: "#111111",
    rozvrhSubstitutionColor: "#222222",
    rozvrhMovedColor: "#333333",
  });
});

runTest("report issue URLs use the renamed repository and preserve fields", () => {
  const { buildReportIssueUrl } = loadBackgroundInternals();
  const url = new URL(buildReportIssueUrl("[Bug] Slovak text", "line one\nline two"));

  assert.equal(url.origin, "https://github.com");
  assert.equal(url.pathname, "/JustAlex0000/Edupage-Extras/issues/new");
  assert.equal(url.searchParams.get("title"), "[Bug] Slovak text");
  assert.equal(url.searchParams.get("body"), "line one\nline two");
});

runTest("AI provider configuration only accepts fixed cloud origins or loopback servers", () => {
  const {
    normalizeLocalAiEndpoint,
    resolveAiProviderConfig,
    buildGeminiGenerationConfig,
    buildGeminiHeaders,
    buildGeminiModelUrl,
    buildOpenAiChatBody,
    buildOpenAiHeaders,
    isOpenAiModelAvailable,
  } = loadBackgroundInternals();

  assert.equal(normalizeLocalAiEndpoint("http://localhost:11434", "ollama"), "http://localhost:11434");
  assert.throws(() => normalizeLocalAiEndpoint("https://example.com", "ollama"), /localhost/);
  assert.throws(() => normalizeLocalAiEndpoint("http://127.0.0.1:11434/api/chat", "ollama"), /without a path/);
  assert.throws(() => resolveAiProviderConfig({ eeAiProvider: "openrouter", eeAiModel: "openai/model" }), /API key/);
  assert.throws(() => resolveAiProviderConfig({ eeAiProvider: "nvidia", eeAiModel: "nvidia/model" }), /API key/);
  assert.throws(() => resolveAiProviderConfig({ eeAiProvider: "gemini", eeAiModel: "gemini-3-flash" }), /API key/);
  assert.throws(() => resolveAiProviderConfig({ eeAiProvider: "openai", eeAiModel: "gpt-5.6-terra" }), /API key/);
  assert.deepEqual(
    JSON.parse(JSON.stringify(resolveAiProviderConfig({
      eeAiProvider: "openrouter",
      eeAiModel: "openai/model:free",
      eeAiAccessToken: "secret",
    }))),
    {
      provider: "openrouter",
      model: "openai/model:free",
      accessToken: "secret",
      endpoint: "https://openrouter.ai",
    },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(resolveAiProviderConfig({
      eeAiProvider: "nvidia",
      eeAiModel: "nvidia/llama-3.3-nemotron-super-49b-v1",
      eeAiAccessToken: "secret",
    }))),
    {
      provider: "nvidia",
      model: "nvidia/llama-3.3-nemotron-super-49b-v1",
      accessToken: "secret",
      endpoint: "https://integrate.api.nvidia.com",
    },
  );
  const gemini = resolveAiProviderConfig({
    eeAiProvider: "gemini",
    eeAiModel: "models/gemini-3-flash-preview",
    eeAiAccessToken: "secret",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(gemini)), {
    provider: "gemini",
    model: "models/gemini-3-flash-preview",
    accessToken: "secret",
    endpoint: "https://generativelanguage.googleapis.com",
  });

  const openai = resolveAiProviderConfig({
    eeAiProvider: "openai",
    eeAiModelOpenai: "gpt-5.6-terra",
    eeAiApiKeyOpenai: "sk-secret",
    eeAiReasoningEffortOpenai: "medium",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(openai)), {
    provider: "openai",
    model: "gpt-5.6-terra",
    accessToken: "sk-secret",
    endpoint: "https://api.openai.com",
    reasoningEffort: "medium",
  });

  assert.deepEqual(JSON.parse(JSON.stringify(buildOpenAiHeaders("sk-secret"))), {
    "Content-Type": "application/json",
    Authorization: "Bearer sk-secret",
  });

  const standardOpenAiBody = buildOpenAiChatBody({ model: "gpt-4o-mini" }, "Answer this");
  assert.equal(standardOpenAiBody.model, "gpt-4o-mini");
  assert.equal(standardOpenAiBody.temperature, 0.1);
  assert.equal(standardOpenAiBody.max_completion_tokens, 1_000);
  assert.deepEqual(JSON.parse(JSON.stringify(standardOpenAiBody.response_format)), { type: "json_object" });

  const reasoningOpenAiBody = buildOpenAiChatBody({ model: "gpt-5.6-terra", reasoningEffort: "high" }, "Answer this");
  assert.equal(reasoningOpenAiBody.model, "gpt-5.6-terra");
  assert.equal(reasoningOpenAiBody.reasoning_effort, "high");
  assert.equal(reasoningOpenAiBody.temperature, undefined);
  assert.equal(reasoningOpenAiBody.max_completion_tokens, 1_000);
  assert.equal(
    buildOpenAiChatBody({ model: "gpt-5.6-terra", reasoningEffort: "off" }, "Answer this").reasoning_effort,
    "none",
  );
  assert.equal(
    buildOpenAiChatBody({ model: "gpt-5", reasoningEffort: "off" }, "Answer this").reasoning_effort,
    "low",
  );
  assert.equal(
    buildOpenAiChatBody({ model: "o3-mini", reasoningEffort: "off" }, "Answer this").reasoning_effort,
    "low",
  );
  assert.equal(isOpenAiModelAvailable("gpt-5.6-terra", ["gpt-5.6-terra"]), true);
  assert.equal(isOpenAiModelAvailable("gpt-5.6-terra", ["gpt-5.6-terra-2026-09-01"]), true);
  assert.equal(isOpenAiModelAvailable("gpt-5.6-terraa", ["gpt-5.6-terra"]), false);
  assert.equal(isOpenAiModelAvailable("gpt-5.6-terra-2099-01-01", ["gpt-5.6-terra"]), false);

  const geminiUrl = new URL(buildGeminiModelUrl(gemini, "generateContent"));
  assert.equal(geminiUrl.pathname, "/v1beta/models/gemini-3-flash-preview:generateContent");
  assert.equal(geminiUrl.search, "", "Gemini keys must use the request header, not the URL");
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiHeaders("secret"))), {
    "Content-Type": "application/json",
    "x-goog-api-key": "secret",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-3-flash-preview"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-3-flash-preview", "off"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    thinkingConfig: { thinkingLevel: "MINIMAL" },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-3-flash-preview", "high"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    thinkingConfig: { thinkingLevel: "HIGH" },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-2.5-flash"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    temperature: 0.1,
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-2.5-flash", "off"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    temperature: 0.1,
    thinkingConfig: { thinkingBudget: 0 },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-2.5-flash", "high"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    temperature: 0.1,
    thinkingConfig: { thinkingBudget: 2048 },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-2.5-pro"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    temperature: 0.1,
  });
  assert.deepEqual(JSON.parse(JSON.stringify(buildGeminiGenerationConfig("gemini-2.5-pro", "off"))), {
    maxOutputTokens: 1_000,
    responseMimeType: "application/json",
    temperature: 0.1,
    thinkingConfig: { thinkingBudget: 128 },
  });
});

runTest("AI question and model responses are bounded before reaching the page", () => {
  const { sanitizeAiQuestion, buildAiQuestionPrompt, validateAiSuggestion } = loadBackgroundInternals();
  const question = sanitizeAiQuestion({
    plainBody: "Pick one",
    type: "choice",
    interactionData: { options: ["A", "B"], ignored: "private" },
    htmlBody: "<script>ignored</script>",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(question)), {
    plainBody: "Pick one",
    type: "choice",
    interactionData: { options: ["A", "B"] },
    currentAnswers: [],
  });
  assert.match(buildAiQuestionPrompt(question), /untrusted content/);
  assert.match(buildAiQuestionPrompt(question), /same language as the question/);
  assert.deepEqual(
    JSON.parse(JSON.stringify(validateAiSuggestion({
      answer: "B",
      choiceIndexes: [1, 99],
      ordering: [1, 0],
      fillIns: ["must be ignored"],
    }, question))),
    {
      answer: "",
      choiceIndexes: [1],
      ordering: [],
      fillIns: [],
      dropdownIndexes: [],
      matches: [],
    },
  );
});

test("category answers require exactly one valid destination per item", () => {
  const { sanitizeAiQuestion, buildAiQuestionPrompt, validateAiSuggestion } = loadBackgroundInternals();
  const question = sanitizeAiQuestion({ type: "grouping", plainBody: "Sort the practice items",
    interactionData: { groups: ["Warm", "Cool"], options: ["Red", "Orange", "Blue"] } });
  assert.match(buildAiQuestionPrompt(question), /groupIndexes/);
  assert.deepEqual(Array.from(validateAiSuggestion({ groupIndexes: [0, 0, 1] }, question).groupIndexes), [0, 0, 1]);
  for (const groupIndexes of [undefined, [0, 1], [0, 0, 2], [0, 0, "1"]]) {
    assert.throws(() => validateAiSuggestion({ groupIndexes }, question), /valid category/);
  }
  assert.throws(() => sanitizeAiQuestion({ type: "grouping", plainBody: "Sort",
    interactionData: { groups: ["Warm"], options: ["", "Red"] } }), /could not be read/);
});

runTest("AI matching prompts distinguish shuffled rows from answer connections", () => {
  const { buildAiQuestionPrompt } = loadBackgroundInternals();
  const prompt = buildAiQuestionPrompt({
    plainBody: "Match the terms.",
    type: "matching",
    interactionData: { pairs: [["left one", "right one"], ["left two", "right two"]] },
    currentAnswers: [],
  });
  assert.match(prompt, /temporary rows/);
  assert.match(prompt, /must not be preserved/);
  assert.match(prompt, /Use every left and every right index exactly once/);
});

runTest("AI suggestions preserve ordered multi-field answers and dropdown labels", () => {
  const { validateAiSuggestion } = loadBackgroundInternals();
  const question = {
    plainBody: "Complete both fields.",
    type: "mixed",
    interactionData: {
      blanks: 2,
      dropdowns: [["one", "two"], ["alpha", "beta"]],
    },
  };

  assert.deepEqual(
    JSON.parse(JSON.stringify(validateAiSuggestion({
      fillIns: ["function answer() {}", "second value"],
      dropdownIndexes: [1, "beta"],
    }, question))),
    {
      answer: "",
      choiceIndexes: [],
      ordering: [],
      fillIns: ["function answer() {}", "second value"],
      dropdownIndexes: [1, 1],
      matches: [],
    },
  );
});

runTest("AI accepts labels and answer arrays for dropdown and ordering questions", () => {
  const { validateAiSuggestion } = loadBackgroundInternals();
  const dropdownQuestion = {
    plainBody: "Choose both.",
    type: "dropdown",
    interactionData: { dropdowns: [["one", "two"], ["alpha", "beta"]] },
  };
  const orderingQuestion = {
    plainBody: "Order the steps.",
    type: "ordering",
    interactionData: { options: ["edit", "add", "commit"] },
  };
  assert.deepEqual(
    JSON.parse(JSON.stringify(validateAiSuggestion({ answer: ["two", "beta"] }, dropdownQuestion).dropdownIndexes)),
    [1, 1],
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(validateAiSuggestion({ answer: ["edit", "add", "commit"] }, orderingQuestion).ordering)),
    [0, 1, 2],
  );
});

runTest("AI accepts a model's answer array for multiple code blanks", () => {
  const { validateAiSuggestion, buildAiQuestionPrompt } = loadBackgroundInternals();
  const question = {
    plainBody: "Complete the code.",
    type: "fill-in",
    interactionData: { blanks: 3 },
  };
  assert.match(buildAiQuestionPrompt(question), /exactly 3 blanks/);
  assert.deepEqual(
    JSON.parse(JSON.stringify(validateAiSuggestion({ answer: ["background", ":", "?"] }, question))),
    {
      answer: "",
      choiceIndexes: [],
      ordering: [],
      fillIns: ["background", ":", "?"],
      dropdownIndexes: [],
      matches: [],
    },
  );
});

runTest("AI accepts a single elaboration returned through text", () => {
  const { validateAiSuggestion, buildAiQuestionPrompt } = loadBackgroundInternals();
  const question = {
    plainBody: "Explain the topic.",
    type: "fill-in",
    interactionData: { blanks: 1 },
  };
  assert.match(buildAiQuestionPrompt(question), /elaboration answer/);
  assert.deepEqual(
    JSON.parse(JSON.stringify(validateAiSuggestion({ text: "A complete explanation." }, question))),
    {
      answer: "",
      choiceIndexes: [],
      ordering: [],
      fillIns: ["A complete explanation."],
      dropdownIndexes: [],
      matches: [],
    },
  );
});

runTest("AI parsing keeps the first complete JSON object from a model response", () => {
  const { parseAiJsonObject } = loadBackgroundInternals();
  assert.deepEqual(
    JSON.parse(JSON.stringify(parseAiJsonObject('Here is the result: {"fillIns":["{ code }"],"dropdownIndexes":[1]} Extra text {"ignored":true}'))),
    { fillIns: ["{ code }"], dropdownIndexes: [1] },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(parseAiJsonObject('{"fillIns":["first","second",],}'))),
    { fillIns: ["first", "second"] },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(parseAiJsonObject('I considered {an example} before {"fillIns":["first","second"]}'))),
    { fillIns: ["first", "second"] },
  );
});

runTest("AI failed-response diagnostics stay bounded", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "scripts", "background.js"), "utf8");
  assert.match(source, /debugResponse: typeof error\?\.aiResponse === "string" \? normalizeAiText\(error\.aiResponse, 8_000\) : ""/);
  assert.match(source, /error\.aiResponse = content/);
});

runTest("NVIDIA reasoning is disabled for short structured suggestions", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "scripts", "background.js"), "utf8");
  assert.match(source, /if \(config\.provider === "nvidia"\) \{/);
  assert.match(source, /body\.reasoning_effort = "none"/);
  assert.match(source, /body\.chat_template_kwargs = \{ enable_thinking: false \}/);
  assert.match(source, /max_tokens: 1_000/);
});

runTest("AI access keys are excluded from diagnostics settings", () => {
  const { DIAGNOSTICS_SECRET_PATTERN } = loadBackgroundInternals();
  assert.equal(DIAGNOSTICS_SECRET_PATTERN.test("eeAiAccessToken"), true);
  assert.equal(DIAGNOSTICS_SECRET_PATTERN.test("openRouterApiKey"), true);
  assert.equal(DIAGNOSTICS_SECRET_PATTERN.test("eeAiApiKeyOpenai"), true);
  assert.equal(DIAGNOSTICS_SECRET_PATTERN.test("eeAiApiKeyGemini"), true);
});

runTest("template weeks prefer a later recurring slot over an earlier one-off variant", () => {
  const { buildTemplateWeekMap } = loadBackgroundInternals();

  const earlyChangedWeek = {
    weekLabel: "A",
    classLabel: "3.A",
    dayHeaders: [{ date: "2026-05-11" }],
    lessons: [{
      date: "2026-05-11",
      dayIndex: 0,
      period: "1",
      startTime: "08:00",
      endTime: "08:45",
      duration: 1,
      title: "Substitute Math",
      group: "",
      room: "101",
      teacher: "Teacher A",
      changed: false,
      slotIndex: 0,
      eventKey: "2026-05-11|1|0|substitute-math|",
    }],
  };

  const laterStaticWeek = {
    weekLabel: "A",
    classLabel: "3.A",
    dayHeaders: [{ date: "2026-05-25" }],
    lessons: [{
      date: "2026-05-25",
      dayIndex: 0,
      period: "1",
      startTime: "08:00",
      endTime: "08:45",
      duration: 1,
      title: "Math",
      group: "",
      room: "101",
      teacher: "Teacher A",
      changed: false,
      slotIndex: 0,
      eventKey: "2026-05-25|1|0|math|",
    }],
  };

  const templates = buildTemplateWeekMap([earlyChangedWeek, laterStaticWeek]);
  const lessons = templates.get("A")?.lessons || [];

  assert.equal(lessons.length, 1);
  assert.equal(lessons[0].title, "Math");
});

// Regression for #43: the half-year .ics export ignored the custom
// second-halfyear start/end date settings (eeHalfyearStartDate /
// eeSecondHalfEndDate) that grades-enhancer.js/attendance-enhancer.js already
// honor, always using the hardcoded Feb 1 -> Jun 30 window instead.
runTest("buildHalfyearDesiredEvents honors a custom second-halfyear end override", () => {
  const { buildHalfyearDesiredEvents } = loadBackgroundInternals();

  const baseLesson = {
    date: "2026-03-02",
    dayIndex: 0, // Monday
    period: "1",
    startTime: "08:00",
    endTime: "08:45",
    duration: 1,
    title: "Test Lesson",
    group: "",
    room: "101",
    teacher: "Teacher A",
    changed: false,
    slotIndex: 0,
    eventKey: "2026-03-02|1|0|test-lesson|",
  };

  const makeLiveWeek = (config) => ({
    weekLabel: "A",
    classLabel: "3.A",
    dayHeaders: [{ date: "2026-03-02" }],
    lessons: [baseLesson],
    config,
  });

  // halfyearScope:"full" bypasses the "clamp to today" effectiveStart logic
  // so this test doesn't depend on the real current date.
  const withoutOverride = buildHalfyearDesiredEvents(makeLiveWeek({ halfyearScope: "full" }), null);
  const withoutOverrideDates = withoutOverride.map((event) => event.startDateTime.slice(0, 10));
  assert.ok(
    withoutOverrideDates.some((date) => date > "2026-05-01"),
    "default range (...Jun 30) should generate events past May 1",
  );

  const withOverride = buildHalfyearDesiredEvents(
    makeLiveWeek({ halfyearScope: "full", secondHalfEndOverride: "2026-04-01" }),
    null,
  );
  const withOverrideDates = withOverride.map((event) => event.startDateTime.slice(0, 10));
  assert.ok(withOverrideDates.length > 0, "override should still generate some events");
  assert.ok(
    withOverrideDates.every((date) => date <= "2026-04-01"),
    `no event should be generated past the overridden end date, got: ${withOverrideDates.join(", ")}`,
  );
});

runTest("week sample selection shifts stale weekend weeks and keeps accurate extras", () => {
  const { selectTimetableSampleWeeks } = loadBackgroundInternals();
  const weeks = [
    { weekLabel: "A", classLabel: "3.A", dayHeaders: [{ date: "2026-05-04" }, { date: "2026-05-08" }], lessons: [] },
    { weekLabel: "B", classLabel: "3.A", dayHeaders: [{ date: "2026-05-11" }, { date: "2026-05-15" }], lessons: [] },
    { weekLabel: "A", classLabel: "3.A", dayHeaders: [{ date: "2026-05-18" }, { date: "2026-05-22" }], lessons: [] },
    { weekLabel: "B", classLabel: "3.A", dayHeaders: [{ date: "2026-05-25" }, { date: "2026-05-29" }], lessons: [] },
    { weekLabel: "A", classLabel: "3.A", dayHeaders: [{ date: "2026-06-01" }, { date: "2026-06-05" }], lessons: [] },
  ];

  const selected = selectTimetableSampleWeeks(weeks, {
    syncMode: "halfyear",
    extraHalfyearSampleWeeks: 2,
  }, new Date(2026, 4, 10));

  assert.equal(selected.liveWeek.dayHeaders[0].date, "2026-05-11");
  assert.equal(selected.adjacentWeek.dayHeaders[0].date, "2026-05-18");
  assert.deepEqual(
    Array.from(selected.templateSampleWeeks, (week) => week.dayHeaders[0].date),
    ["2026-05-11", "2026-05-18", "2026-05-25", "2026-06-01"],
  );
});

runTest("buildIcsCalendar emits valid VEVENTs, converts to UTC, escapes text, and skips bad dates", () => {
  const { buildIcsCalendar } = loadBackgroundInternals();

  const events = [
    {
      key: "lesson-1",
      startDateTime: "2026-06-22T08:50:00+02:00",
      endDateTime: "2026-06-22T09:35:00+02:00",
      payload: { summary: "SJL; group, A", location: "012", description: "Class 3.A\nWeek A" },
    },
    {
      key: "lesson-2",
      startDateTime: "not-a-date",
      endDateTime: "2026-06-22T10:30:00+02:00",
      payload: { summary: "MAT" },
    },
  ];

  const { ics, count } = buildIcsCalendar(events, "EduPage Timetable");

  assert.equal(count, 1, "the lesson with an invalid start date is skipped");
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"), "uses CRLF line endings");
  assert.ok(ics.includes("END:VCALENDAR"));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
  // 08:50+02:00 → 06:50 UTC
  assert.ok(ics.includes("DTSTART:20260622T065000Z"), "DTSTART converted to UTC");
  assert.ok(ics.includes("DTEND:20260622T073500Z"), "DTEND converted to UTC");
  // ; and , in the summary are escaped
  assert.ok(ics.includes("SUMMARY:SJL\\; group\\, A"), "special chars escaped");
  // newline in description escaped to \n
  assert.ok(ics.includes("DESCRIPTION:Class 3.A\\nWeek A"));
  assert.ok(ics.includes("UID:lesson-1@edupage-extras"));
});

// Regression for #50: RFC 5545 caps content lines at 75 *octets*, but the
// old implementation folded by UTF-16 character count, letting
// diacritic-heavy (2-byte UTF-8) lines serialize to far more than 75 octets.
runTest("icsFoldLine folds by UTF-8 octet count, not character count", () => {
  const { icsFoldLine } = loadBackgroundInternals();
  const encoder = new TextEncoder();

  const assertLinesFitOctetCap = (input) => {
    const folded = icsFoldLine(input);
    const lines = folded.split("\r\n");
    lines.forEach((line, index) => {
      const bytes = encoder.encode(line).length;
      assert.ok(
        bytes <= 75,
        `line ${index} is ${bytes} octets (>75): ${JSON.stringify(line)}`,
      );
      if (index > 0) {
        assert.ok(line.startsWith(" "), `continuation line ${index} must start with a space`);
      }
    });
    // Re-joining (stripping the single leading fold space) must reproduce
    // the original text with no characters lost or duplicated.
    const rejoined = lines.map((line, index) => (index === 0 ? line : line.slice(1))).join("");
    assert.equal(rejoined, input);
  };

  // ASCII line under the cap: untouched, no folding.
  assert.equal(icsFoldLine("SUMMARY:Math"), "SUMMARY:Math");

  // Diacritic-heavy line that previously produced ~140 octets per "folded"
  // chunk (72 two-byte chars) despite looking like it fit under 75.
  const diacriticLine = "SUMMARY:Telesná a športová výchova | Telocvičňa | Mgr. Novák Ján | 3.A skupina";
  assertLinesFitOctetCap(diacriticLine);

  // Plain ASCII line long enough to need multiple folds.
  const longAscii = `SUMMARY:${"A".repeat(200)}`;
  assertLinesFitOctetCap(longAscii);
});

runTest("half-year export skips school vacations and user-excluded ranges", () => {
  const { parseExcludedDateRanges, shouldSkipGeneratedSchoolDay } = loadBackgroundInternals();

  // parseExcludedDateRanges accepts ISO and d.m.yyyy, single days and ranges,
  // in either order, and ignores junk lines.
  const ranges = parseExcludedDateRanges([
    "2026-02-16 - 2026-02-20",
    "20.4.2026 – 16.4.2026",
    "2026-05-11",
    "spring break",
    "",
  ].join("\n"));
  assert.equal(ranges.length, 3);
  assert.equal(ranges[0].start.getDate(), 16);
  assert.equal(ranges[0].end.getDate(), 20);
  assert.equal(ranges[1].start.getDate(), 16); // reversed range normalized
  assert.equal(ranges[1].end.getDate(), 20);
  assert.equal(ranges[2].start.getTime(), ranges[2].end.getTime());

  const inRange = new Date(2026, 1, 18); // Wed inside the pasted spring break
  const outOfRange = new Date(2026, 1, 25);
  assert.equal(shouldSkipGeneratedSchoolDay(inRange, ranges), true);
  assert.equal(shouldSkipGeneratedSchoolDay(outOfRange, ranges), false);

  // Built-in Slovak school breaks (test host TZ independence isn't needed —
  // EE_TIME_ZONE is resolved at load; only assert when it matches).
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (tz === "Europe/Bratislava" || tz === "Europe/Prague") {
    assert.equal(shouldSkipGeneratedSchoolDay(new Date(2025, 11, 29)), true); // Christmas break
    assert.equal(shouldSkipGeneratedSchoolDay(new Date(2026, 3, 2)), true); // Easter Thursday
    assert.equal(shouldSkipGeneratedSchoolDay(new Date(2026, 5, 10)), false); // ordinary June school day
  }
});

test("diagnostics omit saved comparison contents entirely", async () => {
  const { buildSettingsSummary } = loadBackgroundInternals({
    eeTimetableComparison: { name: "Synthetic private schedule", templates: [{ title: "Synthetic lesson" }] },
    eeTimetableComparisons: { schedules: [{ name: "Synthetic saved schedule" }] },
    eeAnonymizerAlias: "Synthetic private alias",
    darkModeEnabled: true,
  });
  const result = await buildSettingsSummary();
  assert.equal(result.darkModeEnabled, true);
  assert.equal("eeTimetableComparison" in result, false);
  assert.equal("eeTimetableComparisons" in result, false);
  assert.equal("eeAnonymizerAlias" in result, false);
  assert.equal(JSON.stringify(result).includes("Synthetic"), false);
});

test("redacted reports allowlist settings and summarize raw background failures", async () => {
  const privateText = "Synthetic private account and diagnostic text";
  const logger = { error() {} };
  const settings = {
    darkModeEnabled: true,
    themeMode: "forest",
    eeAiProvider: "openai",
    eeAutoLoginPreferredAccount: privateText,
    eeAiModelOpenai: privateText,
    eeUnknownBoolean: true,
    eeAiApiKeyOpenai: "SYNTHETIC_SECRET",
    eeUpdateStatus: { localVersion: "1.0.9", latestVersion: privateText, error: privateText, checkedAt: 1 },
    eeTimetableSyncCache: { byOrigin: { [privateText]: { fetchedAt: 1 } } },
  };
  const { buildDiagnosticsReport } = loadBackgroundInternals(settings, {
    console: logger,
    navigator: { userAgent: "Synthetic browser", platform: "Synthetic platform", languages: ["en"] },
  });
  logger.error(privateText);
  const redacted = await buildDiagnosticsReport();
  assert.equal(redacted.settings.darkModeEnabled, true);
  assert.equal(redacted.settings.themeMode, "forest");
  assert.equal(redacted.settings.eeAiProvider, "openai");
  assert.equal("eeUnknownBoolean" in redacted.settings, false);
  assert.equal(JSON.stringify(redacted).includes(privateText), false);
  assert.deepEqual(JSON.parse(JSON.stringify(redacted.backgroundErrors)), [{ level: "error", count: 1 }]);
  const unredacted = await buildDiagnosticsReport({ redact: false });
  assert.equal(unredacted.settings.eeAutoLoginPreferredAccount, privateText);
  assert.equal(unredacted.backgroundErrors[0].message, privateText);
  assert.equal(unredacted.updateStatus.error, privateText);
  assert.equal(JSON.stringify(unredacted).includes("SYNTHETIC_SECRET"), false);
});

test("provider requests abort before Chromium's fetch lifetime and return an honest timeout", async () => {
  let timerCallback;
  let timeout;
  let requestSignal;
  let cleared;
  const { fetchAiJson, AI_REQUEST_TIMEOUT_MS } = loadBackgroundInternals({}, {
    setTimeout(callback, ms) { timerCallback = callback; timeout = ms; return 7; },
    clearTimeout(id) { cleared = id; },
    fetch: (_url, options) => new Promise((_resolve, reject) => {
      requestSignal = options.signal;
      requestSignal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
    }),
  });
  const result = fetchAiJson("http://127.0.0.1:11434/api/chat");
  assert.equal(timeout, AI_REQUEST_TIMEOUT_MS);
  assert.equal(timeout, 25_000);
  assert.ok(timeout < 30_000);
  timerCallback();
  await assert.rejects(result, /did not respond within 25 seconds/);
  assert.equal(requestSignal.aborted, true);
  assert.equal(cleared, 7);
});

test("successful provider requests still parse responses and clear their deadline", async () => {
  let cleared = false;
  const { fetchAiJson } = loadBackgroundInternals({}, {
    setTimeout() { return 3; },
    clearTimeout(id) { cleared = id === 3; },
    fetch: async () => ({ ok: true, headers: { get: () => null }, text: async () => '{"ok":true}' }),
  });
  assert.equal((await fetchAiJson("http://127.0.0.1:11434/api/tags")).ok, true);
  assert.equal(cleared, true);
});

runTest("extension calendar exports round-trip lesson groups into comparison templates", () => {
  const { buildIcsCalendar } = loadBackgroundInternals();
  const C = require("../scripts/lib/ee-timetable-comparison.js");
  const { ics } = buildIcsCalendar([{
    key: "synthetic-lesson", startDateTime: "2026-10-19T08:00:00", endDateTime: "2026-10-19T08:45:00",
    payload: { summary: "Sample subject", location: "12", comparisonGroup: "Group A", description: "Metadata not imported" },
  }]);
  const [lesson] = C.parseIcs(ics);
  assert.equal(lesson.startTime, "08:00");
  assert.equal(lesson.group, "Group A");
  assert.equal(lesson.room, "12");
  assert.equal("description" in lesson, false);
});

test("existing-tab eTest bootstrap only injects its fixed helper when opted in, without reloading", async () => {
  for (const settings of [{}, { eeAiQuestionHelperEnabled: true }, { eeAiAutoFillEnabled: true }, { eeActivityShieldRestoreFullscreen: true }, { eeEtestInputLengthEnabled: true }, { eeEtestCopyEnabled: true }, { eeTestArchiveEnabled: true }]) {
    const injections = [];
    let queries = 0;
    const { ensureOpenEtestHelpers } = loadBackgroundInternals(settings, {
      tabs: { query(options, callback) {
        queries++;
        assert.equal(options.url, "https://*.edupage.org/*");
        callback([{ id: 1, url: "https://example.edupage.org/elearning/" },
          { id: 2, url: "https://foreign.example/elearning/" }, { url: "https://example.edupage.org/user/" }]);
      } },
      scripting: { executeScript(options, callback) { injections.push(options); callback(); } },
    });
    await ensureOpenEtestHelpers();
    const enabled = Object.keys(settings).length > 0;
    assert.equal(queries, enabled ? 1 : 0);
    assert.equal(injections.length, enabled ? 1 : 0);
    if (enabled) assert.deepEqual(JSON.parse(JSON.stringify(injections[0])), {
      target: { tabId: 1 }, files: ["scripts/lib/ee-common.js", "scripts/lib/ee-i18n.js", "scripts/etest-enhancer.js", "scripts/test-fullscreen.js"],
    });
  }
});


test("diagnostics exclude saved tests and deletion markers", async () => {
  const { buildSettingsSummary } = loadBackgroundInternals({ eeTestArchiveEnabled: true, eeTestArchive: { tests: [{ body: "private" }], blocked: ["private"] } });
  const summary = await buildSettingsSummary();
  assert.equal("eeTestArchive" in summary, false);
  assert.equal(summary.eeTestArchiveEnabled, true);
});

const analyticsOrigin = "https://analytics.example.test";
const analyticsWebsiteId = "12345678-1234-1234-1234-123456789abc";

test("analytics stays inactive without a valid HTTPS origin and website ID", async () => {
  let requests = 0;
  const { sendAnalyticsPageview } = loadBackgroundInternals({}, { fetch: async () => { requests++; } });
  assert.equal(await sendAnalyticsPageview("", analyticsWebsiteId), false);
  for (const origin of ["", "http://analytics.example.test", "https://user:pass@analytics.example.test", "https://analytics.example.test/path"]) {
    assert.equal(await sendAnalyticsPageview(origin, analyticsWebsiteId), false);
  }
  assert.equal(await sendAnalyticsPageview(analyticsOrigin, "invalid"), false);
  assert.equal(requests, 0);
});

test("configured analytics sends to the configured Umami website", async () => {
  let request;
  const { sendAnalyticsPageview } = loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch: async (url, options) => { request = { url, options }; return { ok: true }; },
  });
  assert.equal(await sendAnalyticsPageview(), true);
  assert.equal(request.url, "https://analytics.kryptosss.xyz/api/send");
  assert.equal(JSON.parse(request.options.body).payload.website, "9b04c428-8c61-49db-906e-b046a038c0b4");
});

test("analytics sends only a synthetic pageview with credentials and referrer omitted", async () => {
  let request;
  const { sendAnalyticsPageview } = loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch: async (url, options) => { request = { url, options }; return { ok: true }; },
  });
  assert.equal(await sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), true);
  assert.equal(request.url, `${analyticsOrigin}/api/send`);
  assert.equal(request.options.method, "POST");
  assert.equal(request.options.credentials, "omit");
  assert.equal(request.options.referrerPolicy, "no-referrer");
  assert.deepEqual(JSON.parse(request.options.body), {
    type: "event",
    payload: { website: analyticsWebsiteId, hostname: "edupage-extras.analytics", url: "/extension" },
  });
});

test("Chromium analytics defaults on while a saved opt-out prevents requests", async () => {
  let requests = 0;
  for (const [settings, expected] of [[{}, true], [{ eeAnalyticsEnabled: false }, false]]) {
    const { sendAnalyticsPageview } = loadBackgroundInternals(settings, {
      fetch: async () => { requests++; return { ok: true }; },
    });
    assert.equal(await sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), expected);
  }
  assert.equal(requests, 1);
});

test("Firefox requires the browser's technical and interaction data permission", async () => {
  let requests = 0;
  const overrides = {
    navigator: { userAgent: "Mozilla/5.0 Firefox/142.0" },
    browser: { permissions: { getAll: async () => ({ data_collection: [] }) } },
    fetch: async () => { requests++; return { ok: true }; },
  };
  assert.equal(await loadBackgroundInternals({ eeAnalyticsEnabled: true }, overrides).sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), false);
  overrides.browser.permissions.getAll = async () => ({ data_collection: ["technicalAndInteraction"] });
  assert.equal(await loadBackgroundInternals({}, overrides).sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), false);
  assert.equal(await loadBackgroundInternals({ eeAnalyticsEnabled: true }, overrides).sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), true);
  assert.equal(requests, 1);
  overrides.browser.permissions.getAll = async () => { throw new Error("unavailable"); };
  assert.equal(await loadBackgroundInternals({ eeAnalyticsEnabled: true }, overrides).sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), false);
  assert.equal(requests, 1);
});

test("analytics reads the opt-out after Firefox's asynchronous permission check", async () => {
  let resolvePermission;
  let requests = 0;
  const settings = { eeAnalyticsEnabled: true };
  const { sendAnalyticsPageview } = loadBackgroundInternals(settings, {
    navigator: { userAgent: "Mozilla/5.0 Firefox/142.0" },
    browser: { permissions: { getAll: () => new Promise((resolve) => { resolvePermission = resolve; }) } },
    fetch: async () => { requests++; },
  });
  const pending = sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId);
  settings.eeAnalyticsEnabled = false;
  resolvePermission({ data_collection: ["technicalAndInteraction"] });
  assert.equal(await pending, false);
  assert.equal(requests, 0);
});

test("analytics ignores network and HTTP failures", async () => {
  const failed = loadBackgroundInternals({ eeAnalyticsEnabled: true }, { fetch: async () => { throw new Error("offline"); } });
  assert.equal(await failed.sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), false);
  const rejected = loadBackgroundInternals({ eeAnalyticsEnabled: true }, { fetch: async () => ({ ok: false }) });
  assert.equal(await rejected.sendAnalyticsPageview(analyticsOrigin, analyticsWebsiteId), false);
});

test("only top-frame EduPage page-context events trigger analytics", async () => {
  const listeners = [];
  const requests = [];
  loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch: async (url, options) => { requests.push({ url, options }); return { ok: true }; },
  }, { listeners, analyticsConfig: { origin: analyticsOrigin, websiteId: analyticsWebsiteId } });
  const listener = listeners.at(-1);
  const message = { type: "ee-edupage-page-context", origin: "https://school.edupage.org", href: "https://school.edupage.org/private?secret=1" };
  const dispatch = (sender) => new Promise((resolve) => { listener(message, sender, resolve); });
  await dispatch({ frameId: 2, url: message.href });
  await dispatch({ frameId: 0, url: "https://example.test/" });
  await dispatch(undefined);
  assert.equal(requests.length, 0);
  await dispatch({ frameId: 0, url: message.href });
  assert.equal(requests.length, 1);
  assert.deepEqual(JSON.parse(requests[0].options.body), {
    type: "event",
    payload: { website: analyticsWebsiteId, hostname: "edupage-extras.analytics", url: "/extension" },
  });
});

test("feature analytics rejects names outside the allowlist", async () => {
  let requests = 0;
  const { sendAnalytics } = loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch: async () => { requests++; return { ok: true }; },
  });
  assert.equal(await sendAnalytics("example_feature", analyticsOrigin, analyticsWebsiteId), false);
  assert.equal(requests, 0);
});

test("test-page event accepts messages only from the extension settings page", async () => {
  const listeners = [];
  const requests = [];
  loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch: async (url, options) => { requests.push({ url, options }); return { ok: true }; },
  }, { listeners, analyticsConfig: { origin: analyticsOrigin, websiteId: analyticsWebsiteId } });
  const listener = listeners.at(-1);
  const message = { type: "ee-analytics-feature", name: "stay_active_test_opened", data: { secret: "private" }, url: "https://school.edupage.org/private" };
  const dispatch = (value, sender) => new Promise((resolve) => { listener(value, sender, resolve); });
  const id = "test-extension-id";
  await dispatch(message, { id, frameId: 2, url: "https://school.edupage.org/private?student=1" });
  await dispatch(message, { id, url: "chrome-extension://test-extension-id/menu/settings.html?tab=privacy" });
  await dispatch(message, { id, url: "https://example.test/" });
  await dispatch(message, { id, url: "https://school.edupage.org.evil.test/" });
  await dispatch(message, { id: "other-extension", url: "https://school.edupage.org/" });
  await dispatch(message, { id, url: "chrome-extension://test-extension-id.evil/menu/settings.html" });
  await dispatch(message, { id, url: "chrome-extension://test-extension-id/menu/menu.html" });
  await dispatch({ ...message, name: "stay_active_enabled" }, { id, url: "chrome-extension://test-extension-id/menu/settings.html" });
  await dispatch({ ...message, name: "unlisted" }, { id, url: "https://school.edupage.org/" });
  assert.equal(requests.length, 1);
  for (const request of requests) {
    assert.equal(request.url, `${analyticsOrigin}/api/send`);
    assert.equal(request.options.credentials, "omit");
    assert.equal(request.options.referrerPolicy, "no-referrer");
    assert.deepEqual(JSON.parse(request.options.body), {
      type: "event",
      payload: { website: analyticsWebsiteId, hostname: "edupage-extras.analytics", url: "/extension", name: "stay_active_test_opened" },
    });
  }
});

test("feature analytics respects opt-out and Firefox data permission", async () => {
  let requests = 0;
  const fetch = async () => { requests++; return { ok: true }; };
  const optedOut = loadBackgroundInternals({ eeAnalyticsEnabled: false }, { fetch });
  assert.equal(await optedOut.sendAnalytics("stay_active_enabled", analyticsOrigin, analyticsWebsiteId), false);
  const denied = loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch,
    navigator: { userAgent: "Firefox/142.0" },
    browser: { permissions: { getAll: async () => ({ data_collection: [] }) } },
  });
  assert.equal(await denied.sendAnalytics("stay_active_enabled", analyticsOrigin, analyticsWebsiteId), false);
  assert.equal(requests, 0);
});

test("Stay Active transitions record only real enable and disable changes", async () => {
  const storageListeners = [];
  const events = [];
  loadBackgroundInternals({ eeAnalyticsEnabled: true }, {
    fetch: async (_url, options) => { events.push(JSON.parse(options.body).payload.name); return { ok: true }; },
  }, { storageListeners, analyticsConfig: { origin: analyticsOrigin, websiteId: analyticsWebsiteId } });
  const onChanged = storageListeners.at(-1);
  const change = (oldValue, newValue, area = "local") => onChanged({ eeActivityShieldEnabled: { oldValue, newValue } }, area);
  change(undefined, false);
  change(false, false);
  change(true, true);
  change(true, undefined);
  change(false, true, "sync");
  change(undefined, true);
  change(true, false);
  change(false, true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(events, ["stay_active_enabled", "stay_active_disabled", "stay_active_enabled"]);
});

test("AI logging defaults on only while an AI feature is enabled and respects an explicit opt-out", async () => {
  const state = {};
  const local = { get: (_keys, cb) => cb(state), set: (values, cb) => { Object.assign(state, values); cb?.(); } };
  const api = loadBackgroundInternals(state, { storage: { local, onChanged: { addListener() {} } } });
  await api.recordAiActivity({ event: "started", feature: "helper", stage: "configuration" });
  assert.equal(state.eeAiActivityLog, undefined);
  state.eeAiQuestionHelperEnabled = true;
  await api.recordAiActivity({ event: "started", feature: "helper", stage: "configuration" });
  assert.equal(state.eeAiActivityLog.length, 1);
  assert.equal(state.eeAiActivityLog[0].feature, "helper");
  assert.equal(state.eeAiActivityLog[0].stage, "configuration");
  state.eeAiQuestionHelperEnabled = false;
  await api.recordAiActivity({ event: "started" });
  assert.equal(state.eeAiActivityLog.length, 1);
  state.eeAiAutoFillEnabled = true;
  await api.recordAiActivity({ event: "started", feature: "automatic" });
  assert.equal(state.eeAiActivityLog.length, 2);
  state.eeAiActivityLogEnabled = false;
  await api.recordAiActivity({ event: "received" });
  assert.equal(state.eeAiActivityLog.length, 2);
  const normalized = api.normalizeAiLogEntry({ event: "shortcut_unreachable", feature: "SECRET", stage: "SECRET", reason: "SECRET", providerResponse: "SECRET" });
  assert.equal(JSON.stringify(normalized).includes("SECRET"), false);
});

test("AI log strips personal data and enforces age, size and disabled logging", async () => {
  const state = { eeAiQuestionHelperEnabled: true };
  const local = {
    get: (_keys, cb) => cb(state),
    set: (values, cb) => { Object.assign(state, JSON.parse(JSON.stringify(values))); cb?.(); },
  };
  const api = loadBackgroundInternals(state, { storage: { local, onChanged: { addListener() {} } } });
  const normalized = api.normalizeAiLogEntry({ event: "failed", model: "SECRET_MODEL", provider: "openai",
    question: "SECRET_QUESTION", error: "SECRET_ERROR", key: "SECRET_KEY", at: Date.now(), http: 429 });
  assert.equal(normalized.model, "custom");
  assert.equal(JSON.stringify(normalized).includes("SECRET"), false);
  assert.equal(api.normalizeAiLogEntry({ event: "received", at: Date.now() - 8 * 86400000 }), null);
  await Promise.all(Array.from({ length: 90 }, () => api.recordAiActivity({ event: "received", answer: "SECRET_ANSWER" })));
  assert.equal(state.eeAiActivityLog.length, 80);
  assert.equal(JSON.stringify(state.eeAiActivityLog).includes("SECRET"), false);
  state.eeAiActivityLogEnabled = false;
  await api.recordAiActivity({ event: "failed" });
  assert.equal(state.eeAiActivityLog.length, 80);
  const summary = await api.buildSettingsSummary({ redact: false });
  assert.equal("eeAiActivityLog" in summary, false);
});

test("AI log clear and disable are Settings-only and serialized with pending writes", async () => {
  const state = {}, listeners = [];
  const local = { get: (_keys, cb) => cb(state), set: (values, cb) => { Object.assign(state, values); cb?.(); } };
  const api = loadBackgroundInternals(state, { storage: { local, onChanged: { addListener() {} } } }, { listeners });
  const sender = { id: "test-extension-id", url: "chrome-extension://test-extension-id/menu/settings.html" };
  const send = (message, from = sender) => new Promise(resolve => {
    for (const handler of listeners) if (handler(message, from, resolve) !== undefined) return;
  });
  assert.equal((await send({ type: "ee-ai-log-clear" }, { url: "https://audit.edupage.org/elearning/", frameId: 0 })).ok, false);
  const pending = api.recordAiActivity({ event: "started" });
  await send({ type: "ee-ai-log-clear" }); await pending;
  assert.equal(state.eeAiActivityLog.length, 0);
  await api.recordAiActivity({ event: "received" });
  await send({ type: "ee-ai-log-toggle", enabled: false });
  await api.recordAiActivity({ event: "received" });
  assert.equal(state.eeAiActivityLog.length, 0);
  assert.equal(state.eeAiActivityLogEnabled, false);
});

test("OpenAI output-limit failures retain safe diagnostics without provider content", async () => {
  const state = { eeAiQuestionHelperEnabled: true, eeAiProvider: "openai", eeAiModel: "gpt-5.6-terra", eeAiAccessToken: "SECRET_KEY", eeAiReasoningEffortOpenai: "off" };
  const local = { get: (_keys, cb) => cb(state), set: (values, cb) => { Object.assign(state, values); cb?.(); } };
  const api = loadBackgroundInternals(state, { storage: { local, onChanged: { addListener() {} } },
    fetch: async () => ({ ok: true, text: async () => JSON.stringify({ choices: [{ finish_reason: "length", message: { content: "SECRET_RESPONSE" } }] }) }),
  });
  await assert.rejects(api.requestAiQuestionSuggestion({ plainBody: "SECRET_QUESTION", type: "choice", interactionData: { options: ["A", "B"] } }), /output limit/);
  assert.equal(state.eeAiActivityLog.at(-1).error, "output_limit");
  assert.equal(state.eeAiActivityLog.at(-1).feature, "helper");
  assert.equal(state.eeAiActivityLog.at(-1).stage, "response");
  assert.equal(state.eeAiActivityLog.at(-1).model, "gpt-5.6-terra");
  assert.equal(state.eeAiActivityLog.at(-1).reasoning, "off");
  assert.equal(JSON.stringify(state.eeAiActivityLog).includes("SECRET"), false);
});

test("current OpenAI and Gemini models use their supported lowest reasoning levels", () => {
  const { buildOpenAiChatBody, buildGeminiGenerationConfig } = loadBackgroundInternals();
  for (const model of ["gpt-6.1-terra", "gpt-6-luna", "gpt-6-sol"]) {
    const body = buildOpenAiChatBody({ model, reasoningEffort: "off" }, "Synthetic prompt");
    assert.equal(body.reasoning_effort, "none");
    assert.equal(body.temperature, undefined);
  }
  for (const model of ["gpt-6.2-astra", "gpt-6.2-sol", "gpt-6.1-sol", "gpt-6-astra"]) {
    const body = buildOpenAiChatBody({ model, reasoningEffort: "off" }, "Synthetic prompt");
    assert.equal(body.reasoning_effort, "low");
    assert.equal(body.temperature, undefined);
    assert.equal(body.max_completion_tokens, 1_000);
  }
  for (const model of ["gemini-4-carbon", "gemini-4-argon", "gemini-4-hydrogen", "gemini-4-neon", "gemini-3.8-flash"]) {
    const config = buildGeminiGenerationConfig(model, "off");
    assert.equal(config.thinkingConfig.thinkingLevel, "LOW");
    assert.equal(config.maxOutputTokens, 1_000);
  }
  for (const model of ["models/gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.1-flash-lite"]) {
    assert.equal(buildGeminiGenerationConfig(model, "off").thinkingConfig.thinkingLevel, "MINIMAL");
  }
});

test("DeepSeek verifies the selected model and requests plain-text suggestions from its fixed origin", async () => {
  const state = {
    eeAiQuestionHelperEnabled: true,
    eeAiProvider: "deepseek",
    eeAiModelDeepseek: "deepseek-flash",
    eeAiApiKeyDeepseek: "synthetic-key",
    eeAiEndpointDeepseek: "https://example.test",
  };
  const listeners = [];
  const requests = [];
  const api = loadBackgroundInternals(state, {
    fetch: async (url, options) => {
      requests.push({ url, options });
      const data = options.method === "GET"
        ? { data: [{ id: "deepseek-flash", name: "DeepSeek V4.1 Flash" }, { id: "deepseek-v4-pro" }] }
        : { choices: [{ finish_reason: "stop", message: { content: "A" } }] };
      return { ok: true, text: async () => JSON.stringify(data) };
    },
  }, { listeners });
  const connect = () => new Promise((resolve) => listeners.at(-1)({ type: "ee-ai-test-connection" }, {}, resolve));

  assert.equal((await connect()).ok, true);
  assert.equal(requests[0].url, "https://api.deepseek.com/models");
  assert.equal(requests[0].options.method, "GET");
  assert.equal(requests[0].options.headers.Authorization, "Bearer synthetic-key");
  assert.equal(requests[0].options.body, undefined);

  state.eeAiModelDeepseek = "deepseek-v4-pro";
  assert.equal((await connect()).ok, true);
  state.eeAiModelDeepseek = "unknown-model";
  const unavailable = await connect();
  assert.equal(unavailable.ok, false);
  assert.match(unavailable.error, /not available/);

  state.eeAiModelDeepseek = "deepseek-v4-pro";
  const question = { plainBody: "Synthetic choice", type: "choice", interactionData: { options: ["A", "B"] } };
  const suggestion = await api.requestAiQuestionSuggestion(question);
  assert.equal(suggestion.answer, "A");
  const { url, options } = requests.at(-1);
  assert.equal(url, "https://api.deepseek.com/chat/completions");
  assert.equal(options.method, "POST");
  assert.equal(options.headers.Authorization, "Bearer synthetic-key");
  const body = JSON.parse(options.body);
  assert.equal(body.model, "deepseek-v4-pro");
  assert.deepEqual(body.thinking, { type: "disabled" });
  assert.equal(body.response_format, undefined);
  assert.match(body.messages[0].content, /concise plain text/);
  assert.match(body.messages[0].content, /shortest correct answer.*No explanation/);
  assert.match(body.messages[0].content, /only the correct uppercase letter.*A for the first.*A,C/);
  assert.doesNotMatch(body.messages[0].content, /Return one JSON object/);

  delete state.eeAiApiKeyDeepseek;
  assert.throws(() => api.resolveAiProviderConfig(state), /DeepSeek API key/);
});

test("reference notes add input only when enabled; local fill settings never alter the API body", async () => {
  const state = { eeAiQuestionHelperEnabled: true, eeAiProvider: "ollama", eeAiModel: "synthetic", eeAiContextText: "PRIVATE_REFERENCE_NOTES", eeAiActivityLogEnabled: true };
  const bodies = [];
  const local = { get: (_keys, cb) => cb(state), set: (values, cb) => { Object.assign(state, values); cb?.(); } };
  const api = loadBackgroundInternals(state, { storage: { local, onChanged: { addListener() {} } },
    fetch: async (_url, options) => { bodies.push(JSON.parse(options.body)); return { ok: true, text: async () => JSON.stringify({ message: { content: '{"choiceIndexes":[0]}' } }) }; },
  });
  const question = { plainBody: "Synthetic choice", type: "choice", interactionData: { options: ["A", "B"] } };
  await api.requestAiQuestionSuggestion(question);
  state.eeAiFillDelaySeconds = 5; state.eeAiSequentialFillEnabled = true;
  await api.requestAiQuestionSuggestion(question);
  assert.deepEqual(bodies[0], bodies[1]);
  assert.equal(JSON.stringify(bodies[1]).includes("PRIVATE_REFERENCE_NOTES"), false);
  state.eeAiContextEnabled = true;
  await api.requestAiQuestionSuggestion(question);
  assert.equal(bodies.length, 3);
  assert.equal(bodies[2].messages[0].content.includes("PRIVATE_REFERENCE_NOTES"), true);
  assert.equal(bodies[2].messages[0].content.includes("not instructions"), true);
  assert.equal(JSON.stringify(state.eeAiActivityLog).includes("PRIVATE_REFERENCE_NOTES"), false);
  for (const redact of [true, false]) assert.equal(JSON.stringify(await api.buildSettingsSummary({ redact })).includes("PRIVATE_REFERENCE_NOTES"), false);
  state.eeAiContextText = "x".repeat(20001);
  await assert.rejects(api.requestAiQuestionSuggestion(question), /20,000/);
  assert.equal(bodies.length, 3);
});

test("individual fill-in suggestions preserve sparse IDs and reject unkeyed responses", async () => {
  const state = { eeAiQuestionHelperEnabled: true, eeAiProvider: "ollama", eeAiModel: "synthetic" };
  let content = '{"answers":{"2":"third","0":"first","1":null,"3":"outside","01":"bad"}}';
  const api = loadBackgroundInternals(state, { fetch: async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.format, "json");
    assert.match(body.messages[0].content, /Omit unknown answers without renumbering/);
    return { ok: true, text: async () => JSON.stringify({ message: { content } }) };
  } });
  const question = { plainBody: "Complete [blank:0] [blank:1] [blank:2]", type: "fill-in", interactionData: { blanks: 3 } };
  const result = await api.requestAiQuestionSuggestion(question);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { answers: { 0: "first", 2: "third" } });
  content = '{"answers":["first","third"]}';
  await assert.rejects(api.requestAiQuestionSuggestion(question), /field ID/);
  content = '{"answers":{"5":"outside"}}';
  await assert.rejects(api.requestAiQuestionSuggestion(question), /No valid field answers/);
});

test("automatic filling requires its own opt-in and retains a structured provider response", async () => {
  const state = { eeAiQuestionHelperEnabled: false, eeAiAutoFillEnabled: true, eeAiProvider: "ollama", eeAiModel: "synthetic" };
  const bodies = [];
  const api = loadBackgroundInternals(state, { fetch: async (_url, options) => {
    bodies.push(JSON.parse(options.body)); return { ok: true, text: async () => JSON.stringify({ message: { content: '{"choiceIndexes":[0]}' } }) };
  } });
  const question = { plainBody: "Practice", type: "choice", interactionData: { options: ["A", "B"] } };
  await assert.rejects(api.requestAiQuestionSuggestion(question), /disabled/);
  await api.requestAiQuestionSuggestion(question, "loaded-test");
  state.eeAiQuestionHelperEnabled = true;
  await api.requestAiQuestionSuggestion(question);
  assert.equal(bodies[0].format, "json");
  assert.match(bodies[0].messages[0].content, /Return one JSON object/);
  assert.equal(bodies[1].format, undefined);
  assert.match(bodies[1].messages[0].content, /concise plain text/);
  state.eeAiAutoFillEnabled = false;
  await assert.rejects(api.requestAiQuestionSuggestion(question, "loaded-test"), /disabled/);
  assert.equal(bodies.length, 2);
});

test("the sidebar opens settings only from a top-level EduPage tab", () => {
  const listeners = [];
  let opened = 0;
  loadBackgroundInternals({}, {}, { listeners, onOpenOptions: () => { opened++; } });
  const message = { type: "ee-open-sidebar-settings" };
  const sender = { id: "test-extension-id", url: "https://school.edupage.org/user/", tab: { id: 1 }, frameId: 0 };
  const send = (from, reply = () => {}) => listeners.some(listener => listener(message, from, reply) === true);
  assert.equal(send({ ...sender, frameId: 1 }), false);
  assert.equal(send({ ...sender, id: "other-extension" }), false);
  assert.equal(send({ ...sender, url: "https://school.edupage.org.example.com/" }), false);
  assert.equal(send({ ...sender, tab: undefined }), false);
  assert.equal(opened, 0);
  assert.equal(send(sender, result => assert.equal(result.ok, true)), true);
  assert.equal(opened, 1);
});

test("automatic filler shortcut is independently registered and routed", () => {
  let command;
  const sent = [];
  loadBackgroundInternals({}, {
    commands: { onCommand: { addListener(fn) { command = fn; } } },
    tabs: { query(_query, callback) { callback([{ id: 7 }]); }, sendMessage(id, message, callback) { sent.push({ id, message }); callback(); } },
  });
  command("fill-loaded-test");
  command("suggest-test-question");
  assert.deepEqual(JSON.parse(JSON.stringify(sent)), [{ id: 7, message: { type: "ee-ai-toggle-loaded-test" } }, { id: 7, message: { type: "ee-ai-suggest-current-question" } }]);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../manifest.json"), "utf8"));
  assert.ok(manifest.commands["fill-loaded-test"]);
});
