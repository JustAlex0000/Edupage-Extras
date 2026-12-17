(() => {
  const toggle = document.getElementById("ee-stealth");
  const local = chrome.runtime.getManifest().permissions.includes("nativeMessaging");
  const description = document.querySelector('[data-i18n="eeStealthDesc"]');
  if (local) {
    description.dataset.i18n = "eeLocalClockDesc";
    EE.withLanguageReady(() => { description.textContent = EE.getMessage("eeLocalClockDesc"); });
  }
  if (!chrome.action?.setPopup || !chrome.action.setTitle || !chrome.action.setIcon || !globalThis.OffscreenCanvas) return;
  chrome.storage.local.get({ eeStealthMode: false }, values => {
    if (chrome.runtime.lastError) return;
    toggle.checked = values.eeStealthMode === true;
    toggle.disabled = false;
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.eeStealthMode) toggle.checked = changes.eeStealthMode.newValue === true;
  });
  toggle.addEventListener("change", () => {
    toggle.disabled = true;
    const enabled = toggle.checked;
    chrome.storage.local.set({ eeStealthMode: enabled }, async () => {
      if (chrome.runtime.lastError) toggle.checked = !enabled;
      else if (local) {
        try {
          const result = await chrome.runtime.sendNativeMessage(
            "org.edupage_extras.clock_" + chrome.runtime.id, { mode: enabled ? "clock" : "normal" });
          if (!result?.ok) throw Error();
          chrome.runtime.reload();
          return;
        } catch {
          await chrome.storage.local.set({ eeStealthMode: !enabled });
          description.textContent = EE.getMessage("eeLocalClockError");
        }
      }
      toggle.disabled = false;
    });
  });
})();
