# Edupage Extras Privacy Policy

Last updated December 9, 2026.

## Usage analytics

Edupage Extras uses an Umami server at `analytics.kryptosss.xyz`
to measure extension usage. When analytics are enabled, the extension sends an
HTTPS request with a fixed extension identifier and a generic pageview when
an EduPage page loads. It also sends an event when Stay Active Mode is enabled
or disabled or when its test page is opened.

The server receives the request IP address and browser user agent. Analytics
requests omit cookies, credentials, referrers, actual EduPage URLs, school
names, page content, and account details.

Analytics are on by default in Chromium browsers if you haven't set a preference.
You can turn them off in **Settings → Privacy → Usage analytics**. Version 1.1.8
is opt-in. Firefox requires you to enable analytics and grant the optional
**Technical and interaction data** permission before sending events.

## Data processed in your browser

The extension reads data already available in EduPage to display grades,
attendance, timetables, and other enhancements. Settings and attendance and
timetable caches are stored locally. Timetable exports are generated locally.
The extension does not collect EduPage login credentials.

If you enable test saving and save a test, the browser profile stores the
question text, recorded answers, readable question images, school origin,
and capture timestamps. You can delete saved tests from the extension.
Diagnostics are generated locally and can be exported or shared by you.

## Optional external requests

- **Update checks.** When enabled, the extension requests public version
  information from GitHub. GitHub receives ordinary network request metadata.
- **Optional AI features.** Test Question Helper sends the selected question
  when you request help. If you enable and start Automatic test filling, it
  can send multiple already loaded questions, one request per processed question.
  Each request can include question text, supported answer options or interaction
  structure, recorded answers, and saved reference text if enabled. Provider
  credentials are stored in your browser and used to authenticate to the selected
  service. Cloud providers include OpenAI, Google Gemini, NVIDIA, OpenRouter, and
  DeepSeek. Their privacy and retention policies apply to requests they receive.
  Ollama and LM Studio use a local endpoint on your device.

## Questions and data requests

For privacy questions or requests about analytics data, contact the maintainers
through the [Edupage Extras issue tracker](https://github.com/JustAlex0000/Edupage-Extras/issues).
Please keep personal information out of public issues.
