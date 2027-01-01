import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTsModule } from "./load-ts.mjs";

const nextConfig = loadTsModule("next.config.ts").default;

const { buildMessengerUrl } = loadTsModule("src/lib/messenger.ts");

test("builds Messenger links with sanitized reference codes", () => {
  assert.equal(buildMessengerUrl(), "https://m.me/hap.installments");
  assert.equal(buildMessengerUrl(""), "https://m.me/hap.installments");
  assert.equal(buildMessengerUrl("???"), "https://m.me/hap.installments");
  assert.equal(buildMessengerUrl("calc_HAP-17K-6M-OPTA"), "https://m.me/hap.installments?ref=calc_HAP-17K-6M-OPTA");
  assert.equal(buildMessengerUrl("a&b=c /"), "https://m.me/hap.installments?ref=abc");
  assert.equal(buildMessengerUrl("x".repeat(150)), "https://m.me/hap.installments?ref=" + "x".repeat(100));
});

test("applies security headers to every route", async () => {
  assert.equal(nextConfig.poweredByHeader, false);
  const rules = await nextConfig.headers();
  const global = rules.find((rule) => rule.source === "/(.*)");
  assert.ok(global);
  const headers = Object.fromEntries(global.headers.map(({ key, value }) => [key.toLowerCase(), value]));

  assert.equal(headers["strict-transport-security"], "max-age=63072000; includeSubDomains; preload");
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["x-frame-options"], "SAMEORIGIN");
  assert.equal(headers["referrer-policy"], "strict-origin-when-cross-origin");

  const permissions = headers["permissions-policy"].split(",").map((item) => item.trim());
  for (const denied of ["camera=()", "microphone=()", "geolocation=()", "payment=()", "usb=()", "browsing-topics=()"]) {
    assert.ok(permissions.includes(denied), denied);
  }
  assert.ok(permissions.includes("clipboard-write=(self)"));

  const csp = Object.fromEntries(
    headers["content-security-policy"]
      .split(";")
      .map((directive) => directive.trim().split(/\s+/))
      .filter((parts) => parts[0])
      .map(([name, ...values]) => [name, values]),
  );
  assert.deepEqual(csp["default-src"], ["'self'"]);
  assert.deepEqual(csp["script-src"], ["'self'", "'unsafe-inline'"]);
  assert.deepEqual(csp["img-src"], ["'self'", "data:"]);
  assert.deepEqual(csp["connect-src"], ["'self'"]);
  assert.deepEqual(csp["object-src"], ["'none'"]);
  assert.deepEqual(csp["frame-src"], ["'none'"]);
  assert.deepEqual(csp["worker-src"], ["'none'"]);
  assert.deepEqual(csp["manifest-src"], ["'self'"]);
  assert.deepEqual(csp["base-uri"], ["'self'"]);
  assert.deepEqual(csp["form-action"], ["'self'"]);
  assert.deepEqual(csp["frame-ancestors"], ["'self'"]);
  assert.ok("upgrade-insecure-requests" in csp);
});
