# Changelog

All notable changes to Edupage Extras are documented here. Versions follow
`package.json` / `manifest.json`. History pre v0.7.0 is only in the git
log — this file starts at the Firefox-compatibility update.

## Unreleased

- Add **Stealth mode** under Settings → Appearance. It replaces the toolbar
  icon, tooltip and popup with a clock. Open Settings from the clock to switch
  back. An optional Windows helper can also rename an unpacked installation.
- Fix missing Shift previews on multiple-choice and dropdown questions in the
  experimental eTest helper. Suggestions appear beside the question title.
  Fill-in suggestions still appear in empty fields.
- Remove the information banner above eTest results. **Show My Test Answers**
  still shows your own answers when EduPage has loaded them.

## 1.1.13 — 2026-12-16

- In the experimental eTest question helper, hold Shift over a question after
  requesting a suggestion to see choice letters beside the prompt or answers
  in empty fields. Skipped fields no longer shift later suggestions.
- Choose a tooltip or an in-field placeholder for estimated answer lengths.
  With length estimates enabled, press Shift twice quickly and hold the
  second press to see counts instead of AI suggestions.
- Adjust hint opacity in Settings. Request errors follow the extension language.

## 1.1.12 — 2026-12-15

- Show one overall average on Grades as both a numeric grade and a percentage,
  with each subject counted equally.
- Group CSV, TXT, and JSON in the Download Grades menu. Label the virtual
  calculator fields and keep the calculator open while it detects weights.
- Turn off the Extras sidebar button by default and give it a separate switch
  in Settings → Cleanup.

## 1.1.11 — 2026-12-15

- Add direct sidebar shortcuts for Timetable, Substitution, and Attendance,
  plus an Extras button for extension settings. Labels appear on hover when
  the sidebar is collapsed. Disable the shortcuts under Settings → Cleanup.
- Tint the entire current lesson on Home while keeping the change color on
  the period number.

## 1.1.10 — 2026-12-15

- Fix home timetable highlights for moved lessons with grouped substitution
  entries.
- Add a setting for the moved lesson highlight color. It defaults to purple.

## 1.1.9 — 2026-12-09

- Restore opt-out usage analytics in Chromium. Saved preferences are preserved,
  and Firefox still requires an opt-in and its browser data permission.
- Publish GitHub releases on tag push. Chrome Web Store review submissions
  require an explicit workflow selection.

## 1.1.8 — 2026-12-08

- Sort numeric marks and percentage averages separately in Grades.
- Wait for a filled credential field before auto-login submits.
- Keep the last loaded class timetable when a refresh fails. Mark it stale
  and hide shared gaps until fresh data is available.
- Require an explicit opt-in for usage analytics. Remove page URLs from
  Grades JSON exports and keep raw attendance diagnostics out of the page.
- In Experimental, add drag-to-category questions, fix how the helper applies
  dropdown and single-choice answers, and silently skip images without text
  descriptions. Refresh the OpenAI, Gemini, NVIDIA and OpenRouter model lists.
- Move Chrome Web Store publishing to the V2 API.

This GitHub release also includes the changes listed under 1.1.6 and 1.1.7.

## 1.1.7 — 2026-11-29

- Add opt-in Test Assignment Info with question count, secure window, and
  answer and score visibility.

- Open the Grades Weights panel above the bottom toolbar when space allows and
  scroll long lists inside the panel.
- Pin the Grades toolbar to the bottom of the viewport so the controls stay in
  place when filtering shrinks the table.
- Add a Cleanup option to hide the legend and last sign-off time below Grades.

## 1.1.6 — 2026-11-25

- Add DeepSeek V4.1 Flash and V4 Pro to the AI provider settings, with
  API key and model verification.
- Document the data sent by both optional AI features in the privacy policy.

## 1.1.5 — 2026-11-25

- Place the Grades toolbar below the table so the sticky column labels stay
  aligned with EduPage’s header background while scrolling.

- Keep the Grades overall row visible when numeric and percentage subject
  averages coexist. Show each average separately alongside attendance totals.

- Simplify the README and document the extension’s data handling in the
  architecture guide.

## 1.1.4 — 2026-11-19

- Publish a privacy policy covering usage analytics and other data handling.
- Link to the policy from Settings → Privacy and the popup footer. Include
  English, Slovak, and Czech, with the browser's preferred language first.

## 1.1.3 — 2026-11-18

- This store update also includes the 1.1.1 and 1.1.2 changes: additional Stay
  Active sites, corrected indicator placement and the collapsible Reference text
  editor. See those entries below for details.

- Move AI activity logging into shared configuration, default recording on while
  either AI feature is enabled, and retain explicit logging opt-outs. Add feature,
  request-stage and shortcut-delivery details, HTTP guidance and Copy log with a
  selectable fallback when clipboard access is denied. Keep safe local retention.

