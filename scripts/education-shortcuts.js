(() => {
  "use strict";

  if (window.top !== window || location.protocol !== "https:" || !location.hostname.endsWith(".edupage.org")) return;

  const enabledKey = "eeEducationShortcutsEnabled";
  const menuSelector = ".edubarSidebar .edubarSidemenu2 .edubarMenulist.level0";
  const modules = ["timetable", "substitution", "attendance"];
  let enabled = false;
  let discoveryTimer;
  let edubar;
  let education;
  let extras;
  let shortcuts = [];
  let titles = [];

  const discovery = new MutationObserver(connect);
  const sidebar = new MutationObserver(onSidebarChange);

  function localize() {
    if (extras) extras.firstElementChild.setAttribute("aria-description", EE.i18n.msg("educationShortcutsOpenSettings"));
    const attendance = shortcuts.find(row => row.id === "ee-education-attendance");
    if (attendance) {
      const label = EE.i18n.msg("educationShortcutsAttendance");
      if (label) {
        attendance.querySelector("span").textContent = label;
        attendance.dataset.title = label;
        attendance.firstElementChild.setAttribute("aria-label", label);
      }
    }
  }

  function updateCurrentPage() {
    const mode = location.pathname === "/dashboard/eb.php" ? EEComparison.pageMode(location.search) : "";
    for (const row of shortcuts) {
      const link = row.firstElementChild;
      if (row.id === `ee-education-${mode}`) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function removeRows() {
    extras?.remove();
    for (const row of shortcuts) row.remove();
    extras = education = null;
    shortcuts = [];
    titles = [];
  }

  function createRow(control, iconClasses, label) {
    const row = document.createElement("li");
    row.className = "edubarMenuitem v2 ee-education-shortcut";
    // EduPage uses the row's data-title for the label in its collapsed sidebar.
    row.dataset.title = label;
    control.setAttribute("aria-label", label);
    const icon = document.createElement("div");
    icon.className = iconClasses;
    icon.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = label;
    control.append(icon, text);
    row.append(control);
    return row;
  }

  function render() {
    const nextMenu = edubar.querySelector(menuSelector);
    const nextEducation = nextMenu?.querySelector(':scope > li[data-module="vyucovanie"]');
    const flyout = nextEducation?.querySelector(":scope > ul.edubarMenulist.level1");
    const nextSources = modules.map(mode => flyout?.querySelector(`:scope > li[data-module="${mode}"] > a[href]`));
    const nextTitles = nextSources.map(link => link?.querySelector("span")?.textContent?.trim() || "");
    if (nextEducation === education && extras?.parentElement === nextMenu
        && shortcuts.every(row => row.parentElement === nextMenu)
        && nextTitles.every((title, index) => title === titles[index])) {
      updateCurrentPage();
      return;
    }

    removeRows();
    if (!nextEducation || !nextTitles.some(Boolean)) return;

    education = nextEducation;
    titles = nextTitles;
    shortcuts = modules.flatMap((mode, index) => {
      if (!nextTitles[index]) return [];
      const link = document.createElement("a");
      link.href = `/dashboard/eb.php?mode=${mode}`;
      const nativeIcon = nextSources[index].querySelector(".ebicon");
      const iconClasses = Array.from(nativeIcon?.classList || []).filter(name => /^ebicon(?:-[\w-]+)?$/.test(name));
      const row = createRow(link, iconClasses.join(" "), nextTitles[index]);
      row.id = `ee-education-${mode}`;
      return [row];
    });

    const settings = document.createElement("button");
    settings.type = "button";
    settings.className = "ee-education-settings";
    settings.addEventListener("click", event => {
      event.stopPropagation();
      if (event.isTrusted) chrome.runtime.sendMessage({ type: "ee-open-sidebar-settings" }, () => { void chrome.runtime.lastError; });
    });
    extras = createRow(settings, "ee-education-extras-icon", "Extras");
    const logo = document.createElement("img");
    logo.src = chrome.runtime.getURL("images/icon-48.png");
    logo.alt = "";
    extras.querySelector(".ee-education-extras-icon").append(logo);
    localize();
    updateCurrentPage();
    education.before(...shortcuts);
    nextMenu.append(extras);
  }

  function connect() {
    const target = document.getElementById("edubar");
    if (!enabled || !target) return;
    discovery.disconnect();
    clearTimeout(discoveryTimer);
    sidebar.disconnect();
    edubar = target;
    sidebar.observe(edubar, { childList: true, subtree: true, characterData: true, attributeFilter: ["href"] });
    // Watch only direct children outside the edubar so a native replacement
    // reconnects without observing the rest of the dashboard.
    for (let parent = edubar.parentElement; parent; parent = parent.parentElement) {
      sidebar.observe(parent, { childList: true });
    }
    render();
  }

  function applyEnabled(value) {
    enabled = value;
    discovery.disconnect();
    clearTimeout(discoveryTimer);
    sidebar.disconnect();
    if (!enabled) {
      removeRows();
      edubar = null;
    } else if (document.getElementById("edubar")) {
      connect();
    } else {
      discovery.observe(document, { childList: true, subtree: true });
      discoveryTimer = setTimeout(() => discovery.disconnect(), 15000);
    }
  }

  // Reconnect if the native widget replaces the edubar, including across a
  // short gap in which the old sidebar is gone and the new one has yet to mount.
  function onSidebarChange() {
    if (edubar?.isConnected) render();
    else {
      removeRows();
      applyEnabled(enabled);
    }
  }

  window.addEventListener("pageshow", () => { if (enabled) onSidebarChange(); });
  window.addEventListener("popstate", updateCurrentPage);
  EE.i18n.subscribe(localize);
  chrome.storage.local.get([enabledKey], values => {
    if (chrome.runtime.lastError) return;
    applyEnabled(values[enabledKey] !== false);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes[enabledKey]) applyEnabled(changes[enabledKey].newValue !== false);
  });
})();
