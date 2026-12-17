# Contributing

Thanks for trying to improve Edupage Extras! Start with
[ARCHITECTURE.md](ARCHITECTURE.md) for how the extension is put together.

## Setup

```sh
git clone https://github.com/JustAlex0000/Edupage-Extras
cd Edupage-Extras
npm ci
```

There is no build step for development — load the repo directory directly:

- **Chrome/Edge:** `chrome://extensions` → enable Developer mode → "Load
  unpacked" → pick the repo root.
- **Firefox:** `npm run run:firefox` (web-ext launches a profile with the
  extension), or `about:debugging` → "Load Temporary Add-on" →
  `manifest.json`.

### Optional clock helper on Windows

Use this only to test changing the extension name in an unpacked Brave
installation. The toolbar clock works without a native host.

1. Load the checkout in `brave://extensions` with Developer mode enabled.
   Keep that mode enabled so Brave can reload the unpacked extension.
2. With **Stealth mode** off, run `node scripts-dev/local-clock.js install`
   from the repository root. This adds `nativeMessaging` to the local
   `manifest.json` and registers a host for the current Windows user. The
   launcher points at this checkout and the Node executable used for setup.
3. Reload the extension once in Brave. Under **Settings → Appearance**, turn
   on **Stealth mode** and check the name in `brave://extensions`. Open Settings
   from the clock and turn the mode off to restore Edupage Extras. Each
   successful switch reloads the extension. Refresh existing
   EduPage tabs when safe to reconnect their content scripts.
4. Before moving the checkout or staging a manifest change, turn the switch
   off, run `node scripts-dev/local-clock.js remove` from the same directory
   and reload the extension. Review `git diff -- manifest.json` to confirm
   that the local name and permission changes are gone.