- Separate GitHub Releases and Chrome Web Store publication into independent
  jobs after validation; pause automatic Firefox Add-ons submissions and require
  an explicit manual opt-in after the Mozilla moderation issue is resolved.

- Explain which settings are shared by Test Question Helper and Automatic test
  filling, and distinguish gradual filling within a question from queue pacing.

- Acknowledge AI shortcut delivery so Chrome no longer reports a reachable
  helper as unreachable because the message port closed without a response.
- Mark Automatic test filling as WIP in Settings.

## 1.1.2 — 2026-11-18

- Rename AI reference notes to Reference text and hide its editor and file
  controls while disabled, retaining saved text when toggled off.

## 1.1.1 — 2026-11-18

- Move the Stay Active status indicator closer to the bottom-right corner while
  keeping the full button inside the viewport.
- Add opt-in Stay Active support for individually selected websites, with
  per-host permission prompts and removal controls.
- Preserve the status indicator during EduPage page updates.

## 1.1.0 — 2026-11-16

- Make selected text readable in dark themes with a blue highlight and dark text.

- Fix every Firefox shortcut-settings entry point: show setup instructions and
  a copyable about:addons address instead of attempting forbidden navigation.

- Add default-off Restore test fullscreen under Block Escape, independent of AI.
  Restore on a genuine question interaction only after observed fullscreen;
  preserve browser exits, modifier shortcuts and background-app switching.

- Make the pause between sequential answer actions adjustable from 0.1–10 seconds.
- Add independent, off-by-default automatic filling for all-questions test layouts,
  controlled by a separate start/stop shortcut or Escape, with no on-page indicators.
- Skip answered/edited questions, hold hovered/focused results, and log outcomes
  only in Settings; preserve existing per-question controls and provider requests.

- Target AI shortcuts at the hovered question before click/focus fallbacks.
- Add optional local fill delay and sequential filling without extra API calls
  or tokens; cancel remaining actions on edits, Escape and stale questions.
- Add opt-in reference notes with TXT/Markdown import, token/cost disclosure,
  explicit save/clear controls and exclusion from diagnostics.
- Recreate cloned AI controls after player replacement so they remain usable.

- Match the weekly comparison to native timetable typography, subject colours,
  corner room/group labels, grid dividers and centered subjects.

- Add Copy test and read test names automatically from the native name field,
  excluding accessibility text; preserve titles across later captures.
- Keep saved-test actions in one spaced, wrapping row with 44px controls.
- Capture math once from KaTeX MathML and fix generic question numbering in new saves.
- Add collapsible Home comparison lesson columns while retaining the summary row;
  match native lesson boxes, remove the Home shared-gap sentence and retain
  expanded state during refresh.
- Add an actual-time weekly comparison planner and mount it outside the native canvas,
  with a fallback for pages without the legacy container. Show the whole comparison
  immediately, keep native week navigation, and offer a switch to the original grid.
- Add current OpenAI and Gemini presets with model-compatible reasoning settings.

- Show AI request failures even when optional Helper messages are disabled.
- Added a bounded local AI activity log in Experimental → AI, with safe failure
  codes, request timing, shortcut outcomes, clear and disable controls.
- Identify provider output-limit failures before applying partial suggestions.

## 1.0.12 — 2026-11-11

- Added an opt-in **Weights** panel to the Grades toolbar. Select a subject to
  view its category and event weights, including entries without grades.
- Added **Show answer length** under Experimental eTest tools (WIP, off by
  default). Hover or focus an answer input to see an estimated character count
  based on its displayed width; this does not reveal the correct answer.
- Made the optional bottom-right Stay Active status dot toggle the master
  switch across open tabs. Blue means enabled and red means paused; individual
  shield preferences are preserved.
- Fixed eTest helper attachment to already-open tabs failing with `EE is not
  defined` by loading its shared libraries before the helper and preserving
  their state on repeated attachment.

## 1.0.11 — 2026-11-05

- Switched the project license to AGPL-3.0-only, retaining the original MIT
  notice for previously published code in NOTICE. Both notices ship in builds.
- Added Umami usage analytics and Privacy settings, with Firefox collection
  permission checks and no school-page content in event payloads.

- Added default-off Saved tests under Experimental → eTest tools, with local
  question and recorded-answer review, capture titles, and deletion controls.

- Removed Stay Active's recursive jQuery wrappers and retained the intended direct
  namespace removal while enabled, with no default-off polling. Repaired reload-
  guard ordering, cleanup, and pending animation scheduling.
- Removed DOM activity preferences and native-hidden broadcasts. Documented the
  remaining page-world and browser-suspension limits.
- Isolated attendance caches by verified student and period, bounded pending
  reads, and stopped self-triggered attendance rendering.
