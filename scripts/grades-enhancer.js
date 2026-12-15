/**
 * grades-enhancer.js
 *
 * Core of the /znamky/ grades table enhancer: shared state, storage
 * plumbing, generic average/date helpers, injected CSS, and the render loop
 * (enhanceGradesTable) that wires together the feature modules loaded after
 * this file — grades-debug.js, grades-badges.js, grades-virtual.js,
 * grades-summary.js, grades-attendance.js, grades-sort-filter.js,
 * grades-export.js. Each of those
 * is its own top-level IIFE, so they can't see this file's functions
 * directly; instead every module publishes its public functions onto a
 * shared `GE` namespace (window.__eeGrades). grades-bootstrap.js (loaded
 * last, once every module has attached itself to GE) actually calls init().
 */

(function () {
  "use strict";

  if (window.top !== window) return;

  const GE = (window.__eeGrades = window.__eeGrades || {});

  const STYLE_ID = "ee-grades-enhancer-style";
  const AVERAGE_RENDER_SIGNATURE_ATTR = "data-ee-average-render-signature";
  const GRADE_BADGES_KEY = "gradeBadgesEnabled";
  const GRADE_TITLE_OVERRIDES_KEY = "eeGradeTitleOverrides";
  const GRADES_ATTENDANCE_KEY = "gradesAttendanceStatsEnabled";
  const GRADES_ATTENDANCE_DEBUG_KEY = "gradesAttendanceDebugEnabled";
  const HALFYEAR_START_KEY = "eeHalfyearStartDate";
  const HALFYEAR_END_KEY = "eeSecondHalfEndDate";
  const GRADES_SORT_FILTER_KEY = "eeGradesSortFilterEnabled";
  const GRADES_EXPORT_KEY = "eeGradesExportEnabled";
  const GRADES_WEIGHTS_KEY = "eeGradesWeightsEnabled";
  const VIRTUAL_GRADES_KEY = "eeVirtualGrades";
  const EXISTING_MASS_OVERRIDES_KEY = "eeVirtualGradeExistingMassOverrides";
  let gradeBadgesEnabled = false;
  let gradesSortFilterEnabled = true;
  let gradesExportEnabled = false;
  let gradesWeightsEnabled = false;
  let observerTimer = null;
  let ignoreMutationsUntil = 0;
  let attendanceLoadToken = 0;
  let attendanceContextTable = null;
  let gradesToolbarDock = null;

  // Mutable state shared with the other grades-*.js modules (each is its own
  // IIFE and can't see this file's local `let`s), addressed as GE.state.*.
  GE.state = {
    gradeTitleOverrides: {},
    gradeTitleOverridesByOrigin: {},
    virtualGradesData: {},
    existingMassOverrides: {},
    virtualGradesByOrigin: {},
    existingMassOverridesByOrigin: {},
    gradesAttendanceDebugEnabled: false,
    halfyearStartOverride: "",
    halfyearEndOverride: "",
    attendanceStatsCache: null,
    gradesAttendanceEnabled: true,
    storageReady: false,
    gradesView: { selectedYear: null, halfKey: "", signature: "current:current" },
  };

    function t(key, substitutions) {
      try {
        return EE.getMessage(key, substitutions) || key;
      } catch (error) {
        return key;
      }
    }
    function numberValue(value) {
      const number = Number(value);
      return Number.isFinite(number) ? number : 0;
    }
    function parseAverage(text) {
      if (!text) return Number.NaN;
      const match = text.trim().match(/^(\d+(?:[.,]\d+)?)/);
      return match ? Number.parseFloat(match[1].replace(",", ".")) : Number.NaN;
    }
    function detectAverageScale(rawText, avg) {
      if (!Number.isFinite(avg)) return null;
      if (/%/.test(String(rawText || ""))) return "percent";
      return avg > 5 ? "percent" : "grade";
    }
    function gradeColor(avg, scale = null) {
      const resolvedScale = scale || (avg > 5 ? "percent" : "grade");
      if (resolvedScale === "percent") {
        if (Number.isNaN(avg)) return "#888";
        if (avg >= 90) return "#2e7d32";
        if (avg >= 75) return "#558b2f";
        if (avg >= 60) return "#f57f17";
        if (avg >= 40) return "#e65100";
        return "#c62828";
      }

      if (Number.isNaN(avg)) return "#888";
      if (avg <= 1.5) return "#2e7d32";
      if (avg <= 2.5) return "#558b2f";
      if (avg <= 3.5) return "#f57f17";
      if (avg <= 4.5) return "#e65100";
      return "#c62828";
    }
    function normalizeDateInput(value) {
      const text = String(value || "");
      return parseDateOnly(text) ? text : "";
    }
    function gradePercentage(avg, scale = null) {
      const resolvedScale = scale || (avg > 5 ? "percent" : "grade");
      if (resolvedScale === "percent") {
        return Math.max(0, Math.min(100, avg));
      }

      return Math.max(4, Math.min(100, ((5 - avg) / 4) * 96 + 4));
    }
    function formatAverageDisplay(value, scale) {
      if (!Number.isFinite(value)) return "-";
      if (scale === "percent") {
        const formatter = new Intl.NumberFormat(document.documentElement.lang || navigator.language || "en-US", {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        });
        return `${formatter.format(value)} %`;
      }

      return value.toFixed(2);
    }
    function createBadgeElement(avg, displayText, { largeValue = false, scale = "grade" } = {}) {
      if (Number.isNaN(avg)) return null;

      const badge = document.createElement("div");
      badge.className = "ee-avg-badge";
      badge.style.setProperty("--avg-color", gradeColor(avg, scale));
      badge.style.setProperty("--avg-pct", `${gradePercentage(avg, scale).toFixed(1)}%`);

      const value = document.createElement("span");
      value.className = "ee-avg-value";
      if (largeValue) {
        value.classList.add("ee-avg-value-large");
      }
      value.textContent = displayText;

      const track = document.createElement("div");
      track.className = "ee-avg-bar-track";

      const fill = document.createElement("div");
      fill.className = "ee-avg-bar-fill";
      track.appendChild(fill);

      badge.appendChild(value);
      badge.appendChild(track);
      return badge;
    }
    function decodeHtmlEntities(value) {
      return String(value || "")
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, "\"")
        .replace(/&#39;/g, "'");
    }
    function stripHtmlTags(value) {
      return decodeHtmlEntities(String(value || "").replace(/<[^>]+>/g, " "));
    }
    function normalizeWhitespace(value) {
      return String(value || "").replace(/\s+/g, " ").trim();
    }
    function parseDateOnly(value) {
      return EE.parseDateOnly(value);
    }
    function formatDateISO(date) {
      return EE.formatDate(date);
    }
    function timeToMinutes(value) {
      const match = /^(\d{2}):(\d{2})/.exec(String(value || ""));
      if (!match) return Number.NaN;
      return Number.parseInt(match[1], 10) * 60 + Number.parseInt(match[2], 10);
    }
    function storageGet(keys) {
      return new Promise((resolve, reject) => {
        try {
          chrome.storage.local.get(keys, (result) => {
            if (chrome.runtime.lastError) { reject(new Error(chrome.runtime.lastError.message)); return; }
            resolve(result);
          });
        } catch (error) {
          reject(error);
        }
      });
    }
    function storageSet(value) {
      return new Promise((resolve, reject) => {
        try {
          chrome.storage.local.set(value, () => {
            if (chrome.runtime.lastError) { reject(new Error(chrome.runtime.lastError.message)); return; }
            resolve();
          });
        } catch (error) {
          reject(error);
        }
      });
    }
    function markInternalMutation(durationMs = 300) {
      ignoreMutationsUntil = Math.max(ignoreMutationsUntil, Date.now() + durationMs);
    }
    function currentOrigin() {
      return window.location.origin;
    }
    function parseSchoolYearStart(candidates) {
      for (const candidate of candidates || []) {
        const text = String(candidate || "").trim();
        const rangeMatch = text.match(/\b(20\d{2})\s*(?:\/|–|—|-)\s*(20)?(\d{2})\b/);
        const endYear = rangeMatch
          ? Number(rangeMatch[2] ? `${rangeMatch[2]}${rangeMatch[3]}` : `20${rangeMatch[3]}`)
          : null;
        if (rangeMatch && endYear === Number(rangeMatch[1]) + 1) {
          return Number(rangeMatch[1]);
        }

        const yearMatch = text.match(/^20\d{2}$/);
        if (yearMatch) return Number(yearMatch[0]);
      }
      return null;
    }
    function parseGradesHalfKey(candidates) {
      for (const candidate of candidates || []) {
        const text = String(candidate || "").trim();
        const tokenMatch = text.match(/^(?:P|V|KL)?([12])$/i);
        if (tokenMatch) return tokenMatch[1];

        const labelMatch = text.match(/\b([12])\s*\.\s*(?:polrok|pololet[ií]|half)/i);
        if (labelMatch) return labelMatch[1];
      }
      return "";
    }
    function buildGradesViewContext({ yearCandidates = [], periodCandidates = [] } = {}) {
      const selectedYear = parseSchoolYearStart(yearCandidates);
      const halfKey = parseGradesHalfKey(periodCandidates);
      return {
        selectedYear,
        halfKey,
        signature: `${selectedYear || "current"}:${halfKey || "current"}`,
      };
    }
    function readGradesViewContext(
      form = document.querySelector("form.zteFilterForm"),
      root = document,
    ) {
      const readControl = (scope, selector) => {
        const control = scope?.querySelector?.(selector);
        if (!control) return [];
        const selectedLabel = control.selectedOptions?.[0]?.textContent || "";
        return [control.value, selectedLabel];
      };

      return buildGradesViewContext({
        yearCandidates: [
          ...readControl(root, "#edubarSchoolYear select"),
          ...readControl(form, "[name=\"znamky_yearid_ns\"]"),
          ...readControl(form, "[name=\"znamky_yearid\"]"),
        ],
        periodCandidates: [
          ...readControl(form, "[name=\"rokobdobie\"]"),
          ...readControl(form, "[name=\"nadobdobie\"]"),
        ],
      });
    }

    // One-time migration for #49: virtual grades / mass overrides used to be
    // stored as a flat { [predmetid]: ... } map with no origin scoping. Detect
    // the legacy shape by value type (legacy values are arrays/numbers; the
    // new byOrigin map's values are always per-origin objects) and nest it
    // under the current origin so existing saved data isn't lost.
    function isLegacyFlatMap(stored, isLegacyValue) {
      return Boolean(
        stored
        && typeof stored === "object"
        && Object.values(stored).some((value) => isLegacyValue(value)),
      );
    }
    function migrateFlatMapToByOrigin(stored, origin, isLegacyValue) {
      if (!stored || typeof stored !== "object") return {};
      return isLegacyFlatMap(stored, isLegacyValue) ? { [origin]: stored } : stored;
    }
    function getGradesTables() {
      return Array.from(document.querySelectorAll("table.znamkyTable"));
    }
    function gradeTableRowCount(table) {
      return table?.querySelectorAll ? table.querySelectorAll("tr.predmetRow").length : 0;
    }
    function getPrimaryGradesTable() {
      const tables = getGradesTables();
      if (tables.length <= 1) {
        return tables[0] || null;
      }

      return tables.reduce((bestTable, currentTable) => {
        const bestScore = bestTable ? gradeTableRowCount(bestTable) : -1;
        const currentScore = gradeTableRowCount(currentTable);
        return currentScore > bestScore ? currentTable : bestTable;
      }, null);
    }
    function hasUnenhancedGradesTable(tables = getGradesTables()) {
      return tables.some((table) => !table?.nextElementSibling?.classList?.contains("ee-grades-toolbar-anchor"));
    }
    function ensureGradesToolbar(table) {
      if (!table?.parentElement) return null;
      const next = table.nextElementSibling;
      if (next?.classList?.contains("ee-grades-toolbar-anchor")) return next.firstElementChild;

      const anchor = document.createElement("div");
      anchor.className = "ee-grades-toolbar-anchor";
      const toolbar = document.createElement("div");
      toolbar.className = "ee-grades-toolbar";
      toolbar.setAttribute("role", "group");
      toolbar.setAttribute("aria-label", t("gradesTableTools"));
      anchor.appendChild(toolbar);
      // Space above the table invalidates EduPage’s cached header position.
      table.after(anchor);
      return toolbar;
    }
    function isGradesToolbarDockRoute() {
      return /^\/znamky(?:\/|$)/i.test(window.location.pathname);
    }
    function syncGradesToolbarDock(table) {
      const anchor = table?.nextElementSibling;
      document.querySelectorAll(".ee-grades-toolbar-anchor").forEach((candidate) => {
        if (candidate !== anchor || !candidate.firstElementChild?.childElementCount) candidate.remove();
      });
      const canDock = anchor?.isConnected && anchor.classList.contains("ee-grades-toolbar-anchor")
        && isGradesToolbarDockRoute() && typeof ResizeObserver === "function";
      if (canDock && gradesToolbarDock?.anchor === anchor && gradesToolbarDock.table === table) return;

      if (gradesToolbarDock) {
        const oldAnchor = gradesToolbarDock.anchor;
        gradesToolbarDock.observer.disconnect();
        gradesToolbarDock.events.abort();
        oldAnchor.classList.remove("ee-grades-toolbar-pinned");
        oldAnchor.style.removeProperty("--ee-grades-toolbar-left");
        oldAnchor.style.removeProperty("--ee-grades-toolbar-width");
        oldAnchor.style.removeProperty("--ee-grades-toolbar-height");
        gradesToolbarDock = null;
      }
      if (!canDock) return;

      const toolbar = anchor.firstElementChild;
      let lastLeft;
      let lastWidth;
      function alignToolbar() {
        const { left, right } = anchor.getBoundingClientRect();
        const viewportWidth = document.documentElement.clientWidth;
        const visibleLeft = Math.max(0, left);
        const visibleWidth = Math.max(0, Math.min(viewportWidth, right) - visibleLeft);
        if (visibleLeft === lastLeft && visibleWidth === lastWidth) return;
        lastLeft = visibleLeft;
        lastWidth = visibleWidth;
        anchor.style.setProperty("--ee-grades-toolbar-left", `${visibleLeft}px`);
        anchor.style.setProperty("--ee-grades-toolbar-width", `${visibleWidth}px`);
        anchor.classList.toggle("ee-grades-toolbar-pinned", visibleWidth > 0);
      }
      function updateToolbarLayout() {
        alignToolbar();
        if (lastWidth > 0) {
          anchor.style.setProperty("--ee-grades-toolbar-height", `${toolbar.getBoundingClientRect().height}px`);
        }
      }
      const observer = new ResizeObserver(updateToolbarLayout);
      const events = new AbortController();
      gradesToolbarDock = { anchor, table, observer, events };
      updateToolbarLayout();
      observer.observe(anchor);
      observer.observe(toolbar, { box: "border-box" });
      window.addEventListener("resize", updateToolbarLayout, { signal: events.signal });
      window.addEventListener("scroll", alignToolbar, { capture: true, passive: true, signal: events.signal });
    }
    function injectStyles() {
      if (document.getElementById(STYLE_ID)) return;

      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        :is(.ee-grade-weights, .ee-grades-export-actions) > summary { list-style: none; box-sizing: border-box; }
        :is(.ee-grade-weights, .ee-grades-export-actions) > summary::-webkit-details-marker { display: none; }
        :is(.ee-grade-weights, .ee-grades-export-actions) > summary::after {
          content: "";
          width: 6px;
          height: 6px;
          border: solid currentColor;
          border-width: 0 1.5px 1.5px 0;
          margin-inline-start: 4px;
          transform: translateY(-2px) rotate(45deg);
        }
        :is(.ee-grade-weights, .ee-grades-export-actions)[open] > summary::after {
          transform: translateY(2px) rotate(225deg);
        }
        .ee-grade-weights-panel {
          position: absolute; inset-inline-end: 0; inset-block-end: calc(100% + 4px); z-index: 10000;
          width: min(360px, 100%, calc(100vw - 40px));
          max-height: min(460px, 65vh, var(--ee-grade-weights-space, 100vh)); overflow: auto;
          padding: 12px; box-sizing: border-box; border-radius: 4px;
          border: 1px solid var(--ee-grades-toolbar-border);
          background: var(--ee-card-bg, Canvas); color: var(--ee-text, CanvasText);
          box-shadow: 0 3px 8px color-mix(in srgb, CanvasText 12%, transparent);
          text-align: start; white-space: normal; font-size: 13px;
        }
        .ee-grade-weights-panel-below { inset-block-start: calc(100% + 4px); inset-block-end: auto; }
        .ee-grade-weights-panel .ee-grades-select { width: 100%; max-width: none; }
        .ee-grade-weights-panel h4 { margin: 16px 0 4px; color: var(--ee-text-muted, inherit); font-size: 11px; }
        .ee-grade-weights-panel dl { margin: 10px 0 0; }
        .ee-grade-weights-panel dl > div { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px; padding: 9px 0; }
        .ee-grade-weights-panel dl > div + div { border-top: 1px solid var(--ee-border, ButtonBorder); }
        .ee-grade-weights-panel dt { overflow-wrap: anywhere; }
        .ee-grade-weights-panel dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--ee-link, LinkText); }
        .ee-avg-badge {
          display: inline-flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 3px;
          min-width: 52px;
        }

        .ee-avg-value {
          color: var(--avg-color);
          font-size: 14px;
          font-weight: bold;
          line-height: 1;
          transition: color 0.2s;
        }

        .ee-avg-value-large {
          font-size: 17px;
        }

        .ee-avg-bar-track {
          width: 100%;
          height: 4px;
          background: #e0e0e0;
          border-radius: 2px;
          overflow: hidden;
        }

        .ee-avg-bar-fill {
          height: 100%;
          width: var(--avg-pct);
          background: var(--avg-color);
          border-radius: 2px;
          transition: width 0.4s ease;
        }

        tr.ee-overall-row td {
          background-color: #f0f7ff !important;
          border-top: 2px solid #3e83b8 !important;
          font-size: 13px;
          padding: 8px 10px !important;
        }

        tr.ee-overall-row .ee-overall-label {
          color: #1565c0;
          font-size: 13px;
          font-weight: bold;
        }

        .ee-overall-meta {
          display: block;
          color: #777;
          font-size: 10px;
          line-height: 1.1;
        }

        table.znamkyTable th.ee-attendance-header,
        table.znamkyTable td.ee-attendance-cell {
          min-width: 78px !important;
          text-align: center !important;
          vertical-align: middle !important;
          white-space: nowrap;
        }

        table.znamkyTable td.ee-attendance-total-cell {
          min-width: 88px !important;
        }

        .ee-attendance-stat {
          display: inline-block;
          font-size: 12px;
          font-weight: bold;
          line-height: 1.1;
        }

        .ee-attendance-tone-good {
          color: #2e7d32;
        }

        .ee-attendance-tone-warn {
          color: #f57f17;
        }

        .ee-attendance-tone-danger {
          color: #c62828;
        }

        .ee-attendance-total {
          color: #263238;
        }

        .ee-attendance-empty {
          color: #78909c;
          font-size: 11px;
          font-weight: normal;
        }

        .ee-attendance-loading {
          letter-spacing: 0.08em;
          animation: eeAttendancePulse 1.15s ease-in-out infinite;
        }

        @keyframes eeAttendancePulse {
          0%, 100% {
            opacity: 0.45;
          }
          50% {
            opacity: 1;
          }
        }

        table.znamkyTable tr.predmetRow:hover .ee-avg-value {
          text-decoration: underline dotted;
        }

        table.znamkyTable th:last-of-type,
        table.znamkyTable .znPriemerCell {
          min-width: 64px !important;
        }

        tr.ee-overall-row .ee-overall-value-cell {
          padding: 8px 10px !important;
          text-align: right !important;
        }

        tr.ee-overall-row .ee-overall-attendance-cell {
          padding: 8px 10px !important;
          text-align: center !important;
        }

        tr.ee-overall-row .ee-avg-badge {
          margin-left: auto;
        }

        tr.ee-overall-row .ee-overall-dual-scale > .ee-avg-badge {
          display: flex;
          width: max-content;
        }

        tr.ee-overall-row .ee-overall-dual-scale > .ee-avg-badge + .ee-avg-badge {
          margin-top: 6px;
        }

        tr.ee-overall-row .ee-overall-dual-scale > .ee-avg-badge:first-child .ee-avg-bar-track {
          display: none;
        }

        .ee-grades-toolbar-anchor {
          --ee-grades-toolbar-background: var(--ee-card-bg, #f3f5f7);
          --ee-grades-toolbar-border: var(--ee-border, #c8d2dc);
          --ee-grades-toolbar-text: var(--ee-text, #263238);
          --ee-grades-toolbar-muted: var(--ee-text-muted, #455a64);
          --ee-grades-toolbar-control: var(--ee-card-bg-bright, #fff);
          --ee-grades-toolbar-highlight: var(--ee-card-hover, #e1edf6);
          --ee-grades-toolbar-accent: var(--ee-link, #205d8b);
        }

        .ee-grades-toolbar {
          position: relative;
          display: flex;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 8px;
          margin: 0;
          padding: 8px;
          background: var(--ee-grades-toolbar-background);
          border: 1px solid var(--ee-grades-toolbar-border);
          border-radius: 0;
          box-sizing: border-box;
          color: var(--ee-grades-toolbar-text);
          font: inherit;
          font-size: 13px;
        }

        table.znamkyTable:has(+ .ee-grades-toolbar-pinned) {
          margin-block-end: 0;
        }

        /* Reserve room for the fixed toolbar without painting a second bar. */
        .ee-grades-toolbar-pinned {
          block-size: var(--ee-grades-toolbar-height, 0px);
        }

        .ee-grades-toolbar-pinned > .ee-grades-toolbar {
          position: fixed;
          z-index: 100;
          left: var(--ee-grades-toolbar-left);
          width: var(--ee-grades-toolbar-width);
          bottom: 0;
          padding-bottom: max(8px, env(safe-area-inset-bottom));
        }

        .ee-grades-toolbar-pinned .ee-grade-weights-panel {
          inset-block-start: auto;
          inset-block-end: calc(100% + 4px);
          max-height: min(460px, 65vh, calc(100dvh - var(--ee-grades-toolbar-height) - 16px));
        }

        .ee-grades-sort-filter {
          display: flex;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 8px;
          flex: 1 1 520px;
        }

        .ee-grades-export-formats {
          position: absolute;
          inset-block-start: calc(100% + 4px);
          inset-inline-end: 0;
          z-index: 10000;
          box-sizing: border-box;
          width: min(185px, 100%);
          max-height: calc(100dvh - var(--ee-grades-toolbar-height, 0px) - 12px);
          overflow: auto;
          padding: 4px;
          background: var(--ee-grades-toolbar-control);
          border: 1px solid var(--ee-grades-toolbar-border);
          border-radius: 4px;
        }

        .ee-grades-toolbar-pinned .ee-grades-export-formats {
          inset-block: auto calc(100% + 4px);
        }

        .ee-grades-export-formats button,
        html.ee-dark .ee-grades-toolbar .ee-grades-export-formats button {
          display: block;
          width: 100%;
          min-height: 44px;
          padding: 6px 10px;
          border: 0;
          border-radius: 2px;
          background: var(--ee-grades-toolbar-control) !important;
          color: var(--ee-grades-toolbar-text) !important;
          cursor: pointer;
          font: inherit;
          text-align: start;
        }

        .ee-grades-export-formats button:hover,
        .ee-grades-export-formats button:focus-visible,
        html.ee-dark .ee-grades-toolbar .ee-grades-export-formats button:is(:hover, :focus-visible) {
          background: var(--ee-grades-toolbar-highlight) !important;
        }

        .ee-grades-control {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 152px;
        }

        .ee-grades-control-label {
          color: var(--ee-grades-toolbar-muted);
          font-size: 12px;
          font-weight: 600;
          line-height: 1.2;
        }

        .ee-grades-search,
        .ee-grades-select {
          min-height: 44px;
          padding: 8px 10px;
          border: 1px solid #90a4ae;
          border-radius: 4px;
          background: #fff;
          box-sizing: border-box;
          color: #263238;
          font: inherit;
        }

        .ee-grades-search {
          width: min(240px, 100%);
        }

        .ee-grades-search::placeholder {
          color: #546e7a;
          opacity: 1;
        }

        .ee-grades-select {
          max-width: 240px;
        }

        .ee-grades-check {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
          padding: 0 4px;
          cursor: pointer;
          font-weight: bold;
        }

        .ee-grades-check input {
          width: 18px;
          height: 18px;
          margin: 0;
          accent-color: var(--ee-grades-toolbar-accent);
        }

        .ee-grades-filter-status {
          align-self: center;
          color: var(--ee-grades-toolbar-muted);
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }

        .ee-grades-search:focus-visible,
        .ee-grades-select:focus-visible,
        .ee-grades-check input:focus-visible,
        .ee-grades-export-btn:focus-visible,
        .ee-grades-export-formats button:focus-visible {
          outline: 2px solid var(--ee-grades-toolbar-accent);
          outline-offset: 2px;
        }

        tr.ee-subject-filtered {
          display: none !important;
        }

        .ee-grades-export-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 44px;
          padding: 8px 12px;
          background: var(--ee-grades-toolbar-control);
          border: 1px solid var(--ee-grades-toolbar-border);
          border-radius: 4px;
          color: var(--ee-grades-toolbar-text);
          font: inherit;
          font-weight: 600;
          cursor: pointer;
        }

        .ee-grades-export-btn:hover,
        .ee-grades-toolbar details[open] > .ee-grades-export-btn {
          background: var(--ee-grades-toolbar-highlight);
          border-color: var(--ee-grades-toolbar-accent);
          color: var(--ee-grades-toolbar-accent);
        }

        html.ee-dark .ee-grades-search,
        html.ee-dark .ee-grades-select {
          background: var(--ee-card-bg-bright);
          border-color: var(--ee-border);
          color: var(--ee-text);
        }

        html.ee-dark .ee-grades-search::placeholder {
          color: var(--ee-text-muted);
        }

        @media (max-width: 700px) {
          .ee-grades-sort-filter {
            flex-basis: 100%;
          }

          .ee-grades-export-actions {
            margin-inline-start: auto;
          }

          .ee-grades-control {
            flex: 1 1 135px;
            min-width: 0;
          }

          .ee-grades-search,
          .ee-grades-select {
            width: 100%;
            max-width: none;
          }
        }

        html.ee-dark .ee-avg-bar-track {
          background-color: var(--ee-border) !important;
        }

        html.ee-dark tr.ee-overall-row td {
          background-color: var(--ee-card-bg-bright) !important;
          border-top-color: var(--ee-link) !important;
          color: var(--ee-text) !important;
        }

        html.ee-dark tr.ee-overall-row .ee-overall-label {
          color: var(--ee-link) !important;
        }

        html.ee-dark .ee-overall-meta {
          color: var(--ee-text-muted) !important;
        }

        html.ee-dark .ee-attendance-total {
          color: var(--ee-text) !important;
        }

        html.ee-dark .ee-attendance-empty {
          color: var(--ee-text-muted) !important;
        }

        html.ee-dark .ee-attendance-tone-good {
          color: var(--ee-link) !important;
        }

        html.ee-dark .ee-attendance-tone-warn {
          color: var(--ee-warning) !important;
        }

        html.ee-dark .ee-attendance-tone-danger {
          color: var(--ee-danger) !important;
        }

        .ee-vg-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          margin-left: 5px;
          background: #e8f0fe;
          border: 1.5px solid #3e83b8;
          border-radius: 5px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          color: #1565c0;
          vertical-align: middle;
          padding: 0;
          line-height: 1;
          transition: background 0.15s, color 0.15s, box-shadow 0.15s;
          flex-shrink: 0;
        }

        .ee-vg-btn:hover {
          background: #3e83b8;
          color: #fff;
          box-shadow: 0 1px 5px rgba(62, 131, 184, 0.45);
        }

        .ee-vg-btn.ee-vg-btn-active {
          background: #3e83b8;
          color: #fff;
          box-shadow: 0 1px 4px rgba(62, 131, 184, 0.35);
        }

        .ee-vg-btn:focus-visible,
        .ee-vg-add-btn:focus-visible {
          outline: 2px solid var(--ee-link, #205d8b);
          outline-offset: 2px;
        }

        .ee-vg-projected {
          display: flex;
          align-items: center;
          gap: 3px;
          margin-top: 3px;
        }

        .ee-vg-arrow {
          font-size: 10px;
          color: #888;
          flex-shrink: 0;
        }

        .ee-vg-popover {
          position: fixed;
          z-index: 99999;
          box-sizing: border-box;
          background: #fff;
          border: 1px solid #d0d0d0;
          border-radius: 4px;
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
          padding: 12px;
          min-width: min(210px, calc(100vw - 16px));
          max-width: min(290px, calc(100vw - 16px));
          overflow-y: auto;
        }

        .ee-vg-popover-header {
          font-size: 13px;
          font-weight: bold;
          color: #1565c0;
          margin-bottom: 8px;
          padding-bottom: 6px;
          border-bottom: 1px solid #e0e0e0;
        }

        .ee-vg-list {
          margin-bottom: 8px;
          min-height: 20px;
        }

        .ee-vg-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 2px 0;
          font-size: 12px;
          gap: 4px;
        }

        .ee-vg-item-label {
          flex: 1;
          color: #444;
        }

        .ee-vg-empty {
          font-size: 11px;
          color: #999;
          font-style: italic;
        }

        .ee-vg-remove {
          background: transparent;
          border: none;
          cursor: pointer;
          color: #c62828;
          font-size: 15px;
          padding: 0 2px;
          line-height: 1;
          flex-shrink: 0;
        }

        .ee-vg-remove:hover {
          color: #e53935;
        }

        .ee-vg-projection-row {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 0;
          border-top: 1px solid #e8e8e8;
          margin-bottom: 8px;
        }

        .ee-vg-mass-line {
          font-size: 10px;
          color: #888;
          margin: -4px 0 8px;
          cursor: help;
        }

        html.ee-dark .ee-vg-mass-line {
          color: var(--ee-text-muted);
        }

        .ee-vg-mass-box {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: #555;
          margin: -2px 0 6px;
        }

        .ee-vg-mass-label {
          flex: 1;
        }

        .ee-vg-mass-input {
          flex: 0 0 56px;
          font-size: 11px;
          padding: 2px 4px;
        }

        .ee-vg-mass-reset {
          background: transparent;
          border: 1px solid #ccc;
          border-radius: 3px;
          color: #777;
          font-size: 10px;
          padding: 1px 6px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .ee-vg-mass-reset:hover {
          background: #f0f0f0;
          color: #333;
        }

        .ee-vg-mass-hint {
          font-size: 10px;
          color: #999;
          line-height: 1.3;
          margin: -4px 0 8px;
          font-style: italic;
        }

        html.ee-dark .ee-vg-mass-box {
          color: var(--ee-text-muted);
        }

        html.ee-dark .ee-vg-mass-reset {
          border-color: var(--ee-border);
          color: var(--ee-text-muted);
        }

        html.ee-dark .ee-vg-mass-reset:hover {
          background: var(--ee-card-hover);
          color: var(--ee-text);
        }

        html.ee-dark .ee-vg-mass-hint {
          color: var(--ee-text-muted);
        }

        .ee-vg-proj-label {
          font-size: 11px;
          color: #666;
          white-space: nowrap;
        }

        .ee-vg-form {
          display: grid;
          gap: 8px;
          grid-template-columns: minmax(0, 1fr) minmax(64px, .7fr) auto;
          align-items: end;
          padding-top: 8px;
          border-top: 1px solid #e0e0e0;
        }

        .ee-vg-field {
          display: grid;
          gap: 4px;
          min-width: 0;
          font-size: 12px;
          font-weight: 600;
        }

        .ee-vg-weight-field {
          text-transform: capitalize;
        }

        .ee-vg-input {
          box-sizing: border-box;
          width: 100%;
          min-height: 36px;
          border: 1px solid #ccc;
          border-radius: 4px;
          padding: 4px 6px;
          font-size: 12px;
          min-width: 0;
        }

        .ee-vg-input:focus {
          outline: 2px solid var(--ee-link, #205d8b);
          outline-offset: 1px;
        }

        .ee-vg-add-btn {
          background: #246899;
          color: #fff;
          border: none;
          border-radius: 4px;
          min-height: 36px;
          padding: 4px 10px;
          font-size: 12px;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .ee-vg-add-btn:hover {
          background: #174e76;
        }

        html.ee-dark .ee-vg-popover .ee-vg-form > .ee-vg-add-btn {
          background: var(--ee-link) !important;
          border-color: var(--ee-link) !important;
          color: var(--ee-page-bg) !important;
        }

        html.ee-dark .ee-vg-popover .ee-vg-form > .ee-vg-add-btn:hover {
          background: color-mix(in srgb, var(--ee-link) 85%, var(--ee-page-bg)) !important;
        }

        html.ee-dark .ee-vg-btn {
          background: rgba(62, 131, 184, 0.15);
          border-color: var(--ee-link);
          color: var(--ee-link);
        }

        html.ee-dark .ee-vg-btn:hover,
        html.ee-dark .ee-vg-btn.ee-vg-btn-active {
          background: var(--ee-link);
          color: #fff;
        }

        html.ee-dark .ee-vg-arrow {
          color: var(--ee-text-muted);
        }

        html.ee-dark .ee-vg-popover {
          background: var(--ee-card-bg-bright);
          border-color: var(--ee-border);
          color: var(--ee-text);
        }

        html.ee-dark .ee-vg-popover-header {
          color: var(--ee-link);
          border-bottom-color: var(--ee-border);
        }

        html.ee-dark .ee-vg-item-label {
          color: var(--ee-text);
        }

        html.ee-dark .ee-vg-empty {
          color: var(--ee-text-muted);
        }

        html.ee-dark .ee-vg-remove {
          color: var(--ee-danger);
        }

        html.ee-dark .ee-vg-projection-row {
          border-top-color: var(--ee-border);
        }

        html.ee-dark .ee-vg-proj-label {
          color: var(--ee-text-muted);
        }

        html.ee-dark .ee-vg-form {
          border-top-color: var(--ee-border);
        }

        html.ee-dark .ee-vg-input {
          background: var(--ee-card-bg);
          border-color: var(--ee-border);
          color: var(--ee-text);
        }

        .ee-vg-reset-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          margin-left: 5px;
          background: #fce8e8;
          border: 1.5px solid #e57373;
          border-radius: 5px;
          cursor: pointer;
          font-size: 12px;
          color: #c62828;
          vertical-align: middle;
          padding: 0;
          line-height: 1;
          transition: background 0.15s, color 0.15s, box-shadow 0.15s;
        }

        .ee-vg-reset-btn:hover {
          background: #c62828;
          color: #fff;
          border-color: #c62828;
          box-shadow: 0 1px 5px rgba(198, 40, 40, 0.45);
        }

        .ee-vg-reset-btn:disabled {
          background: transparent;
          border-color: #ddd;
          color: #ccc;
          cursor: default;
          pointer-events: none;
          box-shadow: none;
        }

        html.ee-dark .ee-vg-reset-btn {
          background: rgba(198, 40, 40, 0.15);
          border-color: var(--ee-danger);
          color: var(--ee-danger);
        }

        html.ee-dark .ee-vg-reset-btn:hover {
          background: var(--ee-danger);
          color: #fff;
        }

        html.ee-dark .ee-vg-reset-btn:disabled {
          background: transparent;
          border-color: var(--ee-border);
          color: var(--ee-text-muted);
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    }

    function enhanceGradesTable() {
      const tables = getGradesTables();
      const table = getPrimaryGradesTable();
      if (!table || tables.length === 0) {
        GE.weights.clear();
        syncGradesToolbarDock(null);
        return;
      }

      const nextGradesView = readGradesViewContext();
      if (nextGradesView.signature !== GE.state.gradesView.signature || table !== attendanceContextTable) {
        GE.state.attendanceStatsCache = null;
        GE.attendance.resetForGradesView();
      }
      attendanceContextTable = table;
      GE.state.gradesView = nextGradesView;

      markInternalMutation();
      injectStyles();
      GE.weights.render(table, gradesWeightsEnabled);
      tables.forEach((gradesTable) => GE.badges.applyStoredGradeTitles(gradesTable));
      if (gradesSortFilterEnabled) {
        GE.sortFilter.ensureControls(table);
      } else {
        GE.sortFilter.disable(table);
      }
      if (gradesExportEnabled) {
        GE.gradesExport.ensureCsvExportButton(table);
      } else {
        document.querySelectorAll(".ee-grades-export-actions").forEach((actions) => actions.remove());
      }
      syncGradesToolbarDock(table);

      if (GE.state.gradesAttendanceEnabled) {
        tables.forEach((gradesTable) => GE.attendance.ensureAttendanceColumns(gradesTable));
      } else {
        tables.forEach((gradesTable) => GE.attendance.clearSubjectAttendance(gradesTable));
      }

      if (gradeBadgesEnabled) {
        const averages = GE.badges.collectAverages(table);
        const averageSignature = GE.badges.buildAverageRenderSignature(averages);
        const summarySignature = GE.summary.buildSummaryRenderSignature(
          averageSignature,
          GE.state.gradesAttendanceEnabled,
          null,
          null,
          GE.state.gradesAttendanceEnabled ? "loading" : "unavailable",
          GE.state.gradesAttendanceEnabled ? "loading" : "unavailable",
        );
        if (
          table.getAttribute(AVERAGE_RENDER_SIGNATURE_ATTR) !== averageSignature
          || table.querySelector("tr.ee-overall-row")?.dataset.eeSignature !== summarySignature
        ) {
          GE.summary.ensureSummaryRow(
            table,
            averages,
            summarySignature,
            {
              attendanceColumns: GE.state.gradesAttendanceEnabled,
              attendanceSummary: null,
              attendanceState: GE.state.gradesAttendanceEnabled ? "loading" : "unavailable",
              predictionState: GE.state.gradesAttendanceEnabled ? "loading" : "unavailable",
            },
          );
          table.setAttribute(AVERAGE_RENDER_SIGNATURE_ATTR, averageSignature);
        }
        GE.virtual.ensureVirtualGradeButtons(table);
      } else {
        GE.badges.restoreAverageCells(table);
      }

      if (!GE.state.gradesAttendanceEnabled) {
        tables.forEach((gradesTable) => GE.attendance.clearSubjectAttendance(gradesTable));
        return;
      }

      const loadToken = ++attendanceLoadToken;
      tables.forEach((gradesTable) => GE.attendance.populateAttendancePlaceholders(
        gradesTable,
        t("gradesAttendanceStillLoading"),
        { loading: true },
      ));
      GE.attendance.loadBaseSubjectAttendanceStats()
        .then((data) => {
          if (!GE.state.gradesAttendanceEnabled || loadToken !== attendanceLoadToken) return;

          const liveTable = getPrimaryGradesTable();
          if (!liveTable) return;

          GE.attendance.renderSubjectAttendance(liveTable, data);

          getGradesTables()
            .filter((gradesTable) => gradesTable !== liveTable)
            .forEach((gradesTable) => GE.attendance.ensureAttendanceColumns(gradesTable));

          if (gradeBadgesEnabled) {
            const liveAverages = GE.badges.collectAverages(liveTable);
            const liveAverageSignature = GE.badges.buildAverageRenderSignature(liveAverages);
            const attendanceSummary = data.attendanceSummary || GE.attendance.summarizeAttendance(data.subjects);
            GE.summary.ensureSummaryRow(
              liveTable,
              liveAverages,
              GE.summary.buildSummaryRenderSignature(
                liveAverageSignature,
                true,
                data.attendanceBreakdown || attendanceSummary,
                data.predictedAttendanceSummary || null,
                "ready",
                data.predictionState || "ready",
              ),
              {
                attendanceColumns: true,
                attendanceSummary,
                predictedAttendanceSummary: data.predictedAttendanceSummary || null,
                attendanceBreakdown: data.attendanceBreakdown || null,
                predictionState: data.predictionState || "ready",
              },
            );
            liveTable.setAttribute(AVERAGE_RENDER_SIGNATURE_ATTR, liveAverageSignature);
          }

          if (data.predictionState === "ready") {
            return;
          }

          GE.attendance.loadSubjectAttendanceStats()
            .then((finalData) => {
              if (!GE.state.gradesAttendanceEnabled || loadToken !== attendanceLoadToken) return;
              const latestTable = getPrimaryGradesTable();
              if (!latestTable) return;

              GE.attendance.renderSubjectAttendance(latestTable, finalData);

              if (gradeBadgesEnabled) {
                const latestAverages = GE.badges.collectAverages(latestTable);
                const latestAverageSignature = GE.badges.buildAverageRenderSignature(latestAverages);
                const latestAttendanceSummary = finalData.attendanceSummary || GE.attendance.summarizeAttendance(finalData.subjects);
                GE.summary.ensureSummaryRow(
                  latestTable,
                  latestAverages,
                  GE.summary.buildSummaryRenderSignature(
                    latestAverageSignature,
                    true,
                    finalData.attendanceBreakdown || latestAttendanceSummary,
                    finalData.predictedAttendanceSummary || null,
                    "ready",
                    finalData.predictionState || "ready",
                  ),
                  {
                    attendanceColumns: true,
                    attendanceSummary: latestAttendanceSummary,
                    predictedAttendanceSummary: finalData.predictedAttendanceSummary || null,
                    attendanceBreakdown: finalData.attendanceBreakdown || null,
                    predictionState: finalData.predictionState || "ready",
                  },
                );
                latestTable.setAttribute(AVERAGE_RENDER_SIGNATURE_ATTR, latestAverageSignature);
              }
            })
            .catch(() => {
              if (!GE.state.gradesAttendanceEnabled || loadToken !== attendanceLoadToken) return;
              const latestTable = getPrimaryGradesTable();
              if (!latestTable) return;
              const unavailableData = {
                ...data,
                predictionState: "unavailable",
              };
              GE.attendance.renderSubjectAttendance(latestTable, unavailableData);
              if (gradeBadgesEnabled) {
                const latestAverages = GE.badges.collectAverages(latestTable);
                const latestAverageSignature = GE.badges.buildAverageRenderSignature(latestAverages);
                const latestAttendanceSummary = unavailableData.attendanceSummary || GE.attendance.summarizeAttendance(unavailableData.subjects);
                GE.summary.ensureSummaryRow(
                  latestTable,
                  latestAverages,
                  GE.summary.buildSummaryRenderSignature(
                    latestAverageSignature,
                    true,
                    unavailableData.attendanceBreakdown || latestAttendanceSummary,
                    null,
                    "ready",
                    "unavailable",
                  ),
                  {
                    attendanceColumns: true,
                    attendanceSummary: latestAttendanceSummary,
                    predictedAttendanceSummary: null,
                    attendanceBreakdown: unavailableData.attendanceBreakdown || null,
                    predictionState: "unavailable",
                  },
                );
                latestTable.setAttribute(AVERAGE_RENDER_SIGNATURE_ATTR, latestAverageSignature);
              }
            });
        })
        .catch(() => {
          if (loadToken !== attendanceLoadToken) return;
          const liveTable = getPrimaryGradesTable();
          if (liveTable && GE.state.gradesAttendanceEnabled) {
            GE.attendance.populateAttendancePlaceholders(liveTable);
            if (gradeBadgesEnabled) {
              const liveAverages = GE.badges.collectAverages(liveTable);
              const liveAverageSignature = GE.badges.buildAverageRenderSignature(liveAverages);
              GE.summary.ensureSummaryRow(
                liveTable,
                liveAverages,
                GE.summary.buildSummaryRenderSignature(liveAverageSignature, true, null, null, "unavailable", "unavailable"),
                {
                  attendanceColumns: true,
                  attendanceSummary: null,
                  predictedAttendanceSummary: null,
                  attendanceState: "unavailable",
                  predictionState: "unavailable",
                },
              );
              liveTable.setAttribute(AVERAGE_RENDER_SIGNATURE_ATTR, liveAverageSignature);
            }
          }
          getGradesTables()
            .filter((gradesTable) => gradesTable !== liveTable)
            .forEach((gradesTable) => GE.attendance.populateAttendancePlaceholders(gradesTable));
        });
    }
    function scheduleEnhance() {
      window.clearTimeout(observerTimer);
      observerTimer = window.setTimeout(enhanceGradesTable, 160);
    }
    function initStorage() {
      chrome.storage.local.get([
        GRADE_BADGES_KEY,
        GRADE_TITLE_OVERRIDES_KEY,
        GRADES_ATTENDANCE_KEY,
        GRADES_ATTENDANCE_DEBUG_KEY,
        HALFYEAR_START_KEY,
        HALFYEAR_END_KEY,
        GRADES_SORT_FILTER_KEY,
        GRADES_EXPORT_KEY,
        GRADES_WEIGHTS_KEY,
        VIRTUAL_GRADES_KEY,
        EXISTING_MASS_OVERRIDES_KEY,
      ], (result) => {
        gradeBadgesEnabled = result[GRADE_BADGES_KEY] === true;
        gradesSortFilterEnabled = result[GRADES_SORT_FILTER_KEY] !== false;
        gradesExportEnabled = result[GRADES_EXPORT_KEY] === true;
        gradesWeightsEnabled = result[GRADES_WEIGHTS_KEY] === true;
        GE.state.gradesAttendanceEnabled = result[GRADES_ATTENDANCE_KEY] !== false;
        GE.state.gradesAttendanceDebugEnabled = result[GRADES_ATTENDANCE_DEBUG_KEY] === true;
        GE.state.halfyearStartOverride = normalizeDateInput(result[HALFYEAR_START_KEY]);
        GE.state.halfyearEndOverride = normalizeDateInput(result[HALFYEAR_END_KEY]);
        const origin = currentOrigin();
        const storedGradeTitleOverrides = result[GRADE_TITLE_OVERRIDES_KEY];
        const gradeTitleOverridesWereLegacy = isLegacyFlatMap(
          storedGradeTitleOverrides,
          (value) => typeof value === "string",
        );
        GE.state.gradeTitleOverridesByOrigin = migrateFlatMapToByOrigin(
          storedGradeTitleOverrides,
          origin,
          (value) => typeof value === "string",
        );
        GE.state.gradeTitleOverrides = GE.state.gradeTitleOverridesByOrigin[origin]
          && typeof GE.state.gradeTitleOverridesByOrigin[origin] === "object"
          ? GE.state.gradeTitleOverridesByOrigin[origin]
          : {};
        const storedVirtualGrades = result[VIRTUAL_GRADES_KEY];
        const virtualGradesWereLegacy = isLegacyFlatMap(storedVirtualGrades, Array.isArray);
        GE.state.virtualGradesByOrigin = migrateFlatMapToByOrigin(storedVirtualGrades, origin, Array.isArray);
        GE.state.virtualGradesData = GE.state.virtualGradesByOrigin[origin] && typeof GE.state.virtualGradesByOrigin[origin] === "object"
          ? GE.state.virtualGradesByOrigin[origin]
          : {};
        const storedExistingMassOverrides = result[EXISTING_MASS_OVERRIDES_KEY];
        const existingMassOverridesWereLegacy = isLegacyFlatMap(
          storedExistingMassOverrides,
          (value) => typeof value === "number",
        );
        GE.state.existingMassOverridesByOrigin = migrateFlatMapToByOrigin(
          storedExistingMassOverrides,
          origin,
          (value) => typeof value === "number",
        );
        GE.state.existingMassOverrides = GE.state.existingMassOverridesByOrigin[origin] && typeof GE.state.existingMassOverridesByOrigin[origin] === "object"
          ? GE.state.existingMassOverridesByOrigin[origin]
          : {};
        const originMigrations = {};
        if (gradeTitleOverridesWereLegacy) {
          originMigrations[GRADE_TITLE_OVERRIDES_KEY] = GE.state.gradeTitleOverridesByOrigin;
        }
        if (virtualGradesWereLegacy) {
          originMigrations[VIRTUAL_GRADES_KEY] = GE.state.virtualGradesByOrigin;
        }
        if (existingMassOverridesWereLegacy) {
          originMigrations[EXISTING_MASS_OVERRIDES_KEY] = GE.state.existingMassOverridesByOrigin;
        }
        if (Object.keys(originMigrations).length > 0) {
          GE.storageSet(originMigrations).catch(() => {
            /* The in-memory migration still keeps the current page functional. */
          });
        }
        GE.state.storageReady = true;
        enhanceGradesTable();
      });

      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;

        let shouldEnhance = false;

        if (changes[GRADES_WEIGHTS_KEY]) {
          gradesWeightsEnabled = changes[GRADES_WEIGHTS_KEY].newValue === true;
          shouldEnhance = true;
        }

        if (changes[GRADE_BADGES_KEY]) {
          gradeBadgesEnabled = changes[GRADE_BADGES_KEY].newValue === true;
          shouldEnhance = true;
        }

        if (changes[GRADES_EXPORT_KEY]) {
          gradesExportEnabled = changes[GRADES_EXPORT_KEY].newValue === true;
          shouldEnhance = true;
        }

        if (changes[GRADES_SORT_FILTER_KEY]) {
          gradesSortFilterEnabled = changes[GRADES_SORT_FILTER_KEY].newValue !== false;
          shouldEnhance = true;
        }

        if (changes[GRADE_TITLE_OVERRIDES_KEY]) {
          const origin = currentOrigin();
          GE.state.gradeTitleOverridesByOrigin = migrateFlatMapToByOrigin(
            changes[GRADE_TITLE_OVERRIDES_KEY].newValue,
            origin,
            (value) => typeof value === "string",
          );
          GE.state.gradeTitleOverrides = GE.state.gradeTitleOverridesByOrigin[origin]
            && typeof GE.state.gradeTitleOverridesByOrigin[origin] === "object"
            ? GE.state.gradeTitleOverridesByOrigin[origin]
            : {};
          shouldEnhance = true;
        }

        if (changes[GRADES_ATTENDANCE_KEY]) {
          GE.state.gradesAttendanceEnabled = changes[GRADES_ATTENDANCE_KEY].newValue !== false;
          GE.attendance.resetForGradesView();
          shouldEnhance = true;
        }

        if (changes[GRADES_ATTENDANCE_DEBUG_KEY]) {
          GE.state.gradesAttendanceDebugEnabled = changes[GRADES_ATTENDANCE_DEBUG_KEY].newValue === true;
          GE.attendance.resetForGradesView();
          shouldEnhance = true;
        }

        if (changes[HALFYEAR_START_KEY]) {
          GE.state.halfyearStartOverride = normalizeDateInput(changes[HALFYEAR_START_KEY].newValue);
          GE.attendance.resetForGradesView();
          shouldEnhance = true;
        }

        if (changes[HALFYEAR_END_KEY]) {
          GE.state.halfyearEndOverride = normalizeDateInput(changes[HALFYEAR_END_KEY].newValue);
          GE.attendance.resetForGradesView();
          shouldEnhance = true;
        }

        if (shouldEnhance) {
          enhanceGradesTable();
        }
      });
    }
    function initObserver() {
      const isGradesMutation = (mutation) => {
        const nodes = [
          mutation.target,
          ...Array.from(mutation.addedNodes || []),
          ...Array.from(mutation.removedNodes || []),
        ];

        return nodes.some((node) => {
          const element = node instanceof Element ? node : node?.parentElement;
          if (!element) return false;
          return element.matches("table.znamkyTable")
            || Boolean(element.closest("table.znamkyTable"))
            || Boolean(element.querySelector?.("table.znamkyTable"));
        });
      };

      const observer = new MutationObserver((mutations) => {
        // EduPage can replace its initial grades-table shell shortly after
        // our first pass. Do not let the short internal-mutation guard hide
        // that replacement, otherwise its toolbar only appears after reload.
        const primaryTable = getPrimaryGradesTable();
        const hasUnenhancedTable = primaryTable && (gradesSortFilterEnabled || gradesExportEnabled)
          && hasUnenhancedGradesTable([primaryTable]);
        const hasNewWeightsTable = gradesWeightsEnabled && GE.weights.needsTableBind(primaryTable);
        const hasViewerData = gradesWeightsEnabled && GE.weights.hasViewerScriptMutation(mutations);
        if (gradesToolbarDock && (!gradesToolbarDock.anchor.isConnected
          || gradesToolbarDock.anchor.previousElementSibling !== gradesToolbarDock.table
          || !isGradesToolbarDockRoute())) {
          scheduleEnhance();
          return;
        }
        if (Date.now() < ignoreMutationsUntil && !hasUnenhancedTable && !hasViewerData && !hasNewWeightsTable) {
          return;
        }

        if (
          hasUnenhancedTable
          || hasNewWeightsTable
          || (primaryTable && (hasViewerData || mutations.some(isGradesMutation)))
        ) {
          scheduleEnhance();
        }
      });

      observer.observe(document.body || document.documentElement, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    function init() {
      injectStyles();
      document.addEventListener("dblclick", GE.badges.handleGradeTitleEdit, true);
      document.addEventListener("click", GE.virtual.handleDocumentClickForPopover, true);
      document.addEventListener("click", GE.gradesExport.closeOutside, true);
      initStorage();
      enhanceGradesTable();
      initObserver();
      window.addEventListener("popstate", scheduleEnhance);
    }
    function readAverageText(priemerCell) {
      if (!priemerCell) return "";
      if (priemerCell.dataset.eeOriginalAverage) {
        return priemerCell.dataset.eeOriginalAverage;
      }

      const link = priemerCell.querySelector("a");
      return (link ? link.textContent : priemerCell.textContent).trim();
    }

  GE.t = t;
  GE.numberValue = numberValue;
  GE.parseAverage = parseAverage;
  GE.detectAverageScale = detectAverageScale;
  GE.gradeColor = gradeColor;
  GE.normalizeDateInput = normalizeDateInput;
  GE.gradePercentage = gradePercentage;
  GE.formatAverageDisplay = formatAverageDisplay;
  GE.createBadgeElement = createBadgeElement;
  GE.decodeHtmlEntities = decodeHtmlEntities;
  GE.stripHtmlTags = stripHtmlTags;
  GE.normalizeWhitespace = normalizeWhitespace;
  GE.parseDateOnly = parseDateOnly;
  GE.formatDateISO = formatDateISO;
  GE.timeToMinutes = timeToMinutes;
  GE.storageGet = storageGet;
  GE.storageSet = storageSet;
  GE.markInternalMutation = markInternalMutation;
  GE.currentOrigin = currentOrigin;
  GE.parseSchoolYearStart = parseSchoolYearStart;
  GE.parseGradesHalfKey = parseGradesHalfKey;
  GE.buildGradesViewContext = buildGradesViewContext;
  GE.readGradesViewContext = readGradesViewContext;
  GE.migrateFlatMapToByOrigin = migrateFlatMapToByOrigin;
  GE.isLegacyFlatMap = isLegacyFlatMap;
  GE.getGradesTables = getGradesTables;
  GE.gradeTableRowCount = gradeTableRowCount;
  GE.getPrimaryGradesTable = getPrimaryGradesTable;
  GE.hasUnenhancedGradesTable = hasUnenhancedGradesTable;
  GE.ensureGradesToolbar = ensureGradesToolbar;
  GE.injectStyles = injectStyles;
  GE.enhanceGradesTable = enhanceGradesTable;
  GE.scheduleEnhance = scheduleEnhance;
  GE.initStorage = initStorage;
  GE.initObserver = initObserver;
  GE.init = init;
  GE.readAverageText = readAverageText;
})();
