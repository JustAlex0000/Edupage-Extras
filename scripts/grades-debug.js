/**
 * grades-debug.js
 *
 * Debug-only helpers for the grades attendance-stats pipeline.
 */

(function () {
  "use strict";

  if (window.top !== window) return;

  const GE = (window.__eeGrades = window.__eeGrades || {});

    function debugLog(...args) {
      if (!GE.state.gradesAttendanceDebugEnabled) return;
      console.log("[Edupage Extras][Grades Debug]", ...args);
    }
    function debugWarn(...args) {
      if (!GE.state.gradesAttendanceDebugEnabled) return;
      console.warn("[Edupage Extras][Grades Debug]", ...args);
    }
    function summarizeSubjectsForDebug(subjects) {
      return (subjects || []).map((entry) => ({
        key: entry.key,
        rawId: entry.rawId,
        displayName: entry.displayName,
        shortName: entry.shortName,
        absent: entry.absent,
        total: entry.total,
        percent: Number.isFinite(entry.percent) ? Number(entry.percent.toFixed(2)) : null,
        aliases: Array.from(entry.aliases || []).sort(),
      }));
    }
    // Manual decode instead of the classic <textarea>.innerHTML trick — that's
    // spec-safe (textarea is a raw-text element, never parses child markup) but
    // extension-store linters flag any dynamic innerHTML assignment on sight.
    // EduPage's grade-title tooltip HTML only ever needs basic entity decoding
    // (it's simple escaped text, not rich content), so numeric + the standard
    // five named entities cover every real case without touching the DOM at all.

  GE.debug = {
    log: debugLog,
    warn: debugWarn,
    summarizeSubjectsForDebug,
  };
})();