- Canceled obsolete AI fills and delayed logins after setting changes, manual input,
  or replacement of autofilled credentials before the queued login executes.
- Removed personal text from redacted diagnostics and bounded provider requests.
- Fixed sparse/empty timetable weeks, missing-day date mapping, owner selection,
  date-aware cache expiry, retries, and disabled-highlight races.
- Updated development tools and added browser regression coverage for Chromium
  and Firefox.

- Added a language selector at the top of Appearance: Browser language, Slovak,
  Czech and English. The saved choice applies to Settings, the popup and
  extension labels on EduPage, using the existing bundled translations.
- Replaced Hide My Name and Login with an Anonymizer at the end of Cleanup.
  Its display name defaults to Anonymous, autosaves, and replaces full-name
  occurrences in dynamically loaded page text without changing form values.
  Turning it off restores the page; real names are never persisted.
- Read the anonymized account name from EduPage's `loggedUserName` widget option
  in the page world, with a DOM fallback and late-loading regression coverage.
- Fixed Show My Test Answers rejecting automatically evaluated (`evaluated`)
  results. The opt-in viewer now accepts loaded own results independently of
  evaluation status; missing results and native correctness checks stay unchanged.
- Added regression coverage for `evaluated`, other and future statuses, missing
  results, and native fallback behavior.

## 1.0.10 — 2026-10-23

- Fixed missing Copy and AI buttons when EduPage opens an eTest through its
  internal navigation.
- Reattach enabled eTest controls to already-open tabs after extension updates
  and reloads, replacing controls left behind by an invalidated extension.
  Active tests are never reloaded and AI requests remain explicit actions.
- Added the scripting permission for this attachment and regression tests for
  navigation, repeated attachment, stale controls, and disabling the helpers.

## 1.0.9 — 2026-10-22

- Added opt-in timetable comparison, configured entirely in Timetable settings.
  Save multiple school-class or imported calendar schedules and select one to
  compare with the native timetable.
- Added weekly and alternating A/B calendar imports with previews, group filters,
  local storage, and shared gaps of at least 15 minutes.
- Added a compact Home row showing the other timetable's current/next lesson,
  both finish times, and their difference. The weekly page keeps EduPage's grid
  and adds expandable daily comparisons, including encoded timetable links.
- Kept comparisons stable during EduPage's periodic widget refresh, preserving
  expanded details and keyboard focus.
- Isolated live timetable caches by school, owner, and week, and excluded saved
  comparison contents from diagnostics and release packages.

## 1.0.8 — 2026-10-22

- Added an opt-in, work-in-progress Show My Test Answers setting for completed
  eTests. It shows the signed-in student's answers when EduPage has already
  loaded them, preserves native correct-answer checks, and restores the original
  view when disabled.
- Added support for eTest suites and a localized explanation above the results
  viewer.
- Aligned the extension and npm lockfile versions with the 1.0.8 release and
  allowed release retries to update an existing GitHub Release and its assets.
- Added optional OpenAI support to the Experimental Test Question Helper,
  including per-provider credentials, model presets, and reasoning controls.
- Added Gemini thinking controls and aligned OpenAI and Gemini requests with
  each model family's supported reasoning settings.
- Kept cloud-provider access optional and isolated provider credentials while
  preserving the existing local-provider workflow.

## 1.0.7 — 2026-09-15

- Fixed timetable change highlighting when several substitutions share the
  same class period. Ambiguous entries now keep EduPage's native appearance
  instead of being assigned an incorrect change colour.

## 1.0.6 — 2026-09-01

- Added optional Google Gemini support to the Experimental Test Question
  Helper. Its API key stays in the browser profile and is never added to a
  request URL or exposed to EduPage.
- Added Test Question Helper control modes for buttons, keyboard shortcut, or
  both. The visual suggestion fallback is now separately opt-in.

## 1.0.5 — 2026-08-31

- Added optional Cleanup controls for Likes, EduPage's built-in Get help button,
  and selected home-page tiles, including Hide All and Show All for hide-style
  Cleanup choices.
- Expanded first-paint theme coverage for Attendance and eTest widgets, kept
  attendance status colours meaningful in dark themes, and improved contrast
  for eTest answer labels.
- Made Chrome and Firefox use browser-specific background manifests during
  development and packaging, removing the unsupported-background warning while
  retaining Firefox compatibility.

## 1.0.4 — 2026-08-29

- Added opt-in Cleanup controls for hiding selected oversized page heroes and
  locally masking the profile name/login in EduPage's profile menu.
- Added a session-only Page Style Inspector and expanded privacy-safe problem
  reports to help diagnose school-specific layout issues without capturing
  page text, identifiers, URLs, images, grades, or credentials.
