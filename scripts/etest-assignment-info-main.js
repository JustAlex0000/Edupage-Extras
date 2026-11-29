(() => {
  "use strict";
  if (window.top !== window) return;

  function flag(value) {
    if ([true, 1, "1", "y"].includes(value)) return "yes";
    if ([false, 0, "0", "n"].includes(value)) return "no";
    return null;
  }

  document.addEventListener("ee-etest-assignment-info-request", (event) => {
    const mount = event.target;
    const jq = window.jQuery || window.$j;
    if (!/^\/elearning(?:\/|$)/.test(location.pathname) || typeof jq !== "function"
      || !(mount instanceof Element) || !mount.matches(".hwDetails .etest-results-testAssignations")) return;

    // The native homework widget owns the already-loaded superRow.
    let row;
    for (let element = mount.closest(".hwDetails").parentElement; element; element = element.parentElement) {
      const widget = jq(element).data("edupage-homeworkakcia");
      if (!widget) continue;
      row = widget.options?.superObj?.superRow;
      break;
    }
    if (!row || typeof row !== "object") return;
    const more = row.moredata;
    const count = more?.etestCards ?? row.hwRow?.etestCards;
    const isCount = typeof count === "number" || (typeof count === "string" && /^\d+$/.test(count));
    const hideOwn = row.nezobrazovat_odpovede;
    const summary = {
      questions: isCount && Number.isSafeInteger(Number(count)) && Number(count) >= 0 ? Number(count) : null,
      secured: (more?.wnd_enforcement ?? more?.wnd_enforced ?? row.wnd_enforced) === "1" ? "yes" : "no",
      ownAnswers: flag(hideOwn) === "yes" ? "no" : flag(hideOwn) === "no" || hideOwn === null ? "yes" : null,
      correctAnswers: flag(row.nezobrazovat_spravne) === "yes" ? ["no", "no"]
        : [flag(more?.zobrazovat_spravne_l2), flag(more?.zobrazovat_spravne_l3)],
      results: [flag(more?.zobrazovat_vysledok_l2), flag(more?.zobrazovat_vysledok_l3)],
    };
    mount.dispatchEvent(new CustomEvent("ee-etest-assignment-info-response", { detail: JSON.stringify(summary) }));
  }, true);
})();
