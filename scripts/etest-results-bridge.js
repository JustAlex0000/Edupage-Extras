// Only the preference crosses into the page world.
(() => {
  "use strict";
  if (window.top !== window) return;
  const KEY = "eeEtestResultsEnabled";
  const PORT = "ee-etest-results-port";
  let enabled = false;

  function publish() {
    if (!document.body) return;
    let port = document.getElementById(PORT);
    if (!port) {
      port = document.createElement("span");
      port.id = PORT;
      port.hidden = true;
      document.body.append(port);
    }
    port.dataset.enabled = String(enabled);
    document.dispatchEvent(new Event("ee-etest-results-state"));
  }

  document.addEventListener("DOMContentLoaded", publish, { once: true });
  document.addEventListener("ee-etest-results-ready", publish);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[KEY]) return;
    enabled = changes[KEY].newValue === true;
    publish();
  });
  chrome.storage.local.get({ [KEY]: false }, (prefs) => {
    // Storage may be unavailable after an extension reload.
    if (chrome.runtime.lastError) return;
    enabled = prefs[KEY] === true;
    publish();
  });
})();