- Unified theme and Cleanup settings across first paint, live settings changes,
  and the theme shortcut. Moved stable theme rules to a stylesheet that loads
  before EduPage, removing the late style-injection reload flash; also refined
  dark-theme borders and late-rendered widgets.
- Made Auto-login stop its observer, timer, and credential listener immediately
  when disabled, and improved Grades attendance reapplication after a table
  replacement.

## 1.0.3 — 2026-08-28

- Fixed Test Question Helper suggestions for text elaborations, multi-field
  inputs, multi-dropdown questions, ordering, and matching cards. Matching
  now uses EduPage's own answer update path and never submits a test.
- Made NVIDIA structured suggestions more reliable, clarified shuffled
  matching instructions, and added an optional, off-by-default helper-message
  switch for diagnosing suggestions.
- Fixed the Grades sorting toolbar sometimes missing after the extension or
  page reload, and made the Timeline message hero follow the active theme.
- Removed unused locale strings and added regression coverage for the repaired
  AI and Grades flows.

## 1.0.2 — 2026-08-27

- Added an early cached-theme bootstrap and direct first-paint styling for
  late-rendered calendars, grades controls, e-learning lists, and dashboard
  separators to reduce light flashes while EduPage builds a page.
- Removed the homepage calendar title's stray outline and made the current
  timetable lesson use each theme's accent, including Custom themes.

## 1.0.1 — 2026-08-27

- Made access to the Stay Active testing site optional. It is now requested
  only when someone opens the site from Experimental settings.
- Removed the stale WIP label from Themes and added localized permission
  feedback for the testing site.
- Cleaned up the README's wording, broken documentation link, and attendance
  typo.

## 1.0.0 — 2026-08-25

- Marked the first stable release of Edupage Extras, with themes,
  grade tools, attendance details, timetable export, curriculum export, and
  optional auto-login.
- Refined the extension menu and settings layout, including a clearer theme
  shortcut action and improved purple-theme contrast.
- Added extension shortcuts for copying the current eTest question or a whole
  test, with a clipboard fallback for browsers that reject the normal API.
- Added a one-time post-update notice with release notes and a browser-matched
  store review link.

## 0.9.23 — 2026-08-24

- Added an opt-in experimental Test Question Helper for eTest practice
  questions, with Ollama, LM Studio, NVIDIA, and OpenRouter providers, optional host
  access, and quiet suggestions that never overwrite or submit an existing answer.
- Updated Test Question Helper suggestions to fill only untouched controls,
  support Tab acceptance for input hints, handle label-based multi-field,
  multi-dropdown, and ordering responses, and drag complete untouched matching
  answers without submitting the test.

## 0.9.22 — 2026-08-06

- Fixed Orion on iPhone getting stuck on the blue app shell or “loading data
  from server” by installing the `/app` browser-compatibility guard
  synchronously before EduPage selects its unavailable native request
  transport. The fallback now covers both `/app` and nested `/app/*` routes
  while preserving genuine EduPage native containers.
- Limited the opt-in legacy mobile-responsive stylesheet to the authenticated
  `/user/` home page so it no longer breaks unrelated modules, frames, login,
  or EduPage's dedicated mobile app layout.

## 0.9.21 — 2026-08-02

- Hardened Firefox signing and both browser package builds around one explicit
  shipping allowlist, with browser-specific archive verification in normal CI
  and the release workflow.
- Improved the iOS `/app/*` compatibility fix in Orion and Safari-compatible
  extension hosts by injecting a narrowly exposed MAIN-world fallback and
  keeping EduPage's unavailable native request paths disabled for the page.
- Limited locally cached attendance and timetable data to short-lived,
  school-scoped buckets that prune automatically, and added a localized Debug
  action for clearing those reconstructible caches without changing settings.
- Scoped grade-title overrides by school, persisted legacy origin migrations,
  escaped user-entered grade titles, and protected CSV exports from spreadsheet
  formula injection.
- Reduced unnecessary page work by bounding Activity Shield's initial jQuery
  polling, reliably cancelling synthetic animation frames, restricting Grades
  initialization to its documented route and top frame, and cleaning up the
  Auto-Login observer on terminal states.
- Improved injected UX with localized Activity Shield and attendance status
  text plus an accessible, keyboard-dismissible Virtual Grades popover that
  remains within the viewport.

## 0.9.20 — 2026-07-28

- Fixed the opt-in mobile redirect on iPhone and iPad when
  `navigator.userAgentData` incorrectly reports a desktop browser.
- Fixed `/app/main` remaining on its loading screen in Orion and other ordinary
  iOS browsers by preventing EduPage from selecting its native-only request
  transport when the native bridge is absent. The compatibility bootstrap
  preserves EduPage's iOS layout handling, disables its obsolete touch blocker,
  and guards unsupported native URL-scheme calls.
