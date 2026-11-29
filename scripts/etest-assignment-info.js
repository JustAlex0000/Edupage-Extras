(() => {
  "use strict";
  if (window.top !== window) return;
  const key = "eeEtestAssignmentInfoEnabled";
  const selector = ".hwDetails .etest-results-testAssignations";
  const panelClass = "ee-etest-assignment-info";
  const responseEvent = "ee-etest-assignment-info-response";
  const onRoute = () => /^\/elearning(?:\/|$)/.test(location.pathname);
  let enabled = false;
  let observer;
  let deadline;
  let frame;

  function render() {
    frame = undefined;
    const mounts = new Set(enabled && document.body && onRoute() ? document.querySelectorAll(selector) : []);
    document.querySelectorAll("." + panelClass).forEach(panel => {
      if (!mounts.has(panel.nextElementSibling)) panel.remove();
    });
    const t = EE.getMessage;
    const status = value => t(value === "yes" ? "etestAssignmentYes" : value === "no" ? "etestAssignmentNo" : "etestAssignmentUnknown");
    const staged = values => {
      const [before, after] = Array.isArray(values) ? values : [];
      return before === after ? status(before) : t("etestAssignmentStages", [status(before), status(after)]);
    };
    for (const mount of mounts) {
      let info;
      const receive = event => {
        try { info = JSON.parse(event.detail); } catch (_) { /* Unsupported payload. */ }
      };
      mount.addEventListener(responseEvent, receive);
      mount.dispatchEvent(new Event("ee-etest-assignment-info-request"));
      mount.removeEventListener(responseEvent, receive);
      let panel = mount.previousElementSibling;
      if (!panel?.classList.contains(panelClass)) panel = null;
      if (!info || !mount.parentElement.getClientRects().length) {
        panel?.remove();
        continue;
      }
      const title = t("etestAssignmentInfo");
      const rows = [
        [t("etestAssignmentQuestions"), Number.isSafeInteger(info.questions) && info.questions >= 0
          ? new Intl.NumberFormat(EE.getUILanguage()).format(info.questions) : status(null)],
        [t("etestAssignmentSecured"), status(info.secured), info.secured],
        [t("etestAssignmentOwnAnswers"), status(info.ownAnswers), info.ownAnswers],
        [t("etestAssignmentCorrectAnswers"), staged(info.correctAnswers), uniformStatus(info.correctAnswers)],
        [t("etestAssignmentResults"), staged(info.results), uniformStatus(info.results)],
      ];
      const signature = JSON.stringify([title, rows]);
      if (panel?.dataset.eeSignature === signature) continue;
      if (!panel) {
        panel = document.createElement("section");
        panel.className = panelClass;
        mount.before(panel);
      }
      panel.dataset.eeSignature = signature;
      panel.setAttribute("aria-label", title);
      const heading = document.createElement("strong");
      heading.textContent = title;
      const list = document.createElement("dl");
      for (const [label, value, badge] of rows) {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const detail = document.createElement("dd");
        const state = document.createElement("span");
        term.textContent = label;
        state.textContent = value;
        if (badge === "yes" || badge === "no") {
          state.className = "ee-etest-assignment-status";
          state.dataset.eeStatus = badge;
        }
        detail.append(state);
        row.append(term, detail);
        list.append(row);
      }
      panel.replaceChildren(heading, list);
    }
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(render);
  }

  function uniformStatus(values) {
    return Array.isArray(values) && values[0] === values[1] ? values[0] : null;
  }

  function stopWatching() {
    observer?.disconnect();
    observer = undefined;
    clearTimeout(deadline);
  }

  function watch() {
    schedule();
    clearTimeout(deadline);
    if (!enabled || !document.body || !onRoute()) {
      stopWatching();
      return;
    }
    if (!observer) {
      observer = new MutationObserver(schedule);
      observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"] });
    }
    deadline = setTimeout(stopWatching, 15000);
  }

  document.addEventListener("DOMContentLoaded", watch, { once: true });
  document.addEventListener("click", () => { if (enabled) watch(); }, true);
  document.addEventListener("keydown", event => {
    if (enabled && (event.key === "Enter" || event.key === " ")) watch();
  }, true);
  window.addEventListener("popstate", watch);
  window.addEventListener("pageshow", watch);
  window.addEventListener("pagehide", stopWatching);
  EE.i18n?.subscribe(schedule);
  let changed = false;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[key]) return;
    changed = true;
    enabled = changes[key].newValue === true;
    watch();
  });
  chrome.storage.local.get({ [key]: false }, result => {
    if (changed || chrome.runtime.lastError) return;
    enabled = result[key] === true;
    watch();
  });
})();
