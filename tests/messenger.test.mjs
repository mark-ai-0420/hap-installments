import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, test } from "node:test";
import { loadTsModule } from "./load-ts.mjs";

const { calculateInstallmentPlan, EXPENSE_CATEGORIES } = loadTsModule("src/lib/calculator.ts");
const { buildQuoteSummary, buildReferenceCode, buildMessengerQuoteReply, SAMPLE_ESTIMATE_NOTICE } = loadTsModule("src/lib/quoteSummary.ts");
const { encodeSignedQuoteRef, decodeSignedQuoteRef, verifyMetaSignature } = loadTsModule("src/lib/messengerRef.ts");
const refRoute = loadTsModule("src/app/api/messenger/ref/route.ts");
const webhook = loadTsModule("src/app/api/messenger/webhook/route.ts");

const env = {
  MESSENGER_AUTOMATION_ENABLED: "true",
  META_APP_SECRET: "test-app-secret",
  META_VERIFY_TOKEN: "test-verify-token",
  META_PAGE_ACCESS_TOKEN: "test-page-token",
  MESSENGER_REF_SECRET: "test-ref-secret",
  META_GRAPH_API_VERSION: "v22.0",
  UPSTASH_REDIS_REST_URL: "https://fake-upstash.test",
  UPSTASH_REDIS_REST_TOKEN: "test-upstash-token",
};

// Fake shared store: applies SET key 1 NX EX atomically, like Upstash over REST.
function createFakeStore() {
  const keys = new Map();
  const commands = [];
  const state = { fail: false, delay: 5, inFlight: 0, maxInFlight: 0 };
  async function handle(url, init) {
    commands.push({ url, init, command: JSON.parse(init.body) });
    state.inFlight += 1;
    state.maxInFlight = Math.max(state.maxInFlight, state.inFlight);
    try {
      await new Promise((resolve) => setTimeout(resolve, state.delay));
    } finally {
      state.inFlight -= 1;
    }
    if (state.fail) throw new Error("store offline");
    const [op, key, value, nx, ex, ttl] = JSON.parse(init.body);
    if (op !== "SET" || value !== "1" || nx !== "NX" || ex !== "EX" || ttl !== 600) {
      return Response.json({ error: "unexpected command" });
    }
    if (keys.has(key)) return Response.json({ result: null });
    keys.set(key, value);
    return Response.json({ result: "OK" });
  }
  return { keys, commands, state, handle };
}

let store = createFakeStore();
const graphCalls = [];
let graphHandler = async () => new Response();

// Routes Upstash REST calls to the fake store and Graph API calls to the recorded sender.
globalThis.fetch = async (url, init) => {
  if (String(url) === process.env.UPSTASH_REDIS_REST_URL || String(url) === "https://fake-upstash.test") {
    return store.handle(url, init);
  }
  graphCalls.push({ url: String(url), init });
  return graphHandler(url, init);
};

