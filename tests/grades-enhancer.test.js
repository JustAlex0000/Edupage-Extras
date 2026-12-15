const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Keep this in the same relative order as manifest.json. grades-bootstrap.js
// must remain last because it starts the enhancer after every module has
// attached its API to window.__eeGrades.
const GRADES_SCRIPT_FILES = [
  "grades-enhancer.js",
  "grades-debug.js",
  "grades-badges.js",
  "grades-virtual.js",
  "grades-summary.js",
  "grades-attendance.js",
  "grades-sort-filter.js",
  "grades-export.js",
  "grades-weights.js",
  "grades-bootstrap.js",
];

runTest("grades test modules match manifest load order", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8"));
  const manifestFiles = manifest.content_scripts
    .flatMap((entry) => entry.js || [])
    .filter((file) => /^scripts\/grades-[^/]+\.js$/.test(file))
    .map((file) => path.basename(file));

  assert.deepEqual(manifestFiles, GRADES_SCRIPT_FILES);
});

const gradesEnhancerSource = fs.readFileSync(
  path.join(__dirname, "..", "scripts", "grades-enhancer.js"),
  "utf8",
);
const gradesSortFilterSource = fs.readFileSync(
  path.join(__dirname, "..", "scripts", "grades-sort-filter.js"),
  "utf8",
);

