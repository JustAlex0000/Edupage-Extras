(() => {
  let timer;
  function render() {
    clearTimeout(timer);
    const now = new Date();
    document.querySelector("time").textContent = now.toLocaleTimeString(EE.i18n.locale, { timeStyle: "short" });
    document.querySelector("p").textContent = now.toLocaleDateString(EE.i18n.locale, { dateStyle: "full" });
    timer = setTimeout(render, 60000 - Date.now() % 60000);
  }
  EE.i18n.ready.then(render);
  EE.i18n.subscribe(render);
  document.querySelector("button").addEventListener("click", () => chrome.runtime.openOptionsPage());
})();