If a name change fails, check that the unpacked extension still uses the
folder where you installed the helper. The host registration depends on the
folder path. See [the toolbar architecture](ARCHITECTURE.md#toolbar-clock)
for the message format and package exclusions.

## Tests

```sh
npm test
```

Node's built-in test runner over `tests/*.test.js`. Tests read content-script
source and run it in a `vm` sandbox with stubbed `chrome.*`. Tested scripts
expose internals via a guarded hook (`if (globalThis.__EE_TEST__)
globalThis.__eeTestExports = {…}`) — if you rename or move an exported
function, update that export list in the same change; a missing name fails
loudly. Run `npm test` after touching any file that has a matching
`tests/*.test.js`.

Browser regressions run against both Chromium and Firefox with synthetic local
fixtures, including the full unpacked extension installed through each browser's
extension API. They do not use a personal browser profile or school account:

```sh
npx playwright install chromium firefox
npm run test:browser
```

Use `PLAYWRIGHT_BROWSERS_PATH` for a custom browser-cache location. Set
`EE_HEADED_BROWSER_TESTS=1` to run activity scheduling checks in desktop windows.
Browser tests exercise default-off/on/off activity behavior, native callback
migration, direct namespace removal without callback wrappers, diagnostic redaction,
attendance render settling, and obsolete AI response rejection.

To check the toolbar clock and eTest behavior, run these tests from the repository root.

```sh
node --test tests/local-clock.test.js tests/etest-enhancer.test.js tests/etest-results.test.js
node --test tests-browser/toolbar.test.js tests-browser/page-behavior.test.js
```

The Chromium toolbar test uses a staged copy without the native host. Check the
icon, tooltip and return to the standard popup manually in Chrome and Firefox.
For eTest, check a choice question without a paragraph, a dropdown and a fill-in
question with a missing middle suggestion. Release Shift and confirm that
the preview disappears, native placeholders return and answers stay unchanged.
With **Show My Test Answers** enabled, check that reopening the results shows
no extension banner. Live school skins, monitoring and sleep/resume still need
an authorized manual check.

`npm run lint:firefox` runs web-ext lint (also run by CI on every push/PR).
CI also builds and verifies the Firefox and Chrome archives. Both builders stage
the same explicit shipping allowlist, so ignored local files cannot enter a
store package.

## Conventions

- Storage keys: camelCase, new keys prefixed `ee` (for example,
  `eeFeatureEnabled`); legacy unprefixed keys stay as-is.
- DOM ids/classes the extension injects: `ee-` prefix.
- Theme colors: use the `--ee-*` CSS variables, never hardcoded colors.
- Firefox-specific behavior: gate behind `IS_FIREFOX` in `background.js` /
  `window.eeI18n.isFirefox` in menu pages.
- Tests assert structural invariants (switch markup, a11y labels) as well as
  parsing logic — update them when touching `menu/` markup.
- Plain commit messages; **no `Co-Authored-By` or similar trailers.**

## Adding a feature (enhancer)

Every page enhancer follows the same skeleton — top-frame guard → path guard
→ storage toggle key → MutationObserver with debounce → `enhance()` →
cleanup when disabled → `storage.onChanged` re-apply. Start from
[`scripts/_template-enhancer.js`](scripts/_template-enhancer.js) (a
copy-paste skeleton with TODO markers, excluded from store packages) or see
existing enhancers in `scripts/` (e.g. `ucivo-enhancer.js`).

A new feature touches four places:

1. `manifest.json` — add the script to the content-script `js` array.
2. `menu/settings.html` + `menu/settings.js` — a settings row with a toggle.
3. `_locales/en`, `_locales/sk`, `_locales/cs` — strings for the toggle
   label/description (all three locales must keep identical key sets).
4. `tests/` — a test covering the new parsing/markup.

Decide default-on vs default-off: cosmetic/enhancement features that are safe
everywhere default on; anything that changes page behavior or is
school-specific defaults off.

## Releases

(Maintainer-only.) Never hand-edit the version in `package.json` or
`manifest.json`:

1. Add a `## X.Y.Z — YYYY-MM-DD` section at the top of `CHANGELOG.md`.
   Move the entries shipping in this release out of `Unreleased` into that
   section. Remove the `Unreleased` heading if it is empty.
2. `npm version patch|minor|major --no-git-tag-version` — the `version`
   lifecycle hook syncs `manifest.json` and stages it.
3. Commit as `upd X.Y.Z <description>` (changelog + bump in the same
   commit).
4. `git tag vX.Y.Z` — must exactly match `package.json`; the workflow's
   guard step fails the run otherwise.
5. `git push origin main vX.Y.Z` — push only the intended version tag. It triggers
   `.github/workflows/release.yml`: validate the tag/version/changelog, run unit
   and Chrome/Firefox browser tests, lint, and build/verify both packages.
   After validation, the workflow creates the GitHub Release with the Chrome
   ZIP and source downloads and submits the Chrome package for store review.
6. Check the release workflow (`gh run watch`). To trigger store submission
   from a manual workflow run, select the version tag and enable `publish_chrome`.

The Chrome publishing job uses the Chrome Web Store V2 API. Set the GitHub
Actions variable `CWS_PUBLISHER_ID` to the ID in the Chrome Developer Dashboard
under **Publisher → Settings**. Keep the existing extension ID and OAuth
credentials in Actions secrets. The store job is skipped when the publisher ID
is unset. For local publishing, pass the publisher ID as
`PUBLISHER_ID` alongside `EXTENSION_ID`, `CLIENT_ID`, `CLIENT_SECRET`, and
`REFRESH_TOKEN`.

Firefox publication is paused following Mozilla's moderation decision. Tags do
not submit to AMO. Once Mozilla permits resubmission, explicitly set the repository
Actions variable `AMO_PUBLISH_ENABLED` to `true` and manually run
`.github/workflows/firefox-release.yml` against a version tag containing the new
workflow. It independently checks, builds, verifies and signs the Firefox package.
Leave the variable unset or false while the decision is unresolved. This manual
workflow does not submit to Chrome or change GitHub Releases. Store descriptions,
translations and privacy declarations are separate from package publication.

## Toolchain advisory boundary

The upgraded toolchain removes the audit's critical advisories. `node-forge` is
still pulled in by web-ext's Android ADB tooling and has no released fix for
[GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv).
This repository's desktop Firefox wrapper selects `firefox-desktop`; Android ADB
operations are not part of the validation workflow. The inherited npm-audit entries
are retained and must not be hidden by an unsafe downgrade or an unreviewed
cryptographic patch. None of these development dependencies ship in either browser
archive. Recheck the advisory and upgrade when a patched release is available.

## Licensing contributions

New contributions are submitted under **AGPL-3.0-only**, the project's license
in [LICENSE](LICENSE). Contributors retain their copyright; contributing does
not assign ownership. Preserve the existing notices in [NOTICE](NOTICE).
Do not import code under incompatible terms. Previously published MIT code
retains its MIT permissions; this change does not revoke earlier grants.

When distributing a build, provide its corresponding source under the applicable
license terms, including local modifications and the build scripts. For official
releases, link to the exact release tag or commit rather than a moving branch.