const original = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
beforeEach(() => {
  Object.assign(process.env, env);
  store = createFakeStore();
  graphCalls.length = 0;
  graphHandler = async () => new Response();
});
afterEach(() => {
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const quote = { category: "tuition", amount: 17000, tenure: 6, option: "A" };
const ref = encodeSignedQuoteRef(quote, env.MESSENGER_REF_SECRET);
const tuitionSummary = `HAP INSTALLMENTS INQUIRY SUMMARY
Reference Code: HAP-17K-6M-OPTA
Category: Tuition & Review
Amount Financed: ₱17,000
Tenure: 6 Months
Plan: Option A (1st Month Upfront)
Monthly Payment: ₱3,344/mo
Final Month (Month 6): ₱3,340 (rounded adjustment)
Upfront Due: ₱3,344
Total Installments: ₱20,060`;

function signature(body) {
  return "sha256=" + createHmac("sha256", env.META_APP_SECRET).update(body).digest("hex");
}

test("Meta signatures authenticate the exact raw text", () => {
  const raw = '{ "object": "page", "text": "₱" }';
  const header = signature(raw);
  assert.ok(verifyMetaSignature(raw, header, env.META_APP_SECRET));
  assert.equal(verifyMetaSignature(raw, header, "wrong-secret"), false);
  assert.equal(verifyMetaSignature(raw.trimEnd() + "\n", header, env.META_APP_SECRET), false);
  for (const bad of [null, "", header.slice(1), header.slice(0, -1), header + "0", "sha256=" + "z".repeat(64)]) {
    assert.equal(verifyMetaSignature(raw, bad, env.META_APP_SECRET), false);
  }
});

test("signed refs round trip within Messenger limits", () => {
  for (const { id } of EXPENSE_CATEGORIES) {
    for (const amount of [5000, 17000, 100000]) {
      for (const tenure of [3, 6]) {
        for (const option of ["A", "B"]) {
          const input = { category: id, amount, tenure, option };
          const token = encodeSignedQuoteRef(input, env.MESSENGER_REF_SECRET);
          assert.match(token, /^q1-[A-Za-z0-9_-]+-[A-Za-z0-9_-]{16}$/);
          assert.ok(token.length <= 100);
          assert.deepEqual(decodeSignedQuoteRef(token, env.MESSENGER_REF_SECRET), input);
        }
      }
    }
  }
});

test("rejects legacy, malformed, tampered and correctly signed but invalid refs", () => {
  const invalid = [
    null, "calc_HAP-17K-6M-OPTA", "elig_tuition_ready", "nav_cta",
    ref.replace("17000", "18000"), ref.slice(0, -1) + (ref.endsWith("a") ? "b" : "a"),
    ref + "!", ref.slice(0, -1), ref + "x".repeat(100),
  ];
  for (const payload of ["tuition-4999-6-A", "tuition-100001-6-A", "tuition-5000.5-6-A",
    "tuition-17000-12-A", "tuition-17000-6-C", "unknown-17000-6-A"]) {
    const data = "q1-" + payload;
    const sig = createHmac("sha256", env.MESSENGER_REF_SECRET).update(data).digest("base64url").slice(0, 16);
    invalid.push(data + "-" + sig);
  }
  for (const token of invalid) assert.equal(decodeSignedQuoteRef(token, env.MESSENGER_REF_SECRET), null);
  assert.equal(decodeSignedQuoteRef(ref, "wrong-secret"), null);
});

test("quote lines match the calculator for both options and rounding cases", () => {
  assert.equal(buildQuoteSummary("Tuition & Review", calculateInstallmentPlan(17000, 6, "A")), tuitionSummary);
  assert.equal(buildQuoteSummary("Travel & Flights", calculateInstallmentPlan(15000, 3, "A")), `HAP INSTALLMENTS INQUIRY SUMMARY
Reference Code: HAP-15K-3M-OPTA
Category: Travel & Flights
Amount Financed: ₱15,000
Tenure: 3 Months
Plan: Option A (1st Month Upfront)
Monthly Payment: ₱5,450/mo
Upfront Due: ₱5,450
Total Installments: ₱16,350`);
  assert.equal(buildQuoteSummary("Gadgets & Tech", calculateInstallmentPlan(5000, 3, "B")), `HAP INSTALLMENTS INQUIRY SUMMARY
Reference Code: HAP-5K-3M-OPTB
Category: Gadgets & Tech
Amount Financed: ₱5,000
Tenure: 3 Months
Plan: Option B (1-Month Service Fee Upfront)
Monthly Payment: ₱1,817/mo
Final Month (Month 3): ₱1,816 (rounded adjustment)
Upfront Due: ₱150
Total Installments: ₱5,450
Total Cash Out (incl. Day 0 fee): ₱5,600`);
  assert.equal(buildReferenceCode(calculateInstallmentPlan(17500, 6, "B")), "HAP-18K-6M-OPTB");
});

const base = "https://example.test/api/messenger";
const challenge = new Request(base + "/webhook?hub.mode=subscribe&hub.verify_token=test-verify-token&hub.challenge=12345");
const referral = { sender: { id: "test-sender" }, referral: { ref } };
const page = { object: "page", entry: [{ messaging: [referral] }] };

function post(data, header) {
  const body = typeof data === "string" ? data : JSON.stringify(data);
  return webhook.POST(new Request(base + "/webhook", {
    method: "POST", body, headers: { "X-Hub-Signature-256": header ?? signature(body) },
  }));
}

async function getRef(params) {
  const result = refRoute.GET(new Request(base + "/ref?" + new URLSearchParams(params)));
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("cache-control"), "no-store");
  return result.json();
}

test("disabled flag or missing credentials disable all routes", async () => {
  for (const key of Object.keys(env).filter((key) => key !== "META_GRAPH_API_VERSION")) {
    for (const value of [undefined, "", " "]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
      assert.deepEqual(await getRef(quote), { enabled: false });
      assert.equal(webhook.GET(challenge).status, 404);
      assert.equal((await post(page)).status, 404);
    }
    process.env[key] = env[key];
  }
  process.env.MESSENGER_AUTOMATION_ENABLED = "TRUE";
  assert.equal((await post(page)).status, 404);
  assert.equal(graphCalls.length, 0);
});

test("ref route signs only valid input", async () => {
  assert.deepEqual(await getRef(quote), { enabled: true, ref });
  for (const invalid of [{ amount: 4999 }, { amount: 100001 }, { amount: "5e3" },
    { amount: 5000.5 }, { tenure: 12 }, { option: "C" }, { category: "other" }]) {
    assert.deepEqual(await getRef({ ...quote, ...invalid }), { enabled: false });
  }
  assert.deepEqual(await getRef({}), { enabled: false });
});

test("GET verifies the subscription challenge", async () => {
  const result = webhook.GET(challenge);
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("content-type"), "text/plain");
  assert.equal(await result.text(), "12345");
  for (const url of [challenge.url.replace("subscribe", "other"), challenge.url.replace("test-verify-token", "wrong"),
    challenge.url.replace("test-verify-token", "test-verify-tokem"), base + "/webhook"]) {
    assert.equal(webhook.GET(new Request(url)).status, 403);
  }
});

