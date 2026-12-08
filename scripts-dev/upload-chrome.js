#!/usr/bin/env node
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");

const { version } = require("../package.json");
const zipPath = path.join(__dirname, "..", "web-ext-artifacts", `edupage_extras-${version}-chrome.zip`);

async function request(stage, url, options) {
  let response;
  try {
    response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new Error(`${stage} could not reach Google. Check the Developer Dashboard before retrying.`);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const status = data?.error?.status ?? data?.error;
    const label = typeof status === "string" && /^[A-Z_]{1,48}$/i.test(status) ? `, ${status}` : "";
    throw new Error(`${stage} failed (HTTP ${response.status}${label}). Check the Chrome Web Store Developer Dashboard.`);
  }
  if (!data || typeof data !== "object") throw new Error(`${stage} returned an invalid response.`);
  return data;
}

async function publishChrome(env, zip, wait = delay) {
  const { PUBLISHER_ID, EXTENSION_ID, CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN } = env;
  if (!PUBLISHER_ID || !EXTENSION_ID || !CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    throw new Error("Chrome Web Store publisher ID, extension ID or OAuth credentials are missing.");
  }
  const item = `publishers/${encodeURIComponent(PUBLISHER_ID)}/items/${encodeURIComponent(EXTENSION_ID)}`;
  const api = "https://chromewebstore.googleapis.com";
  const oauth = await request("OAuth token refresh", "https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: CLIENT_ID, client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN, grant_type: "refresh_token",
    }),
  });
  if (typeof oauth.access_token !== "string" || !oauth.access_token) {
    throw new Error("OAuth token refresh returned no access token.");
  }
  const headers = { Authorization: `Bearer ${oauth.access_token}` };
  const upload = await request("Package upload", `${api}/upload/v2/${item}:upload`, {
    method: "POST", headers: { ...headers, "Content-Type": "application/zip" }, body: zip,
  });

  let state = upload.uploadState;
  for (let attempt = 0; state === "IN_PROGRESS" && attempt < 20; attempt++) {
    await wait(3_000);
    const status = await request("Upload status check", `${api}/v2/${item}:fetchStatus`, { headers });
    state = status.lastAsyncUploadState;
  }
  if (state !== "SUCCEEDED") throw new Error("Package upload did not finish successfully. Check the Developer Dashboard.");

  const submission = await request("Review submission", `${api}/v2/${item}:publish`, {
    method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: "{}",
  });
  if (!["PENDING_REVIEW", "STAGED", "PUBLISHED", "PUBLISHED_TO_TESTERS"].includes(submission.state)) {
    throw new Error("Chrome Web Store did not confirm the submission. Check the Developer Dashboard.");
  }
  return submission.state;
}

if (require.main === module) {
  readFile(zipPath)
    .then(zip => publishChrome(process.env, zip))
    .then(state => console.log(`Chrome Web Store submission state: ${state}`))
    .catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
}

module.exports = { publishChrome };