function loadGradesEnhancerInternals() {
  const scriptsDir = path.join(__dirname, "..", "scripts");

  const context = {
    console,
    MouseEvent: class MouseEvent {
      constructor(type, options) {
        this.type = type;
        this.options = options;
      }
    },
    navigator: { language: "en-US" },
    document: {
      readyState: "loading",
      addEventListener() {},
      documentElement: { lang: "en-US" },
    },
  };

  context.window = context;
  context.window.top = context.window;
  context.globalThis = context;
  context.__EE_TEST__ = true;

  const libSource = fs.readFileSync(path.join(scriptsDir, "lib", "ee-common.js"), "utf8");
  const combinedSource = [libSource, ...GRADES_SCRIPT_FILES.map(
    (file) => fs.readFileSync(path.join(scriptsDir, file), "utf8"),
  )].join("\n");

  vm.runInNewContext(combinedSource, context, { filename: path.join(scriptsDir, "grades-enhancer.js") });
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

runTest("percentage averages keep their actual percentage fill and good-grade color", () => {
  const { parseAverage, gradeColor, gradePercentage } = loadGradesEnhancerInternals();
  const average = parseAverage("87 %");

  assert.equal(average, 87);
  assert.equal(gradePercentage(average), 87);
  assert.equal(gradeColor(average), "#558b2f");
});

runTest("one overall average renders on both scales alongside attendance totals", () => {
  const createElement = () => ({
    children: [],
    dataset: {},
    classList: { add() {} },
    setAttribute() {},
    appendChild(child) { this.children.push(child); },
  });
  const window = {
    __eeGrades: {
      t: (key) => key,
      formatAverageDisplay: (value, scale) => scale === "percent" ? `${value}%` : value.toFixed(2),
      createBadgeElement: (_value, textContent) => ({ textContent, setAttribute() {} }),
      attendance: {
        findAttendanceHeaderRow: () => null,
        attendanceTone: () => ({ className: "attendance-tone" }),
        formatPercent: (value) => `${value}%`,
      },
    },
  };
  window.top = window;
  const source = fs.readFileSync(path.join(__dirname, "../scripts/grades-summary.js"), "utf8");
  vm.runInNewContext(source, { window, document: { createElement } });
  const tbody = createElement();
  const table = { querySelector: (selector) => selector === "tbody" ? tbody : null };
  window.__eeGrades.summary.ensureSummaryRow(table, [
    { avg: 90, scale: "percent" }, { avg: 1.5, scale: "grade" },
    { avg: 2.5, scale: "grade" }, { avg: 80, scale: "percent" },
  ], "mixed", {
    attendanceColumns: true,
    attendanceSummary: { absent: 2, total: 20, percent: 10 },
    predictedAttendanceSummary: { absent: 2, total: 40, percent: 5 },
  });
  assert.equal(tbody.children.length, 1);
  const [, averages, ...attendance] = tbody.children[0].children;
  assert.deepEqual(averages.children.map((badge) => badge.textContent), ["1.80", "80%"]);
  assert.deepEqual(attendance.map((cell) => cell.children[0].textContent), ["10%", "2/20", "5%", "2/40"]);

  for (const [subject, expected] of [
    [{ avg: 1, scale: "grade" }, ["1.00", "100%"]],
    [{ avg: 2, scale: "grade" }, ["2.00", "75%"]],
    [{ avg: 0, scale: "percent" }, ["5.00", "0%"]],
    [{ avg: 85, scale: "percent" }, ["1.60", "85%"]],
    [{ avg: 105, scale: "percent" }, ["1.00", "105%"]],
  ]) {
    window.__eeGrades.summary.ensureSummaryRow(table, [subject], "single");
    const averageCell = tbody.children.at(-1).children[1];
    assert.deepEqual(averageCell.children.map((badge) => badge.textContent), expected);
  }
});

runTest("grades bootstrap detects a table inserted after a client-side route change", () => {
  const { nodeContainsGradesTable } = loadGradesEnhancerInternals();
  const table = { matches: (selector) => selector === "table.znamkyTable" };
  const wrapper = {
    matches: () => false,
    querySelector: (selector) => (selector === "table.znamkyTable" ? table : null),
  };

  assert.equal(nodeContainsGradesTable(table), true);
  assert.equal(nodeContainsGradesTable(wrapper), true);
  assert.equal(nodeContainsGradesTable({ matches: () => false, querySelector: () => null }), false);
});

runTest("attendance headers mirror EduPage's sticky scroll transform only", () => {
  const { syncAttendanceHeaderTransform } = loadGradesEnhancerInternals();
  const extensionHeader = { style: { transform: "" } };
  const nativeHeader = { style: { transform: "translateY(50.5px)" } };

  syncAttendanceHeaderTransform(extensionHeader, nativeHeader);
  assert.equal(extensionHeader.style.transform, "translateY(50.5px)");

  nativeHeader.style.transform = "";
  syncAttendanceHeaderTransform(extensionHeader, nativeHeader);
  assert.equal(extensionHeader.style.transform, "");
});

runTest("certificate columns are recognised in every supported grades language", () => {
  const { isCertificateHeader } = loadGradesEnhancerInternals();
  const cell = (text, attendance = false) => ({
    textContent: text,
    classList: { contains: (name) => attendance && name === "ee-attendance-header" },
  });

  assert.equal(isCertificateHeader(cell("Vysvedčenie")), true);
  assert.equal(isCertificateHeader(cell("Vysvědčení")), true);
  assert.equal(isCertificateHeader(cell("Certificate")), true);
  assert.equal(isCertificateHeader(cell("Certificate", true)), false);
});

runTest("virtual grade expansion stops after the first dispatched candidate", () => {
  const { dispatchFirstGradeExpansionClick } = loadGradesEnhancerInternals();
  const calls = [];
  const candidates = [
    { dispatchEvent: () => calls.push("explicit-toggle") },
    { dispatchEvent: () => calls.push("fallback-cell") },
    { dispatchEvent: () => calls.push("fallback-row") },
  ];

  assert.equal(dispatchFirstGradeExpansionClick(candidates), true);
  assert.deepEqual(calls, ["explicit-toggle"]);
});

runTest("virtual grade popovers stay inside the viewport and flip above when needed", () => {
  const { computeVirtualPopoverPosition } = loadGradesEnhancerInternals();

  const nearBottomRight = computeVirtualPopoverPosition(
    { left: 390, top: 710, bottom: 730 },
    { width: 210, height: 240 },
    { width: 400, height: 740 },
  );
  assert.equal(nearBottomRight.left, 182);
  assert.equal(nearBottomRight.top, 466);
  assert.equal(nearBottomRight.maxHeight, 724);

  const nearTop = computeVirtualPopoverPosition(
    { left: 12, top: 20, bottom: 40 },
    { width: 210, height: 240 },
    { width: 400, height: 740 },
  );
  assert.equal(nearTop.left, 12);
  assert.equal(nearTop.top, 44);
});

runTest("numeric averages still use the existing 1-5 grading scale", () => {
  const { parseAverage, gradeColor, gradePercentage } = loadGradesEnhancerInternals();
  const average = parseAverage("2.13");

  assert.equal(average, 2.13);
  assert.equal(gradePercentage(average), 72.88);
  assert.equal(gradeColor(average), "#558b2f");
});

runTest("grades subject search is case- and accent-insensitive", () => {
  const { normalizeGradesSearchText } = loadGradesEnhancerInternals();

  assert.equal(normalizeGradesSearchText("  Slovenský   Jazyk  "), "slovensky jazyk");
  assert.equal(normalizeGradesSearchText("ČESKÝ JAZYK"), "cesky jazyk");
});

runTest("a replacement grades table is detected while internal mutations are suppressed", () => {
  const { hasUnenhancedGradesTable } = loadGradesEnhancerInternals();
  const enhancedTable = {
    nextElementSibling: { classList: { contains: (name) => name === "ee-grades-toolbar-anchor" } },
  };
  const replacementTable = { nextElementSibling: null };

  assert.equal(hasUnenhancedGradesTable([enhancedTable]), false);
  assert.equal(hasUnenhancedGradesTable([replacementTable]), true);
});

runTest("disabling grades sorting restores original order and clears filtering", () => {
  assert.match(gradesEnhancerSource, /gradesSortFilterEnabled = result\[GRADES_SORT_FILTER_KEY\] !== false/);
  assert.match(gradesEnhancerSource, /GE\.sortFilter\.disable\(table\)/);
  assert.match(gradesSortFilterSource, /state\.sortMode = "original"/);
  assert.match(gradesSortFilterSource, /applyFilters\(entries, "", false\)/);
  assert.match(gradesSortFilterSource, /state\.controls\?\.controls\?\.remove\(\)/);
});

runTest("grades sorting supports name, grade count, average quality, and original order", () => {
  const { sortSubjectEntries } = loadGradesEnhancerInternals();
  const entries = [
    { name: "Matematika", gradeCount: 2, average: 2.4, averageScale: "grade", originalIndex: 0 },
    { name: "Anglický jazyk", gradeCount: 5, average: 1.3, averageScale: "grade", originalIndex: 1 },
    { name: "Fyzika", gradeCount: 0, average: Number.NaN, averageScale: null, originalIndex: 2 },
  ];

  assert.deepEqual(
    Array.from(sortSubjectEntries(entries, "subject-asc", "sk"), (entry) => entry.name),
    ["Anglický jazyk", "Fyzika", "Matematika"],
  );
  assert.deepEqual(
    Array.from(sortSubjectEntries(entries, "grades-desc", "sk"), (entry) => entry.name),
    ["Anglický jazyk", "Matematika", "Fyzika"],
  );
  assert.deepEqual(
    Array.from(sortSubjectEntries(entries, "average-best", "sk"), (entry) => entry.name),
    ["Anglický jazyk", "Matematika", "Fyzika"],
  );
  assert.deepEqual(
    Array.from(sortSubjectEntries(entries, "original", "sk"), (entry) => entry.name),
    ["Matematika", "Anglický jazyk", "Fyzika"],
  );
});

runTest("grades sorting leaves EduPage's pre-header rows in their native position", () => {
  const { collectSubjectGroups } = loadGradesEnhancerInternals();
  const parent = {};
  const makeRow = (name, className, hasHeaderCell = false) => ({
    parentNode: parent,
    dataset: { predmetid: name },
    classList: { contains: (value) => value === className },
    querySelector: (selector) => {
      if (selector === ".znPriemerCell") return null;
      if (selector === "th") return hasHeaderCell ? {} : null;
      return { textContent: name };
    },
    querySelectorAll: () => [],
  });
  const firstSubject = makeRow("First", "predmetRow");
  const nativeHeader = makeRow("", "", true);
  const secondSubject = makeRow("Second", "predmetRow");
  const thirdSubject = makeRow("Third", "predmetRow");

  const groups = collectSubjectGroups({ rows: [firstSubject, nativeHeader, secondSubject, thirdSubject] });
  assert.deepEqual(Array.from(groups, (group) => group.name), ["Second", "Third"]);
  assert.equal(groups[0].sortableRegion, groups[1].sortableRegion);
});

runTest("grades controls leave EduPage's header transform under EduPage control", () => {
  assert.doesNotMatch(gradesSortFilterSource, /compensateHeaderForToolbar/);
  assert.doesNotMatch(gradesSortFilterSource, /style\.transform/);
  assert.match(gradesEnhancerSource, /table\.after\(anchor\)/);
  assert.doesNotMatch(gradesEnhancerSource, /znamkyTableHeaderBg/);
});

runTest("percentage averages sort higher values as better", () => {
  const { sortSubjectEntries } = loadGradesEnhancerInternals();
  const entries = [
    { name: "A", gradeCount: 1, average: 71, averageScale: "percent", originalIndex: 0 },
    { name: "B", gradeCount: 1, average: 94, averageScale: "percent", originalIndex: 1 },
  ];

  assert.deepEqual(
    Array.from(sortSubjectEntries(entries, "average-best", "en"), (entry) => entry.name),
    ["B", "A"],
  );
});

runTest("mixed averages sort each scale consistently even when the original rows interleave", () => {
  const { sortSubjectEntries } = loadGradesEnhancerInternals();
  const entries = [
    { name: "Lower mark", average: 3, averageScale: "grade", originalIndex: 0 },
    { name: "Lower percent", average: 80, averageScale: "percent", originalIndex: 1 },
    { name: "Better mark", average: 1, averageScale: "grade", originalIndex: 2 },
    { name: "Higher percent", average: 95, averageScale: "percent", originalIndex: 3 },
    { name: "Missing", average: NaN, originalIndex: 4 },
  ];
  assert.deepEqual(Array.from(sortSubjectEntries(entries, "average-best"), entry => entry.average), [1, 3, 95, 80, NaN]);
  assert.deepEqual(Array.from(sortSubjectEntries(entries, "average-worst"), entry => entry.average), [3, 1, 80, 95, NaN]);
});

runTest("date-only parsing rejects calendar overflow dates", () => {
  const { parseDateOnly, normalizeDateInput } = loadGradesEnhancerInternals();

  assert.equal(parseDateOnly("2026-02-31"), null);
  assert.equal(parseDateOnly("2026-13-01"), null);
  assert.equal(normalizeDateInput("2026-02-31"), "");
  assert.equal(normalizeDateInput("2026-02-28"), "2026-02-28");
});

runTest("attendance headers use the localised Average row, not the first header row", () => {
  const { findAttendanceHeaderRow } = loadGradesEnhancerInternals();
  const eventRow = { cells: [{ textContent: "" }, { textContent: "" }] };
  const englishSummaryRow = { cells: [{ textContent: "Average" }, { textContent: "Certificate" }] };
  const czechSummaryRow = { cells: [{ textContent: "Průměr" }] };

  assert.equal(
    findAttendanceHeaderRow({ rows: [eventRow, englishSummaryRow] }),
    englishSummaryRow,
  );
  assert.equal(
    findAttendanceHeaderRow({ rows: [eventRow, czechSummaryRow] }),
    czechSummaryRow,
  );
});

runTest("grades enhancement does not mutate EduPage's header panel while scrolling", () => {
  assert.doesNotMatch(gradesEnhancerSource, /addEventListener\("scroll",\s*scheduleHeaderSync/);
  assert.doesNotMatch(gradesEnhancerSource, /function\s+syncAllAttendanceHeaderLayouts/);
});

runTest("attendance loading placeholders are visibly different from unavailable placeholders", () => {
  const { buildAttendancePlaceholderState } = loadGradesEnhancerInternals();

  const loading = buildAttendancePlaceholderState("loading");
  const unavailable = buildAttendancePlaceholderState("unavailable");

  assert.equal(loading.text, "...");
  assert.equal(loading.empty, true);
  assert.equal(loading.loading, true);
  assert.match(loading.title, /loading/i);

  assert.equal(unavailable.text, "-");
  assert.equal(unavailable.empty, true);
  assert.equal(unavailable.loading, false);
});

runTest("predicted attendance stays hidden while prediction data is still loading", () => {
  const { shouldRenderPredictedAttendance } = loadGradesEnhancerInternals();

  assert.equal(shouldRenderPredictedAttendance({
    predictionState: "loading",
    predictedPercent: 10,
    predictedTotal: 20,
  }), false);

  assert.equal(shouldRenderPredictedAttendance({
    predictionState: "ready",
    predictedPercent: 10,
    predictedTotal: 20,
  }), true);
});

runTest("overall row layout keeps the notes corner while preserving the first two label columns", () => {
  const { computeSummaryColumnLayout } = loadGradesEnhancerInternals();

  const withNotes = computeSummaryColumnLayout(8);
  assert.equal(withNotes.labelSpan, 2);
  assert.equal(withNotes.trailingSpan, 1);

  const manyGradeCells = computeSummaryColumnLayout(12);
  assert.equal(manyGradeCells.labelSpan, 6);
  assert.equal(manyGradeCells.trailingSpan, 1);
});

// When EduPage shows the term-end Vysvedčenie column, the overall row gains one
// metric cell (its average), so labelSpan must shrink by one to stay aligned —
// otherwise the whole row shifts (the bug the published Vysvedčenie introduced).
runTest("overall row layout reserves a column for the Vysvedčenie average when present", () => {
  const { computeSummaryColumnLayout } = loadGradesEnhancerInternals();

  // 9 columns: Predmet, Známky, Priemer, Vysvedčenie, 4× attendance, Poznámky.
  const withVysvedcenie = computeSummaryColumnLayout(9, true);
  assert.equal(withVysvedcenie.labelSpan, 2, "label still spans only Predmet + Známky");
  assert.equal(withVysvedcenie.trailingSpan, 1, "Poznámky stays the trailing corner");

  // Same column count but treated as no Vysvedčenie would mis-span the label.
  const ignored = computeSummaryColumnLayout(9, false);
  assert.equal(ignored.labelSpan, 3);
});

runTest("current half window keeps the projection end at June 30 in the second halfyear", () => {
  const { resolveCurrentHalfWindow } = loadGradesEnhancerInternals();
  const halfWindow = resolveCurrentHalfWindow({
    currentDate: "2026-05-09",
    yearTurnover: "2025-09-01",
    selectedYear: 2025,
    halves: { "1": "1. Polrok", "2": "2. Polrok" },
    secondHalfOverride: "",
  });

  assert.equal(halfWindow.halfKey, "2");
  assert.equal(halfWindow.halfEndDate, "2026-06-30");
});

runTest("current half window honors a custom second-half projection end date", () => {
  const { resolveCurrentHalfWindow } = loadGradesEnhancerInternals();
  const halfWindow = resolveCurrentHalfWindow({
    currentDate: "2026-05-09",
    yearTurnover: "2025-09-01",
    selectedYear: 2025,
    halves: { "1": "1. Polrok", "2": "2. Polrok" },
    secondHalfOverride: "",
    secondHalfEndOverride: "2026-06-19",
  });

  assert.equal(halfWindow.halfKey, "2");
  assert.equal(halfWindow.halfEndDate, "2026-06-19");
});

runTest("grades view context derives a privacy-safe year and half signature", () => {
  const { buildGradesViewContext } = loadGradesEnhancerInternals();

  const firstHalf = buildGradesViewContext({
    yearCandidates: ["2024/2025"],
    periodCandidates: ["P1", "1. polrok"],
  });
  assert.equal(firstHalf.selectedYear, 2024);
  assert.equal(firstHalf.halfKey, "1");
  assert.equal(firstHalf.signature, "2024:1");

  const opaqueYear = buildGradesViewContext({
    yearCandidates: ["opaque-school-year-id"],
    periodCandidates: ["2. pololetí"],
  });
  assert.equal(opaqueYear.selectedYear, null);
  assert.equal(opaqueYear.halfKey, "2");
  assert.equal(opaqueYear.signature, "current:2");
});

runTest("grades view context reads EduPage's selected filter controls", () => {
  const { readGradesViewContext } = loadGradesEnhancerInternals();
  const controls = {
    znamky_yearid_ns: { value: "opaque-id", selectedOptions: [] },
    znamky_yearid: { value: "another-opaque-id", selectedOptions: [] },
    rokobdobie: { value: "P2", selectedOptions: [{ textContent: "2. polrok" }] },
    nadobdobie: { value: "", selectedOptions: [] },
  };
  const form = {
    querySelector(selector) {
      return controls[selector.match(/name="([^"]+)"/)?.[1]] || null;
    },
  };
  const root = {
    querySelector(selector) {
      return selector === "#edubarSchoolYear select"
        ? { value: "opaque-id", selectedOptions: [{ textContent: "2023/24" }] }
        : null;
    },
  };

  const view = readGradesViewContext(form, root);
  assert.equal(view.selectedYear, 2023);
  assert.equal(view.halfKey, "2");
  assert.equal(view.signature, "2023:2");
});

runTest("selected historical halfyear clamps attendance to the displayed period", () => {
  const { resolveCurrentHalfWindow } = loadGradesEnhancerInternals();
  const halfWindow = resolveCurrentHalfWindow({
    currentDate: "2026-07-15",
    yearTurnover: "2025-09-01",
    selectedYear: 2024,
    selectedHalfKey: "1",
    halves: { "1": "1. Polrok", "2": "2. Polrok" },
    secondHalfOverride: "",
  });

  assert.equal(halfWindow.halfKey, "1");
  assert.equal(halfWindow.startDate, "2024-09-01");
  assert.equal(halfWindow.endDate, "2025-01-31");
  assert.equal(halfWindow.halfEndDate, "2025-01-31");
});

runTest("selected current first half overrides today's second-half inference", () => {
  const { resolveCurrentHalfWindow } = loadGradesEnhancerInternals();
  const halfWindow = resolveCurrentHalfWindow({
    currentDate: "2026-05-09",
    yearTurnover: "2025-09-01",
    selectedYear: 2025,
    selectedHalfKey: "1",
    halves: { "1": "1. Polrok", "2": "2. Polrok" },
    secondHalfOverride: "",
  });

  assert.equal(halfWindow.halfKey, "1");
  assert.equal(halfWindow.endDate, "2026-01-31");
});

runTest("attendance cache isolates periods and replaces the legacy origin entry", () => {
  const { updateAttendanceCache } = loadGradesEnhancerInternals();
  const now = 1_000_000;
  const legacy = {
    "https://school.example": { version: 14, halfKey: "2" },
  };
  const firstHalfStats = {
    version: 16, ownerId: "student-a",
    viewSignature: "2024:1",
    halfKey: "1",
    fetchedAt: now - 1_000,
  };
  const firstUpdate = updateAttendanceCache(
    legacy,
    "https://school.example",
    firstHalfStats,
    undefined,
    now,
  );
  const secondHalfStats = {
    version: 16, ownerId: "student-a",
    viewSignature: "2024:2",
    halfKey: "2",
    fetchedAt: now,
  };
  const secondUpdate = updateAttendanceCache(
    firstUpdate,
    "https://school.example",
    secondHalfStats,
    undefined,
    now,
  );

  assert.equal(firstUpdate["https://school.example"][JSON.stringify(["student-a", "2024:1"])].halfKey, "1");
  assert.equal(firstUpdate["https://school.example"].version, undefined);
  assert.equal(secondUpdate["https://school.example"][JSON.stringify(["student-a", "2024:1"])].halfKey, "1");
  assert.equal(secondUpdate["https://school.example"][JSON.stringify(["student-a", "2024:2"])].halfKey, "2");
});

runTest("attendance cache pruning removes expired views and empty origins", () => {
  const { pruneAttendanceCache } = loadGradesEnhancerInternals();
  const now = 2_000_000;
  const cache = {
    "https://school-a.example": {
      [JSON.stringify(["student-a", "2024:1"])]: { version: 16, ownerId: "student-a", fetchedAt: now - 1_000 },
      [JSON.stringify(["student-a", "2023:2"])]: { version: 16, ownerId: "student-a", fetchedAt: now - (16 * 60 * 1_000) },
    },
    "https://school-b.example": {
      [JSON.stringify(["student-a", "2024:1"])]: { version: 14, fetchedAt: now },
    },
  };

  const pruned = pruneAttendanceCache(cache, now);

  assert.equal(Object.keys(pruned).length, 1);
  assert.equal(pruned["https://school-a.example"][JSON.stringify(["student-a", "2024:1"])].version, 16);
  assert.equal(pruned["https://school-a.example"][JSON.stringify(["student-a", "2023:2"])], undefined);
});

runTest("subject absences can be assigned directly from attendance subject ids", () => {
  const { computeSubjectAbsences, parseSubjectMap } = loadGradesEnhancerInternals();
  const attendancePayload = {
    order: ["student-1"],
    students: {
      "student-1": {
        "2026-05-05": {
          "3": {
            presence: "A",
            subjectid: "42",
            studentabsent_typeid: "n",
          },
        },
      },
    },
  };
  const absenceTypeMap = new Map([
    ["n", { id: "n", et: "N", short: "N", name: "Neospravedlnena absencia" }],
  ]);
  const classbookData = { dates: {} };
  const subjectMap = parseSubjectMap({
    42: { name: "dejepis", short: "DEJ" },
  });
  const halfWindow = {
    startDate: "2026-02-01",
    endDate: "2026-05-31",
    currentDate: "2026-05-07",
    nowMinutes: 24 * 60,
  };

  const entries = computeSubjectAbsences(
    attendancePayload,
    absenceTypeMap,
    classbookData,
    subjectMap,
    halfWindow,
    [],
  );
  const dejepis = entries.get("id:42");

  assert.ok(dejepis);
  assert.equal(dejepis.displayName, "dejepis");
  assert.equal(dejepis.absent, 1);
});

runTest("attendance breakdown keeps official totals and exposes unmatched lessons", () => {
  const { resolveAttendanceBreakdown } = loadGradesEnhancerInternals();
  const renderedSummary = {
    absent: 37,
    total: 348,
    percent: (37 / 348) * 100,
  };
  const officialHalfSummary = {
    absent: 43,
    total: 529,
    percent: (43 / 529) * 100,
  };

  const breakdown = resolveAttendanceBreakdown(renderedSummary, officialHalfSummary, 43);

  assert.equal(breakdown.summary.absent, 43);
  assert.equal(breakdown.summary.total, 529);
  assert.equal(breakdown.unmatched.absent, 6);
  assert.equal(breakdown.unmatched.total, 181);
});

runTest("row matching prefers EduPage subject ids when aliases are missing", () => {
  const { matchSubjectStats } = loadGradesEnhancerInternals();
  const subjectStats = [
    {
      key: "id:42",
      rawId: "42",
      displayName: "",
      shortName: "",
      absent: 1,
      total: 10,
      percent: 10,
      aliases: [],
    },
  ];

  const matched = matchSubjectStats("dejepis", subjectStats, "42");

  assert.ok(matched);
  assert.equal(matched.absent, 1);
  assert.equal(matched.total, 10);
});

runTest("row matching merges exact-id totals with alias-matched absences", () => {
  const { matchSubjectStats } = loadGradesEnhancerInternals();
  const subjectStats = [
    {
      key: "id:34704",
      rawId: "34704",
      displayName: "dejepis",
      shortName: "DEJ",
      absent: 0,
      total: 10,
      percent: 0,
      aliases: ["dejepis", "dej"],
    },
    {
      key: "id:legacy-42",
      rawId: "legacy-42",
      displayName: "dejepis",
      shortName: "DEJ",
      absent: 1,
      total: 0,
      percent: Number.NaN,
      aliases: ["dejepis", "dej"],
    },
  ];

  const matched = matchSubjectStats("dejepis", subjectStats, "34704");

  assert.ok(matched);
  assert.equal(matched.absent, 1);
  assert.equal(matched.total, 10);
});

runTest("attendance-only events stay unmatched instead of pretending to belong to a grades row", () => {
  const { summarizeRenderableAttendance, resolveAttendanceBreakdown } = loadGradesEnhancerInternals();
  const subjects = [
    {
      key: "id:34704",
      rawId: "34704",
      displayName: "dejepis",
      shortName: "DEJ",
      absent: 0,
      total: 10,
      percent: 0,
      aliases: ["dejepis", "dej"],
    },
    {
      key: "id:event-1",
      rawId: "Online nasilie",
      displayName: "Online nasilie",
      shortName: "",
      absent: 6,
      total: 0,
      percent: Number.NaN,
      aliases: ["online nasilie"],
    },
  ];

  const renderedSummary = summarizeRenderableAttendance(subjects);
  const breakdown = resolveAttendanceBreakdown(
    renderedSummary,
    { absent: 6, total: 10, percent: 60 },
    6,
  );

  assert.equal(renderedSummary.absent, 0);
  assert.equal(renderedSummary.total, 10);
  assert.equal(breakdown.unmatched.absent, 6);
});

runTest("projected subject totals extend the denominator while keeping absences fixed", () => {
  const { computeProjectedSubjectTotals, parseSubjectMap, finalizeSubjectStats } = loadGradesEnhancerInternals();
  const classbookData = {
    dates: {
      "2026-02-02": { plan: [{ type: "lesson", subjectid: "42", period: "1" }] },
      "2026-02-04": { plan: [{ type: "lesson", subjectid: "42", period: "2" }] },
      "2026-02-09": { plan: [{ type: "lesson", subjectid: "42", period: "1" }] },
      "2026-02-11": { plan: [{ type: "lesson", subjectid: "42", period: "2" }] },
    },
  };
  const subjectMap = parseSubjectMap({
    42: { name: "dejepis", short: "DEJ" },
  });
  const halfWindow = {
    startDate: "2026-02-01",
    endDate: "2026-02-11",
    currentDate: "2026-02-11",
    halfEndDate: "2026-02-18",
    nowMinutes: 24 * 60,
  };
  const absentEntries = new Map([[
    "id:42",
    {
      key: "id:42",
      rawId: "42",
      displayName: "dejepis",
      shortName: "DEJ",
      absent: 1,
      total: 0,
      aliases: new Set(["dejepis", "dej"]),
    },
  ]]);
  const totalEntries = new Map([[
    "id:42",
    {
      key: "id:42",
      rawId: "42",
      displayName: "dejepis",
      shortName: "DEJ",
      absent: 0,
      total: 4,
      aliases: new Set(["dejepis", "dej"]),
    },
  ]]);

  const projectedTotals = computeProjectedSubjectTotals(classbookData, subjectMap, halfWindow);
  const subjects = finalizeSubjectStats(absentEntries, totalEntries, projectedTotals);
  const dejepis = subjects.find((entry) => entry.rawId === "42");

  assert.ok(dejepis);
  assert.equal(dejepis.total, 4);
  assert.equal(dejepis.predictedTotal, 6);
  assert.equal(Number(dejepis.predictedPercent.toFixed(2)), 16.67);
});

runTest("grade title overrides preserve the date details and replace only the title", () => {
  const { parseGradeTitleSegments, buildGradeOriginalTitleHtml } = loadGradesEnhancerInternals();
  const original = "<b>Písomná odpoveď</b><br>Dátum známky: 12.02.2026";

  const parsed = parseGradeTitleSegments(original);
  const rebuilt = buildGradeOriginalTitleHtml("Esej", parsed.detailHtml);

  assert.equal(parsed.title, "Písomná odpoveď");
  assert.equal(parsed.detailHtml, "Dátum známky: 12.02.2026");
  assert.equal(rebuilt, "<b>Esej</b><br>Dátum známky: 12.02.2026");
});

runTest("grade title overrides escape user-entered markup", () => {
  const { buildGradeOriginalTitleHtml } = loadGradesEnhancerInternals();

  assert.equal(
    buildGradeOriginalTitleHtml("<img src=x onerror=alert(1)>", "Dátum známky: 12.02.2026"),
    "<b>&lt;img src=x onerror=alert(1)&gt;</b><br>Dátum známky: 12.02.2026",
  );
});

runTest("grade title override keys stay stable for the same subject, date, grade, column, and default title", () => {
  const { buildGradeTitleOverrideKey } = loadGradesEnhancerInternals();

  const key = buildGradeTitleOverrideKey("34704", "12.02.2026", "2", 3, "Písomná odpoveď");

  assert.equal(key, "34704|12.02.2026|2|3|Písomná odpoveď");
});

runTest("primary grades table scoring prefers the table with subject rows over a header-only clone", () => {
  const { gradeTableRowCount } = loadGradesEnhancerInternals();

  const headerOnlyTable = {
    querySelectorAll(selector) {
      return selector === "tr.predmetRow" ? [] : [];
    },
  };
  const fullTable = {
    querySelectorAll(selector) {
      return selector === "tr.predmetRow" ? [{}, {}, {}] : [];
    },
  };

  assert.equal(gradeTableRowCount(headerOnlyTable), 0);
  assert.equal(gradeTableRowCount(fullTable), 3);
});

// Regression: adding a virtual grade WORSE than the current average must move
// the projection UP toward the new grade, never below the existing average.
// The previous formula tried to re-derive the average from per-cell parsing
// and would silently undercount, producing nonsense like:
//   existing average 2.08, add virtual 3 (weight 1) -> projection 2.00.
// The new formula trusts EduPage's average weighted by grade count.

runTest("projectAverageWithVirtualGrades pulls projection toward the new grade, never past the existing average", () => {
  const { projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  // Five existing grades averaging 2.08; add one virtual 3 with weight 1.
  // Correct: (2.08*5 + 3*1) / 6 = 2.2333...
  const projected = projectAverageWithVirtualGrades(2.08, 5, [{ value: 3, weight: 1 }]);
  assert.ok(projected > 2.08, `projection ${projected} must be > existing 2.08`);
  assert.ok(projected < 3, `projection ${projected} must be < new grade 3`);
  assert.equal(Number(projected.toFixed(4)), 2.2333);
});

runTest("projectAverageWithVirtualGrades pulls projection down for a better virtual grade", () => {
  const { projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  // Existing average 3.0 across 4 grades, add virtual 1 weight 2.
  // (3*4 + 1*2) / 6 = 14/6 = 2.3333
  const projected = projectAverageWithVirtualGrades(3.0, 4, [{ value: 1, weight: 2 }]);
  assert.ok(projected < 3.0, `projection ${projected} must be < existing 3.0`);
  assert.ok(projected > 1.0, `projection ${projected} must be > new grade 1.0`);
  assert.equal(Number(projected.toFixed(4)), 2.3333);
});

runTest("projectAverageWithVirtualGrades blends existing average and virtual grade by the given mass", () => {
  const { projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  // Mass = 1 collapses the existing average to a single weight-1 anchor, so
  // adding one weight-1 grade gives a plain mean of the two values. The
  // wrapper in grades-enhancer (resolveExistingMassForRow) is the one that
  // promotes a zero-cell row to mass 1 before calling this function; the
  // projection function itself stays a pure (avg, mass, virtuals) blender.
  assert.equal(projectAverageWithVirtualGrades(2.0, 1, [{ value: 4, weight: 1 }]), 3.0);
  // Doubling the mass means the existing average dominates twice as much.
  assert.equal(projectAverageWithVirtualGrades(2.0, 2, [{ value: 4, weight: 1 }]), 8 / 3);
});

runTest("projectAverageWithVirtualGrades returns null when there are no virtual grades", () => {
  const { projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  assert.equal(projectAverageWithVirtualGrades(2.5, 4, []), null);
  assert.equal(projectAverageWithVirtualGrades(2.5, 4, null), null);
});

runTest("projectAverageWithVirtualGrades returns null when the existing average is not a finite number", () => {
  const { projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  assert.equal(projectAverageWithVirtualGrades(Number.NaN, 4, [{ value: 1, weight: 1 }]), null);
  assert.equal(projectAverageWithVirtualGrades(undefined, 4, [{ value: 1, weight: 1 }]), null);
});

runTest("calcWeightedAvg handles single-grade arrays and zero-weight edge cases", () => {
  const { calcWeightedAvg } = loadGradesEnhancerInternals();

  assert.equal(calcWeightedAvg([{ value: 2, weight: 1 }]), 2);
  assert.equal(calcWeightedAvg([{ value: 1, weight: 1 }, { value: 5, weight: 1 }]), 3);
  assert.equal(calcWeightedAvg([{ value: 2, weight: 3 }, { value: 4, weight: 1 }]), 2.5);
  assert.ok(Number.isNaN(calcWeightedAvg([])));
  assert.ok(Number.isNaN(calcWeightedAvg([{ value: 2, weight: 0 }])));
});

// Regression: the projection must respect EduPage's per-grade weights. With
// 8 visible grades averaging 2.08, where 5 carry weight 2 and 3 carry weight 1
// (total mass 13), adding a virtual 5 with weight 2 must land at 2.47 — not
// 2.66 (the broken count-based result). parseGradeWeight is the helper that
// has to extract weights out of EduPage's "Váha"/"Váha udalosti" tooltips for
// projectAverageWithVirtualGrades to receive the right mass.

runTest("parseGradeWeight reads the canonical Slovak/Czech/English/German weight labels", () => {
  const { parseGradeWeight } = loadGradesEnhancerInternals();

  assert.equal(parseGradeWeight("Téma: Vektory\nDátum známky: 04.06.2026\nVáha: 2"), 2);
  assert.equal(parseGradeWeight("Váha: 1.5"), 1.5);
  assert.equal(parseGradeWeight("Vaha: 3"), 3);
  assert.equal(parseGradeWeight("Váhy: 2"), 2);
  assert.equal(parseGradeWeight("Weight: 4"), 4);
  assert.equal(parseGradeWeight("Gewicht: 2"), 2);
});

runTest("parseGradeWeight handles the longer 'Váha udalosti: Nx' tooltip variant", () => {
  const { parseGradeWeight } = loadGradesEnhancerInternals();

  // This is the variant in the user's screenshot — the previous regex
  // required ":" immediately after "Váha", so this fell back to 1 and the
  // projection used the wrong mass.
  assert.equal(parseGradeWeight("Téma: Test\nVáha udalosti: 2x"), 2);
  assert.equal(parseGradeWeight("Váha udalosti: 3x"), 3);
  assert.equal(parseGradeWeight("Vaha udalosti = 2"), 2);
});

runTest("parseGradeWeight returns null when no weight label is present", () => {
  const { parseGradeWeight } = loadGradesEnhancerInternals();

  assert.equal(parseGradeWeight(""), null);
  assert.equal(parseGradeWeight(null), null);
  assert.equal(parseGradeWeight(undefined), null);
  assert.equal(parseGradeWeight("Téma: Vektory\nDátum známky: 04.06.2026"), null);
  // "Známky" (grades) starts with "z", not "v", so must not be mistaken for "Váha".
  assert.equal(parseGradeWeight("Známky: 2"), null);
});

runTest("parseGradeWeight reproduces the 2.08 -> 2.47 projection from the screenshot", () => {
  const { parseGradeWeight, projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  // Eight grades visible in the row: five with "Váha udalosti: 2x" tooltips,
  // three with plain "Váha: 1". The sum of parsed weights is the existing
  // mass that the projection formula expects.
  const tooltips = [
    "Téma: Test 1\nVáha udalosti: 2x",
    "Téma: Test 2\nVáha udalosti: 2x",
    "Téma: Test 3\nVáha udalosti: 2x",
    "Téma: Test 4\nVáha udalosti: 2x",
    "Téma: Test 5\nVáha udalosti: 2x",
    "Téma: Krátka odpoveď\nVáha: 1",
    "Téma: Krátka odpoveď\nVáha: 1",
    "Téma: Krátka odpoveď\nVáha: 1",
  ];
  const mass = tooltips.reduce((sum, tip) => sum + (parseGradeWeight(tip) || 1), 0);
  assert.equal(mass, 13, "five weight-2 grades plus three weight-1 grades sum to mass 13");

  const projected = projectAverageWithVirtualGrades(2.08, mass, [{ value: 5, weight: 2 }]);
  assert.equal(
    Number(projected.toFixed(2)),
    2.47,
    "projection must match the user's external weighted-average calculator",
  );
});

// Regression for the user's screenshot: EduPage puts the weight on the
// CATEGORY SUB-ROW label ("Váha udalosti: 2×"), not on each grade cell's
// tooltip. readExistingGradeMass must walk sibling sub-rows and multiply
// their cell count by the sub-row weight, so the projection uses the real
// mass (13) instead of the cell count (8).
//
// Builds a minimal mock that satisfies the DOM surface readExistingGradeMass
// actually touches: tagName/classList/dataset on rows, nextElementSibling
// chaining, querySelectorAll for "span.tips" and "tr", a textContent that
// includes the weight label, and a getAttribute fallthrough on cells.

function makeMockGradeCell(value) {
  const znamka = {
    textContent: String(value),
    parentElement: null,
  };
  const tip = {
    tagName: "SPAN",
    classList: { contains: (cls) => cls === "tips" },
    matches: (sel) => sel === "span.tips",
    querySelector: (sel) => (sel === ".znZnamka" ? znamka : null),
    querySelectorAll: () => [],
    getAttribute: () => "",
  };
  return tip;
}

function makeMockSubRow({ labelText, gradeValues }) {
  const cells = (gradeValues || []).map(makeMockGradeCell);
  return {
    tagName: "TR",
    classList: { contains: () => false },
    dataset: {},
    textContent: labelText,
    nextElementSibling: null,
    querySelectorAll: (sel) => (sel === "span.tips" ? cells : []),
    querySelector: () => null,
    getAttribute: () => "",
  };
}

function makeMockPredmetRow(subRows) {
  // Chain sub-rows via nextElementSibling so findSubjectSubRows walks them.
  for (let i = 0; i < subRows.length; i += 1) {
    subRows[i].nextElementSibling = subRows[i + 1] || null;
  }
  return {
    tagName: "TR",
    classList: { contains: (cls) => cls === "predmetRow" },
    dataset: { predmetid: "5" },
    nextElementSibling: subRows[0] || null,
    // Empty for sub-row layout: cells live in the sibling sub-rows.
    querySelectorAll: (sel) => (sel === "tr" ? [] : []),
    querySelector: () => null,
    textContent: "",
  };
}

runTest("readExistingGradeMass uses sub-row weight labels (5×weight2 + 3×weight1 = mass 13)", () => {
  const { readExistingGradeMass, projectAverageWithVirtualGrades } = loadGradesEnhancerInternals();

  // Matches the user's screenshot exactly: ústna sub-row labeled
  // "Váha udalosti: 2×" with 5 grade cells, písomná sub-row with no weight
  // label and 3 cells.
  const ustna = makeMockSubRow({
    labelText: "ústna odpoveď\nVáha udalosti: 2×",
    gradeValues: ["1-", "2", "3", "2", "3"],
  });
  const pisomna = makeMockSubRow({
    labelText: "písomná odpoveď",
    gradeValues: ["1", "1", "2"],
  });
  const predmetRow = makeMockPredmetRow([ustna, pisomna]);

  const info = readExistingGradeMass(predmetRow);
  assert.equal(info.cellCount, 8);
  assert.equal(info.totalWeight, 13, "5 cells × weight 2 + 3 cells × weight 1");
  assert.equal(info.weightsParsed, 5, "the five ústna cells got an explicit weight from the sub-row label");

  // Now the end-to-end projection matches the user's external calculator.
  const projected = projectAverageWithVirtualGrades(2.08, info.totalWeight, [{ value: 5, weight: 2 }]);
  assert.equal(Number(projected.toFixed(2)), 2.47);
});

runTest("readExistingGradeMass falls back to per-cell tooltips when no sub-rows have grades", () => {
  const { readExistingGradeMass } = loadGradesEnhancerInternals();

  // Build a predmetRow with cells directly inside it (no sub-rows). Each
  // cell's tooltip carries "Váha: 2" so we can verify the per-cell fallback
  // still works for layouts that don't use category sub-rows.
  function makeCellWithTooltip(value, tooltip) {
    const cell = makeMockGradeCell(value);
    cell.getAttribute = (name) => (name === "original-title" ? tooltip : "");
    return cell;
  }
  const cells = [
    makeCellWithTooltip("1", "Téma: T1\nVáha: 2"),
    makeCellWithTooltip("2", "Téma: T2\nVáha: 2"),
    makeCellWithTooltip("3", "Téma: T3"),
  ];
  const predmetRow = {
    tagName: "TR",
    classList: { contains: (cls) => cls === "predmetRow" },
    dataset: { predmetid: "9" },
    nextElementSibling: null,
    querySelectorAll: (sel) => (sel === "span.tips" ? cells : sel === "tr" ? [] : []),
    querySelector: () => null,
    textContent: "",
  };

  const info = readExistingGradeMass(predmetRow);
  assert.equal(info.cellCount, 3);
  assert.equal(info.totalWeight, 5, "2 + 2 + 1 (default) = 5");
  assert.equal(info.weightsParsed, 2, "two cells exposed an explicit weight in their tooltip");
});

// Regression for the real EduPage DOM: the category sub-rows ("udalostRow")
// share the parent's data-predmetid. The old walker treated any sibling with
// data-predmetid as the next subject and broke out immediately, so weights
// were silently lost and the projection fell back to a plain cell count.
runTest("readExistingGradeMass walks udalostRow siblings that share the parent predmetid", () => {
  const { readExistingGradeMass } = loadGradesEnhancerInternals();

  const predmetid = "34780";
  const ustna = makeMockSubRow({
    labelText: "Ústna odpoveď:\nVáha udalosti: 2×",
    gradeValues: ["1-", "2", "2", "3"],
  });
  ustna.dataset = { predmetid };
  ustna.classList = { contains: (cls) => cls === "udalostRow" };
  const pisomna = makeMockSubRow({
    labelText: "Písomná odpoveď:",
    gradeValues: ["1", "1", "2"],
  });
  pisomna.dataset = { predmetid };
  pisomna.classList = { contains: (cls) => cls === "udalostRow" };
  const predmetRow = makeMockPredmetRow([ustna, pisomna]);
  predmetRow.dataset = { predmetid };

  const info = readExistingGradeMass(predmetRow);
  assert.equal(info.cellCount, 7, "4 ústna + 3 písomná");
  assert.equal(info.totalWeight, 11, "4 × weight 2 + 3 × weight 1");
  assert.equal(info.weightsParsed, 4, "all four ústna cells inherit the explicit sub-row weight");
});

// And confirm the walker still bails when the NEXT sibling really is a
// different subject (different data-predmetid), so we don't accidentally bleed
// into the row below.
runTest("readExistingGradeMass stops at a sibling whose data-predmetid differs", () => {
  const { readExistingGradeMass } = loadGradesEnhancerInternals();

  const ustna = makeMockSubRow({
    labelText: "Ústna odpoveď:\nVáha udalosti: 2×",
    gradeValues: ["2", "3"],
  });
  ustna.dataset = { predmetid: "100" };
  ustna.classList = { contains: (cls) => cls === "udalostRow" };
  const nextSubject = makeMockSubRow({
    labelText: "should not be counted",
    gradeValues: ["5", "5", "5", "5"],
  });
  nextSubject.dataset = { predmetid: "200" };
  const predmetRow = makeMockPredmetRow([ustna, nextSubject]);
  predmetRow.dataset = { predmetid: "100" };

  const info = readExistingGradeMass(predmetRow);
  assert.equal(info.cellCount, 2, "only the ústna sub-row of the current subject is counted");
  assert.equal(info.totalWeight, 4, "2 cells × weight 2");
});

// The structured-weight path: instead of parsing "Váha udalosti: N×" labels,
// read each grade's weight from the znamky blob (vsetkyUdalosti.edupage[].p_vaha,
// stored ×20) joined to grades by udalostid, summed per subject.
runTest("buildGradeWeightModel sums p_vaha per subject (÷20) and joins by udalostid", () => {
  const { buildGradeWeightModel } = loadGradesEnhancerInternals();

  const events = [
    { UdalostID: "1", PredmetID: "100", p_vaha: 20 }, // weight 1
    { UdalostID: "2", PredmetID: "100", p_vaha: 40 }, // weight 2
    { UdalostID: "3", PredmetID: "200", p_vaha: 10 }, // weight 0.5
  ];
  const grades = [
    { predmetid: "100", udalostid: "1" },
    { predmetid: "100", udalostid: "2" },
    { predmetid: "100", udalostid: "2" }, // a second grade on the weight-2 event
    { predmetid: "200", udalostid: "3" },
    { predmetid: "200", udalostid: "999" }, // unknown event → not counted
  ];

  const model = buildGradeWeightModel(grades, events);
  assert.equal(model.get("100").mass, 5, "1 + 2 + 2");
  assert.equal(model.get("100").count, 3);
  assert.equal(model.get("200").mass, 0.5, "only the grade whose event resolved");
  assert.equal(model.get("200").count, 1);
});

runTest("buildGradeWeightModel returns null when no grade joins to a weight", () => {
  const { buildGradeWeightModel } = loadGradesEnhancerInternals();
  assert.equal(
    buildGradeWeightModel([{ predmetid: "1", udalostid: "x" }], [{ UdalostID: "y", p_vaha: 20 }]),
    null,
  );
  assert.equal(buildGradeWeightModel(null, []), null);
});

// Regression: resolveOfficialHalfSummary previously included `distant` lessons
// (school activities, trips) in the denominator, producing a smaller absence %
// than the school reports. The correct formula is absent / (present + absent),
// matching computeHalfStats in attendance-enhancer.js and the school's own report.
runTest("resolveOfficialHalfSummary excludes distant lessons from the absence % denominator", () => {
  const { resolveOfficialHalfSummary } = loadGradesEnhancerInternals();

  const attendanceInfo = {
    payload: { order: ["student-1"], students: { "student-1": {} } },
    halfStats: {
      "student-1": {
        "1": { present: 80, distant: 10, absent: 20 },
      },
    },
  };
  const halfWindow = { halfKey: "1" };

  const summary = resolveOfficialHalfSummary(attendanceInfo, halfWindow);

  assert.ok(summary !== null, "should return a summary when data exists");
  assert.equal(summary.absent, 20);
  assert.equal(summary.total, 100, "total must be present + absent = 100, not 110 with distant");
  // 20 / 100 = 20 %, matching school report. Old (broken) value was 18.18 % (20/110).
  assert.equal(summary.percent, 20);
});

runTest("resolveOfficialHalfSummary returns null when only distant lessons exist", () => {
  const { resolveOfficialHalfSummary } = loadGradesEnhancerInternals();

  const attendanceInfo = {
    payload: { order: ["student-1"], students: { "student-1": {} } },
    halfStats: {
      "student-1": {
        "1": { present: 0, distant: 40, absent: 0 },
      },
    },
  };

  // present + absent = 0, so there is no attendance data to show a % for.
  const summary = resolveOfficialHalfSummary(attendanceInfo, { halfKey: "1" });
  assert.equal(summary, null);
});

// Regression for #41 (mirrors #22 in attendance-enhancer.js): a parent
// account's attendance payload has one entry per child. Picking order[0] /
// the first student key unconditionally showed the wrong child's absences
// next to whichever child's grades table was actually open.
runTest("resolveOfficialHalfSummary skips rather than guesses on a multi-child payload", () => {
  const { resolveOfficialHalfSummary } = loadGradesEnhancerInternals();

  const attendanceInfo = {
    payload: { order: ["child-a", "child-b"], students: { "child-a": {}, "child-b": {} } },
    halfStats: {
      "child-a": { "1": { present: 80, distant: 0, absent: 20 } },
      "child-b": { "1": { present: 95, distant: 0, absent: 5 } },
    },
  };

  const summary = resolveOfficialHalfSummary(attendanceInfo, { halfKey: "1" });
  assert.equal(summary, null, "must not guess a child's absences when more than one is present");
});

runTest("resolveUnambiguousStudentId picks the sole student and rejects multi-student payloads", () => {
  const { resolveUnambiguousStudentId } = loadGradesEnhancerInternals();

  assert.equal(
    resolveUnambiguousStudentId({ order: ["only-child"], students: { "only-child": {} } }),
    "only-child",
  );
  assert.equal(
    resolveUnambiguousStudentId({ order: [], students: { "only-child": {} } }),
    "only-child",
    "falls back to the sole students key when order is empty",
  );
  assert.equal(
    resolveUnambiguousStudentId({ order: ["a", "b"], students: { a: {}, b: {} } }),
    "",
  );
  assert.equal(resolveUnambiguousStudentId(undefined), "");
});

// Regression for #49: virtual grades / mass overrides were stored as a flat
// { [predmetid]: ... } map with no origin scoping, so the same numeric
// predmetid from two different schools (same browser profile) collided.
runTest("migrateFlatMapToByOrigin nests a legacy flat virtual-grades map under the current origin", () => {
  const { migrateFlatMapToByOrigin } = loadGradesEnhancerInternals();

  // Legacy shape: values are arrays of virtual grade entries.
  const legacy = { "101": [{ grade: 1 }], "102": [{ grade: 2 }] };
  const migrated = migrateFlatMapToByOrigin(legacy, "https://school-a.edupage.org", Array.isArray);

  // JSON comparison, not assert.deepEqual: `migrated` is a plain object
  // literal created inside the vm sandbox, a different realm than this
  // test file's Object — deepEqual (strict) treats that as not equal even
  // when structurally identical.
  assert.equal(JSON.stringify(migrated), JSON.stringify({ "https://school-a.edupage.org": legacy }));
});

runTest("migrateFlatMapToByOrigin nests a legacy flat mass-overrides map under the current origin", () => {
  const { migrateFlatMapToByOrigin } = loadGradesEnhancerInternals();

  // Legacy shape: values are plain numbers (the mass).
  const legacy = { "101": 13, "102": 20 };
  const migrated = migrateFlatMapToByOrigin(legacy, "https://school-a.edupage.org", (v) => typeof v === "number");

  assert.equal(JSON.stringify(migrated), JSON.stringify({ "https://school-a.edupage.org": legacy }));
});

runTest("migrateFlatMapToByOrigin scopes legacy grade title strings to the current school", () => {
  const { migrateFlatMapToByOrigin } = loadGradesEnhancerInternals();
  const legacy = { "101|12.02.2026|2|3|Test": "Essay" };
  const origin = "https://school-a.edupage.org";
  const migrated = migrateFlatMapToByOrigin(legacy, origin, (value) => typeof value === "string");

  assert.equal(JSON.stringify(migrated), JSON.stringify({ [origin]: legacy }));
});

runTest("legacy flat maps are detected for persistent origin migration", () => {
  const { isLegacyFlatMap } = loadGradesEnhancerInternals();

  assert.equal(isLegacyFlatMap({ gradeKey: "Essay" }, (value) => typeof value === "string"), true);
  assert.equal(isLegacyFlatMap({ 101: [{ value: 2, weight: 1 }] }, Array.isArray), true);
  assert.equal(isLegacyFlatMap({ 101: 8 }, (value) => typeof value === "number"), true);
  assert.equal(
    isLegacyFlatMap(
      { "https://school-a.edupage.org": { gradeKey: "Essay" } },
      (value) => typeof value === "string",
    ),
    false,
  );
});

runTest("migrateFlatMapToByOrigin leaves an already-byOrigin map untouched", () => {
  const { migrateFlatMapToByOrigin } = loadGradesEnhancerInternals();

  const byOrigin = {
    "https://school-a.edupage.org": { "101": [{ grade: 1 }] },
    "https://school-b.edupage.org": { "101": [{ grade: 5 }] },
  };
  const migrated = migrateFlatMapToByOrigin(byOrigin, "https://school-a.edupage.org", Array.isArray);

  assert.deepEqual(migrated, byOrigin, "must not re-wrap or lose the other origin's data");
});

runTest("migrateFlatMapToByOrigin handles empty/missing input", () => {
  const { migrateFlatMapToByOrigin } = loadGradesEnhancerInternals();

  assert.equal(JSON.stringify(migrateFlatMapToByOrigin(undefined, "https://school-a.edupage.org", Array.isArray)), "{}");
  assert.equal(JSON.stringify(migrateFlatMapToByOrigin({}, "https://school-a.edupage.org", Array.isArray)), "{}");
});
