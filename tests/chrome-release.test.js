const assert = require("node:assert/strict");
const { test } = require("node:test");
const { publishChrome } = require("../scripts-dev/upload-chrome.js");

const config = {
  PUBLISHER_ID: "publisher",
  EXTENSION_ID: "extension",
  CLIENT_ID: "synthetic-client",
  CLIENT_SECRET: "synthetic-secret",
  REFRESH_TOKEN: "synthetic-refresh-token",
};
const zip = Buffer.from("synthetic archive");

test("Chrome V2 waits for an asynchronous upload before submitting the item", async (t) => {
  const responses = [
    { access_token: "synthetic-access-token" },
    { uploadState: "IN_PROGRESS" },
    { lastAsyncUploadState: "IN_PROGRESS" },
    { lastAsyncUploadState: "SUCCEEDED" },
    { state: "PENDING_REVIEW" },
  ];
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(responses.shift()));
  const pauses = [];
  assert.equal(await publishChrome(config, zip, async ms => pauses.push(ms)), "PENDING_REVIEW");
  assert.deepEqual(pauses, [3000, 3000]);

  const [oauth, upload, firstPoll, secondPoll, publish] = fetch.mock.calls.map(call => call.arguments);
  assert.equal(oauth[0], "https://oauth2.googleapis.com/token");
  assert.equal(oauth[1].body.get("grant_type"), "refresh_token");
  const item = "publishers/publisher/items/extension";
  assert.equal(upload[0], `https://chromewebstore.googleapis.com/upload/v2/${item}:upload`);
  assert.equal(upload[1].method, "POST");
  assert.equal(upload[1].body, zip);
  assert.equal(firstPoll[0], `https://chromewebstore.googleapis.com/v2/${item}:fetchStatus`);
  assert.equal(secondPoll[0], firstPoll[0]);
  assert.equal(publish[0], `https://chromewebstore.googleapis.com/v2/${item}:publish`);
  assert.equal(publish[1].headers.Authorization, "Bearer synthetic-access-token");
  assert.deepEqual(JSON.parse(publish[1].body), {});
});

test("Chrome publishing stops before submitting when the upload fails", async (t) => {
  const responses = [{ access_token: "synthetic-access-token" }, { uploadState: "FAILED" }];
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(responses.shift()));
  await assert.rejects(publishChrome(config, zip), /Package upload did not finish successfully/);
  assert.equal(fetch.mock.callCount(), 2);
});

test("Chrome publishing identifies the rejected stage without printing raw responses", async (t) => {
  const responses = [
    Response.json({ access_token: "synthetic-access-token" }),
    Response.json({ uploadState: "SUCCEEDED" }),
    Response.json({ error: { status: "FAILED_PRECONDITION", message: "private details" } }, { status: 400 }),
  ];
  t.mock.method(globalThis, "fetch", async () => responses.shift());
  await assert.rejects(publishChrome(config, zip), { message:
    "Review submission failed (HTTP 400, FAILED_PRECONDITION). Check the Chrome Web Store Developer Dashboard.",
  });
});