- Improved Stay Active Mode on phones by gating the eTest player's namespaced
  activity handlers when registered, covering EduPage's custom mobile
  background and foreground signals without the previous listener-sweep delay.

## 0.9.19 — 2026-07-27

- Added master-gated eTest protections for blocking Escape, removing the test
  player's activity listeners, and suppressing fullscreen-exit detection.
  Their individual controls default on while Stay Active Mode itself remains
  off, and all shielding controls stay in Experimental. ([#63](https://github.com/JustAlex0000/Edupage-Extras/pull/63))
- Added default-on automatic theme suppression during eTests under Appearance
  → Themes. It restores the selected theme after the test closes and only
  activates while Stay Active Mode is enabled.
- Made the mobile `/app/main` redirect an explicit opt-in on every platform and
  removed its stale page-local cache so disabling it reliably stops future
  redirects.

## 0.9.18 — 2026-07-27

- Reworked normal Settings into one searchable, scrollable document with
  section tracking, dedicated Grades and Timetable sections, responsive sticky
  navigation, and version-scoped acknowledgement for Experimental features.
- Added optional Grades subject search, sorting by name, grade count, or
  average, and filtering of subjects without grades. The responsive toolbar
  shares space with independently optional JSON, CSV, and TXT exports.
- Improved Grades virtual-weight expansion and timetable date validation,
  refreshed English, Slovak, and Czech settings copy, and added repository
  integrity checks for versions, manifest references, locales, and Settings
  translations.

## 0.9.17 — 2026-07-27

- Added an opt-in mobile redirect that sends phones straight to the school's
  `/app/main` view on any Edupage page. Auto-enabled on Android via
  `chrome.runtime.getPlatformInfo()`, off by default on desktop; toggle lives
  in Settings → Theme.

## 0.9.16 — 2026-07-18

- Moved eTest copying to Experimental and made it opt-in. Its related copy
  controls and local Test Image utility now stay hidden until enabled.
- Added a local settings tool for turning pasted eTest copy text into a
  readable PNG, while keeping the eTest page itself limited to copy actions.
- Made curriculum, grades, and timetable export opt-in; timetable export now
  has its own Features switch. Renamed the default theme fallback to Dark.

## 0.9.15 — 2026-07-16

- Reworked eTest question copying with structured plain-text and rich HTML
  output, inline blanks and selected-choice markers, matching/ordering answer
  support, and complete whole-test collection across asynchronously rendered
  or paginated questions. ([#60](https://github.com/JustAlex0000/Edupage-Extras/issues/60))
- Added independent settings for per-question and whole-test copy buttons,
  optional selected answers and whole-test images, plus accessible native-style
  controls with reliable dark-mode contrast.

## 0.9.14 — 2026-07-16

- Improved dark-mode secondary-text contrast across all built-in dark themes,
  including the default Custom palette. ([#59](https://github.com/JustAlex0000/Edupage-Extras/issues/59))

## 0.9.13 — 2026-07-16

- Restored the Android Firefox "Report a Problem" flow: Settings now waits for
  the background tab-creation result and shows an error rather than claiming a
  GitHub issue opened when the browser rejects it. ([#53](https://github.com/JustAlex0000/Edupage-Extras/issues/53))
- Updated public repository and raw-manifest update-check URLs after the GitHub
  account rename. The stable Firefox add-on ID is intentionally unchanged.

## 0.9.12 — 2026-07-15

- Fixed grades attendance enhancements after changing the displayed school
  year or half-year: calculations now use the selected period, caches are
  isolated per view, and stale requests cannot overwrite the new selection.
  ([#57](https://github.com/Alexosavrua/Edupage-Extras/issues/57))

## 0.9.11 — 2026-07-15

- Fixed the custom theme's first-paint background fallback so it matches the
  configured default instead of briefly flashing the default dark theme color
  before custom theme variables load. ([#54](https://github.com/Alexosavrua/Edupage-Extras/issues/54))

## 0.9.10 — 2026-07-15

- Kept unpacked-install update notices out of store installs, refreshed the
  shortcut status more reliably after extension reloads, and broadcast the
  complete theme state when the theme shortcut is used.
- Moved half-year attendance date overrides to Debug, marked Auto-Login and
  eTest question copying as WIP, and only show the optional preferred-account
  setting while Auto-Login is enabled.
- Fixed attendance headers in compact localised grades tables and stopped
  extension header cells from desynchronising while the page scrolls.

## 0.9.8 — 2026-07-10

- Dropped the `"tabs"` permission (#51) — it was the one entry producing the
  "Read your browsing history" warning on the Chrome Web Store / AMO listing
  and install prompt. Every `tabs.query`/`tab.url` use is already scoped to
  `https://*.edupage.org/*`, which is covered by `host_permissions` alone;
  normalized the two `*://*.edupage.org/*` queries to match that pattern
  exactly. No behavior change — manually verified popup dark-mode broadcast,
  settings' "reload EduPage tabs" and update-toast preview, and diagnostics
  report still work.

## 0.9.7 — 2026-07-09

- Fixed a crash in the Virtual Grade Calculator popover: for subjects whose
  grade weight isn't visible without expanding the row, the auto-detection
  logic could synthetically click our own "+" virtual-grade button (it also
  matches the "expand toggle" heuristic), re-entering the popover and
  recursing until the call stack overflowed. The toggle-candidate scan now
  skips our own injected UI, and the popover is marked "active" before async
  detection starts so its own re-entrancy guard is live throughout.

## 0.9.6 — 2026-07-09

- Internal: split the ~5,000-line `scripts/grades-enhancer.js` into feature
  modules — `grades-enhancer.js` (core/shared state), `grades-debug.js`,
  `grades-badges.js`, `grades-virtual.js`, `grades-summary.js`,
  `grades-attendance.js`, `grades-export.js`, and `grades-bootstrap.js`
  (starts everything once the other modules have loaded). No functional
  changes; each module now shares helpers/state via a `scripts/lib/ee-common.js`
  and a small shared `GE` namespace instead of one giant closure.

## 0.9.5 — 2026-07-09

- Enhancer UI strings now go through i18n instead of being hardcoded:
  the attendance-page summary (was Slovak-only, including the missing
  diacritic in "Aktuálny") and its tooltips, the entire Virtual Grades
  popover, and every grades attendance-column tooltip/placeholder (were
  English-only) — 39 new keys translated in en/sk/cs. Dropped the two
  genuinely unused locale keys (`backButton`, `experimentalTitle`); the
  other keys #48 flagged turned out to be referenced via
  `data-i18n-html`/`data-i18n-attr` and stay.
  ([#48](https://github.com/Alexosavrua/Edupage-Extras/issues/48))

## 0.9.4 — 2026-07-09

- Added grades export to .csv and .txt next to the existing JSON export —
  one row per grade with subject, date, value, weight, title and the
  subject's average (same weight resolution the projection math uses), CSV
  with UTF-8 BOM for Excel. New "Grades Export" settings toggle (default
  on) controls the whole export toolbar.
  ([#25](https://github.com/Alexosavrua/Edupage-Extras/issues/25))

## 0.9.3 — 2026-07-09

- Half-year .ics export now skips school vacation weeks, not just public
  holidays: the stable Slovak/Czech breaks (autumn, Christmas, Easter,
  summer) are skipped automatically, and a new settings field accepts pasted
  date ranges (one per line, ISO or d.m.yyyy) to exclude anything else —
  e.g. the regional spring break.
  ([#23](https://github.com/Alexosavrua/Edupage-Extras/issues/23))

## 0.9.2 — 2026-07-09

- Added two more keyboard shortcuts (assignable on the browser's extension
  shortcuts page, no default keys): "Open Edupage Extras settings" and
  "Toggle mobile responsive layout".
  ([#40](https://github.com/Alexosavrua/Edupage-Extras/issues/40))

## 0.9.1 — 2026-07-09

- Tests no longer instrument the scripts with fragile string-replace
  anchors — each tested script now exposes its internals via a deliberate
  guarded hook (`globalThis.__EE_TEST__` → `__eeTestExports`), so a refactor
  that renames an exported function fails loudly instead of silently
  no-opping. No runtime behavior change (the hook is inert in the real
  extension). ([#35](https://github.com/Alexosavrua/Edupage-Extras/issues/35))

## 0.9.0 — 2026-07-09

- Extracted shared helpers into `scripts/lib/ee-common.js` (a `globalThis.EE`
  namespace loaded first in every context — content scripts, background,
  popup/settings pages, tests). Kills the duplicated copies of the custom
  theme defaults (3×), `normalizeTheme`/`normalizeColor`/
  `normalizeCustomTheme` (3×), `parseDateOnly` (4×), `formatDate` (3×),
  slug normalization (2×) and the balanced-literal parsing helpers, so a
  future edit can't silently diverge again (the class of bug behind #19).
  No behavior change intended. ([#32](https://github.com/Alexosavrua/Edupage-Extras/issues/32))

## 0.8.26 — 2026-07-09

- Added `scripts/_template-enhancer.js` — a copy-paste skeleton for new page
  enhancers with TODO markers (top-frame/path guards, storage toggle,
  debounced observer, cleanup, live re-apply), documented in CONTRIBUTING.md
  and excluded from store packages.
  ([#33](https://github.com/Alexosavrua/Edupage-Extras/issues/33))

## 0.8.25 — 2026-07-09

- Added public `ARCHITECTURE.md` (content-script timing, FOUC theme cache,
  Activity Shield design, dual background registration, conventions) and
  `CONTRIBUTING.md` (setup, test caveats, how to add a feature, release
  flow) for contributors; both excluded from store packages.
  ([#31](https://github.com/Alexosavrua/Edupage-Extras/issues/31))

## 0.8.24 — 2026-07-09

- Fixed the Activity Shield "ActivityRedirect" protection doing nothing on
  browsers without the Navigation API (Firefox) — the beforeunload blocker
  now registers unconditionally in the top frame, and the Navigation API is
  only used as an optional refinement where available.
  ([#47](https://github.com/Alexosavrua/Edupage-Extras/issues/47))

## 0.8.23 — 2026-07-09

- Release workflow now creates a GitHub Release on every tag push, with
  notes taken from this changelog and the Chrome .zip + Firefox .xpi
  attached. The update toast's "what's new" link points at the Releases
  page again. ([#28](https://github.com/Alexosavrua/Edupage-Extras/issues/28))

## 0.8.22 — 2026-07-09

- Added GitHub issue forms (bug report matching the built-in "Report a
  Problem" diagnostic structure, feature request) and a PR checklist
  template. ([#30](https://github.com/Alexosavrua/Edupage-Extras/issues/30))

## 0.8.21 — 2026-07-09

- Added a CI workflow running unit tests and the Firefox lint on every push
  to main and on pull requests, instead of only at release-tag time.
  ([#29](https://github.com/Alexosavrua/Edupage-Extras/issues/29))

## 0.8.20 — 2026-07-09

- Fixed virtual grades and mass overrides being stored unscoped by school —
  the same numeric subject id from two different schools used in the same
  browser profile could show one school's saved virtual grades on another
  school's subject. Now scoped per-origin like the attendance stats cache
  already was, with a one-time migration for existing saved data.
  ([#49](https://github.com/Alexosavrua/Edupage-Extras/issues/49))

## 0.8.19 — 2026-07-09

- Fixed .ics export line folding measuring UTF-16 characters instead of
  UTF-8 octets — Slovak/Czech diacritic-heavy lines (lesson titles, rooms,
  teacher names) could serialize to nearly double RFC 5545's 75-octet cap,
  which strict calendar validators/CalDAV servers reject. ([#50](https://github.com/Alexosavrua/Edupage-Extras/issues/50))

## 0.8.18 — 2026-07-09

- Fixed the "what's new" update toast racing across iframes on pages with
  embedded EduPage views — it could render clipped inside a small iframe,
  or in rarer cases get suppressed entirely on the real page. Now only runs
  in the top frame. ([#46](https://github.com/Alexosavrua/Edupage-Extras/issues/46))

## 0.8.17 — 2026-07-09

- Fixed diagnostics ("Report a Problem") silently dropping every uncaught
  error/rejection on Firefox — the extension-origin check only matched
  `chrome-extension://` stacks/filenames, never Firefox's
  `moz-extension://`. ([#45](https://github.com/Alexosavrua/Edupage-Extras/issues/45))

## 0.8.16 — 2026-07-09

- Fixed a wrong-layout flash on the first page load after toggling "Mobile
  responsive layout" — the FOUC-prevention cache wasn't refreshed when that
  was the only setting changed, so the next page load painted from a stale
  cached value before self-correcting. ([#44](https://github.com/Alexosavrua/Edupage-Extras/issues/44))

## 0.8.15 — 2026-07-09

- Fixed the half-year .ics export ignoring the custom second-halfyear
  start/end dates from Settings — it now uses the same school-year
  boundaries the grades/attendance features already honor instead of the
  hardcoded Feb 1 -> Jun 30 window. ([#43](https://github.com/Alexosavrua/Edupage-Extras/issues/43))

## 0.8.14 — 2026-07-09

- Fixed "Timetable Change Highlights" not staying off — disabling it in
  settings was undone within ~10s by EduPage's own widget re-render, since
  the observer/init paths re-applied highlights without checking the
  toggle. ([#42](https://github.com/Alexosavrua/Edupage-Extras/issues/42))

## 0.8.13 — 2026-07-09

- Fixed grades-page attendance columns (Abs %, predicted attendance, overall
  summary row) showing the wrong child's numbers on parent accounts with
  multiple children — mirrors the #22 fix already applied to the standalone
  attendance page. ([#41](https://github.com/Alexosavrua/Edupage-Extras/issues/41))

## 0.8.12 — 2026-07-09

- Fixed the half-year .ics export silently dropping A/B-week alternation when the timetable preload cache was warm. ([#18](https://github.com/Alexosavrua/Edupage-Extras/issues/18))

## 0.8.11 — 2026-07-09

- Added a "Preferred Account" auto-login setting so multi-account pickers can auto-select a chosen account instead of always stopping. ([#26](https://github.com/Alexosavrua/Edupage-Extras/issues/26))

## 0.8.10 — 2026-07-09

- Added Czech public holidays to the half-year .ics export (previously only Slovak holidays were recognized). ([#27](https://github.com/Alexosavrua/Edupage-Extras/issues/27))

## 0.8.9 — 2026-07-09

- Fixed attendance percentages showing the wrong child's numbers on parent accounts with multiple children — now skips the injected row instead of guessing. ([#22](https://github.com/Alexosavrua/Edupage-Extras/issues/22))

## 0.8.8 — 2026-07-09

- Fixed a dark navy flash on page load for light-toned themes (pink, light custom) — the early anti-FOUC paint no longer forces a dark background for them. ([#20](https://github.com/Alexosavrua/Edupage-Extras/issues/20))

## 0.8.7 — 2026-07-09

- Fixed the popup's dark-mode toggle silently discarding a custom theme's table-header color. ([#19](https://github.com/Alexosavrua/Edupage-Extras/issues/19))

## 0.8.6 — 2026-07-09

- Fixed a year-rollover bug in the timetable widget's date detection around the December/January boundary (mixed 1-based/0-based month math). ([#21](https://github.com/Alexosavrua/Edupage-Extras/issues/21))

## 0.8.5 — 2026-07-09

- Fixed the ucivo CSV export missing a UTF-8 BOM, which made Excel garble Slovak/Czech diacritics. ([#24](https://github.com/Alexosavrua/Edupage-Extras/issues/24))

## 0.8.4 — 2026-07-09

- Reworked the popup and settings UI: section cards with dividers, an icon
  nav with an accent indicator, a sticky horizontal tab bar on small
  screens, and panel transitions. Popup header now shows the logo and
  version, plus a "Made by JustAlex and contributors" footer.
- Substantially improved the mobile-responsive EduPage injection: the
  sidebar collapses into a horizontal scrollable chip rail, the timetable
  strip scrolls instead of overflowing, touch targets and 16px inputs
  avoid iOS zoom-on-focus, and long text wraps instead of overflowing.
- Added a dev-only preview harness (`tests/preview/`, never shipped) for
  rendering the popup/settings pages and a mock EduPage shell without
  needing a real account or the extension runtime.
- Fixed the popup rendering as a paper-thin sliver in Chrome: the popup
  body had no explicit width while `.menu` centered itself with
  `margin: auto`, which broke Chrome's popup auto-sizing on first paint.
- Thanks to Kryptos-s for this update ([PR #36](https://github.com/Alexosavrua/Edupage-Extras/pull/36)).

## 0.8.3 — 2026-07-09

- Added copy buttons to EduPage tests (eTest): a per-question copy button
  next to the existing report/clear icons, plus a "Copy whole test" button
  that copies every question numbered as one block. Toggle in Settings →
  Curriculum Export.

## 0.8.2 — 2026-07-08

- Fixed the extension icon failing to decode ("Could not decode image") on
  the Chrome Web Store by stripping EXIF/XMP metadata that Chrome's image
  decoder rejects.

## 0.8.1 — 2026-07-08

- Further image fixes for the Chrome Web Store icon upload. (spoiler alert it did not fix anything.)

## 0.8.0 — 2026-07-07

- Added Chrome Web Store support: build/upload scripts, `CHROME_RELEASE.md`
  setup guide, and CI publishing alongside Firefox.
- Added curriculum export (`ucivo-enhancer.js`) — export the year's topic
  plan from the Učivo page as `.txt`/`.csv`.
- Improved auto-login to handle the multi-step EduPage login flow.
- Improved dark-mode styling for action buttons.

## 0.7.7 — 2026-07-07

- Style fixes for the attendance enhancer and various bug fixes.

## 0.7.6 — 2026-07-02

- Mobile-responsive layout support.
- Auto-login improvements.
- Various bug fixes.

## 0.7.5 — 2026-07-01

- Build process fixes so packaging works again; test updates.

## 0.7.4 — 2026-07-01

- Redesigned and fixed dark mode and themes.
- Added more custom theme options.
- Debug support for the responsive phone layout.

## 0.7.3 — 2026-06-29

- Firefox mobile testing update.

## 0.7.2 — 2026-06-29

- Redesigned settings navigation.
- Enhanced dark mode theme system.
- Firefox compatibility fixes.

## 0.7.1 — 2026-06-26

- Enhanced Firefox compatibility, updated extension descriptions, improved
  settings layout.

## 0.7.0 — 2026-06-26

- Firefox compatibility: `package.json` build/run/sign scripts, package
  verification, and general Firefox porting work.