test("POST rejects invalid signatures before parsing, bad JSON and non-page objects", async () => {
  assert.equal((await post(page, signature("tampered"))).status, 403);
  assert.equal((await post("{", "bad")).status, 403);
  assert.equal((await post("{")).status, 400);
  assert.equal((await post({ object: "other" })).status, 404);
  assert.equal(graphCalls.length, 0);
});

test("POST delivers exact quotes for all referral locations across entries", async () => {
  const events = [
    referral,
    { sender: { id: "test-postback" }, postback: { referral: { ref } } },
    { sender: { id: "test-message" }, message: { referral: { ref } } },
  ];
  const response = await post({ object: "page", entry: events.map((event) => ({ messaging: [event] })) });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "EVENT_RECEIVED");
  assert.equal(graphCalls.length, events.length);
  for (const [index, call] of graphCalls.entries()) {
    const { url, init } = call;
    assert.equal(url, "https://graph.facebook.com/v22.0/me/messages");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.Authorization, "Bearer test-page-token");
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(init.body), {
      recipient: events[index].sender, messaging_type: "RESPONSE", message: { text: `${tuitionSummary}\n\n${SAMPLE_ESTIMATE_NOTICE}` },
    });
  }
});

test("POST ignores irrelevant events and unusable refs", async () => {
  const messaging = [
    { ...referral, message: { is_echo: true } }, { ...referral, delivery: {} },
    { ...referral, read: {} }, { ...referral, sender: {} }, { ...referral, sender: { id: "" } },
    { ...referral, referral: { ref: "nav_cta" } }, { ...referral, referral: { ref: ref + "x" } },
    null, {},
  ];
  const result = await post({ object: "page", entry: [null, {}, { messaging }] });
  assert.equal(result.status, 200);
  assert.equal(await result.text(), "EVENT_RECEIVED");
  assert.equal(graphCalls.length, 0);
});

test("Send API failures are acknowledged with generic logging and a safe default version", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  graphHandler = async () => new Response(null, { status: 500 });
  delete process.env.META_GRAPH_API_VERSION;
  const failed = await post({ object: "page", entry: [{ messaging: [{ ...referral, timestamp: 1 }] }] });
  assert.equal(failed.status, 200);
  assert.equal(await failed.text(), "EVENT_RECEIVED");
  process.env.META_GRAPH_API_VERSION = "invalid/path";
  graphHandler = async () => { throw new Error("private details"); };
  const rejected = await post({ object: "page", entry: [{ messaging: [{ ...referral, timestamp: 2 }] }] });
  assert.equal(rejected.status, 200);
  assert.equal(await rejected.text(), "EVENT_RECEIVED");
  assert.equal(graphCalls.length, 2);
  for (const call of graphCalls) {
    assert.equal(call.url, "https://graph.facebook.com/v21.0/me/messages");
  }
  assert.deepEqual(log.mock.calls.map((call) => call.arguments), [
    ["Messenger quote delivery failed"], ["Messenger quote delivery failed"],
  ]);
});

