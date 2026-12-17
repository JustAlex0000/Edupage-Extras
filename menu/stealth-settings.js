(() => {
  const toggle = document.getElementById("ee-stealth");
  const local = chrome.runtime.getManifest().permissions.includes("nativeMessaging");
  const description = document.querySelector('[data-i18n="eeStealthDesc"]');
  if (local) {
    description.dataset.i18n = "eeLocalClockDesc";
    EE.withLanguageReady(() => { description.textContent = EE.getMessage("eeLocalClockDesc"); });
  }
  if (!chrome.action?.setPopup || !chrome.action.setTitle || !chrome.action.setIcon || !globalThis.OffscreenCanvas) return;
  async function setName(enabled) {
    const result = await chrome.runtime.sendNativeMessage(
      "org.edupage_extras.clock_" + chrome.runtime.id, { mode: enabled ? "clock" : "normal" });
    if (!result?.ok) throw Error("Clock update unconfirmed");
  }

  async function restoreName(enabled) {
    await setName(enabled);
    await chrome.storage.local.set({ eeClockRecoveryPending: false });
  }

  chrome.storage.local.get({ eeStealthMode: false, eeClockRecoveryPending: false }, async values => {
    if (chrome.runtime.lastError) return;
    toggle.checked = values.eeStealthMode === true;
    if (local && values.eeClockRecoveryPending) {
      try {
        await restoreName(toggle.checked);
        chrome.runtime.reload();
        return;
      } catch {
        description.textContent = EE.getMessage("eeLocalClockError");
      }
    }
    toggle.disabled = false;
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.eeStealthMode) toggle.checked = changes.eeStealthMode.newValue === true;
  });
  toggle.addEventListener("change", async () => {
    toggle.disabled = true;
    const enabled = toggle.checked;
    let pending = false;
    try {
      if (local) {
        await chrome.storage.local.set({ eeClockRecoveryPending: true });
        pending = true;
        await setName(enabled);
        await chrome.storage.local.set({ eeStealthMode: enabled, eeClockRecoveryPending: false });
        chrome.runtime.reload();
        return;
      }
      await chrome.storage.local.set({ eeStealthMode: enabled });
    } catch {
      toggle.checked = !enabled;
      if (local) {
        description.textContent = EE.getMessage("eeLocalClockError");
        if (pending) {
          try { await restoreName(!enabled); }
          catch { /* Retry the saved preference when Settings opens again. */ }
        }
      }
    }
    toggle.disabled = false;
  });
})();