test("Send API requests carry an abort deadline and a stalled send is still acknowledged", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  graphHandler = (_url, init) => new Promise((_resolve, reject) => {
    if (!init?.signal) {
      reject(new Error("missing abort signal"));
      return;
    }
    init.signal.addEventListener("abort", () => reject(init.signal.reason ?? new Error("aborted")));
  });
  const started = Date.now();
  const response = await post({ object: "page", entry: [{ messaging: [{ ...referral, timestamp: 77 }] }] });
  const elapsed = Date.now() - started;
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "EVENT_RECEIVED");
  assert.equal(graphCalls.length, 1);
  assert.ok(graphCalls[0].init.signal instanceof AbortSignal);
  assert.ok(elapsed < 8000, "stalled send held the webhook for " + elapsed + "ms");
  assert.deepEqual(log.mock.calls.map((call) => call.arguments), [["Messenger quote delivery failed"]]);
});

test("automated reply keeps the clipboard summary and adds the existing sample-estimate notice", () => {
  const plan = calculateInstallmentPlan(17000, 6, "A");
  assert.equal(SAMPLE_ESTIMATE_NOTICE, "All figures are sample estimates subject to document review and approval.");
  assert.equal(buildMessengerQuoteReply("Tuition & Review", plan), `${buildQuoteSummary("Tuition & Review", plan)}\n\n${SAMPLE_ESTIMATE_NOTICE}`);
  assert.equal(buildQuoteSummary("Tuition & Review", plan), tuitionSummary);
});

test("POST sends a repeated referral delivery only once", async () => {
  const repeated = { object: "page", entry: [{ messaging: [{ ...referral, sender: { id: "test-retry" }, timestamp: 1700000000000 }] }] };
  assert.equal((await post(repeated)).status, 200);
  assert.equal((await post(repeated)).status, 200);
  assert.equal(graphCalls.length, 1);
  const later = { object: "page", entry: [{ messaging: [{ ...referral, sender: { id: "test-retry" }, timestamp: 1700000060000 }] }] };
  assert.equal((await post(later)).status, 200);
  assert.equal(graphCalls.length, 2);
});

test("missing or non-HTTPS shared dedupe store keeps automation off", async () => {
  for (const key of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) {
    for (const value of [undefined, "", " "]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
      assert.deepEqual(await getRef(quote), { enabled: false });
      assert.equal(webhook.GET(challenge).status, 404);
      assert.equal((await post(page)).status, 404);
    }
    process.env[key] = env[key];
  }
  process.env.UPSTASH_REDIS_REST_URL = "http://fake-upstash.test";
  assert.deepEqual(await getRef(quote), { enabled: false });
  assert.equal((await post(page)).status, 404);
  assert.equal(graphCalls.length, 0);
  assert.equal(store.commands.length, 0);
});

test("dedupe uses an atomic SET NX EX 600 on a hash that never contains the sender id", async () => {
  const event = { object: "page", entry: [{ messaging: [{ ...referral, sender: { id: "psid-1234567890" }, timestamp: 1700000000000 }] }] };
  assert.equal((await post(event)).status, 200);
  assert.equal(graphCalls.length, 1);
  assert.equal(store.commands.length, 1);
  const [{ url, init, command }] = store.commands;
  assert.equal(url, env.UPSTASH_REDIS_REST_URL);
  assert.equal(init.method, "POST");
  assert.equal(init.headers.Authorization, "Bearer test-upstash-token");
  assert.deepEqual([command[0], command[2], command[3], command[4], command[5]], ["SET", "1", "NX", "EX", 600]);
  assert.match(command[1], /^hap:messenger:dedupe:[a-f0-9]{64}$/);
  for (const key of store.keys.keys()) {
    assert.ok(!key.includes("psid-1234567890"));
    assert.ok(!key.includes(ref));
  }
});

test("two concurrent deliveries of the same referral send the quote only once", async () => {
  const repeated = { object: "page", entry: [{ messaging: [{ ...referral, sender: { id: "test-concurrent" }, timestamp: 1700000000000 }] }] };
  const results = await Promise.all([post(repeated), post(repeated)]);
  assert.deepEqual(results.map((result) => result.status), [200, 200]);
  assert.equal(store.commands.length, 2);
  assert.equal(graphCalls.length, 1);
});

test("a retry with the same message id and no timestamp is deduplicated", async () => {
  const withMid = { object: "page", entry: [{ messaging: [{ sender: { id: "test-mid" }, message: { mid: "mid.abc", referral: { ref } } }] }] };
  assert.equal((await post(withMid)).status, 200);
  assert.equal((await post(withMid)).status, 200);
  assert.equal(graphCalls.length, 1);
  const otherMid = { object: "page", entry: [{ messaging: [{ sender: { id: "test-mid" }, message: { mid: "mid.def", referral: { ref } } }] }] };
  assert.equal((await post(otherMid)).status, 200);
  assert.equal(graphCalls.length, 2);
});

test("dedupe store errors fail closed without sending and ask Meta to retry", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const event = { object: "page", entry: [{ messaging: [{ ...referral, sender: { id: "test-store-down" }, timestamp: 5 }] }] };
  store.state.fail = true;
  const down = await post(event);
  assert.equal(down.status, 503);
  assert.equal(graphCalls.length, 0);

  store.state.fail = false;
  const original = store.handle;
  store.handle = async () => new Response("nope", { status: 500 });
  assert.equal((await post(event)).status, 503);
  store.handle = async () => Response.json({ error: "ERR unauthorized" });
  assert.equal((await post(event)).status, 503);
  store.handle = async () => Response.json({ result: "WEIRD" });
  assert.equal((await post(event)).status, 503);
  store.handle = original;
  assert.equal(graphCalls.length, 0);
  assert.deepEqual(log.mock.calls.map((call) => call.arguments), Array(4).fill(["Messenger quote dedupe store unavailable"]));

  // Meta's retry succeeds once the store is back.
  assert.equal((await post(event)).status, 200);
  assert.equal(graphCalls.length, 1);
});

function batchOf(count, prefix) {
  return {
    object: "page",
    entry: [{
      messaging: Array.from({ length: count }, (_, index) => ({
        ...referral,
        sender: { id: prefix + "-" + index },
        timestamp: 1000 + index,
      })),
    }],
  };
}

test("a six-event batch claims in parallel and acknowledges within the budget", async () => {
  store.state.delay = 800;
  const started = Date.now();
  const response = await post(batchOf(6, "batch-slow"));
  const elapsed = Date.now() - started;
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "EVENT_RECEIVED");
  assert.equal(graphCalls.length, 6);
  assert.equal(store.commands.length, 6);
  assert.ok(store.state.maxInFlight > 1, "claims ran one after another");
  assert.equal(store.state.maxInFlight, 6, "every event in the batch starts together");
  assert.ok(elapsed < 3000, "six-event batch took " + elapsed + "ms");
});

test("a repeated event inside one batch still sends the quote only once", async () => {
  const repeated = { ...referral, sender: { id: "batch-repeat" }, timestamp: 42 };
  const response = await post({ object: "page", entry: [{ messaging: [repeated, repeated, repeated] }] });
  assert.equal(response.status, 200);
  assert.equal(graphCalls.length, 1);
});

test("a failing store on a six-event batch sends nothing, asks for a retry, and stays within the budget", async (t) => {
  t.mock.method(console, "error", () => {});
  store.state.fail = true;
  store.state.delay = 1500;
  const started = Date.now();
  const response = await post(batchOf(6, "batch-down"));
  const elapsed = Date.now() - started;
  assert.equal(response.status, 503);
  assert.equal(graphCalls.length, 0);
  assert.ok(elapsed < 3200, "failing store held the webhook for " + elapsed + "ms");
});

test("a slow store still answers every event in a six-event batch, and a retry sends nothing twice", async () => {
  store.state.delay = 1100;
  const batch = batchOf(6, "batch-retry");
  let started = Date.now();
  const first = await post(batch);
  const firstElapsed = Date.now() - started;
  assert.equal(first.status, 200);
  assert.equal(graphCalls.length, 6);
  assert.ok(firstElapsed < 3000, "first delivery took " + firstElapsed + "ms");

  started = Date.now();
  const retry = await post(batch);
  const retryElapsed = Date.now() - started;
  assert.equal(retry.status, 200);
  assert.equal(graphCalls.length, 6, "retry sent a quote again");
  assert.ok(retryElapsed < 3000, "retry took " + retryElapsed + "ms");
});

test("a store slower than its own timeout fails closed for the whole batch within the budget", async (t) => {
  t.mock.method(console, "error", () => {});
  store.state.fail = true;
  store.state.delay = 2600;
  const started = Date.now();
  const response = await post(batchOf(6, "batch-veryslow"));
  const elapsed = Date.now() - started;
  // The fake store ignores aborts, so this measures the handler waiting on the slowest claim only.
  assert.equal(response.status, 503);
  assert.equal(graphCalls.length, 0);
  assert.ok(elapsed < 3200, "slow store held the webhook for " + elapsed + "ms");
});
