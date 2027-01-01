import { createHash } from "node:crypto";

export type DedupeClaim = "claimed" | "duplicate" | "unavailable";

export const DEDUPE_TTL_SECONDS = 600;
const DEDUPE_PREFIX = "hap:messenger:dedupe:";
const STORE_TIMEOUT_MS = 2000;

export type DedupeStoreConfig = { url: string; token: string };

/** Shared store settings. Both values are required, and the endpoint must use HTTPS. */
export function getDedupeStoreConfig(env: NodeJS.ProcessEnv = process.env): DedupeStoreConfig | null {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token || !url.startsWith("https://")) return null;
  return { url, token };
}

/**
 * Builds the shared dedupe key from a SHA-256 hash of the sender, referral and
 * event timestamp (or message id when no timestamp is present). The raw sender
 * id is never stored.
 */
export function buildDedupeKey(senderId: string, ref: string, timestamp: unknown, mid: unknown): string {
  const marker = typeof timestamp === "number" && Number.isFinite(timestamp)
    ? `t:${timestamp}`
    : typeof mid === "string" && mid ? `m:${mid}` : "";
  const digest = createHash("sha256").update(JSON.stringify([senderId, ref, marker])).digest("hex");
  return DEDUPE_PREFIX + digest;
}

/**
 * Atomically claims a delivery with `SET key 1 NX EX 600` over the Upstash REST API.
 * Returns "duplicate" when another instance already claimed the key, and
 * "unavailable" on any timeout, network, HTTP or response error so the caller can fail closed.
 */
export async function claimSharedDelivery(key: string, store: DedupeStoreConfig): Promise<DedupeClaim> {
  try {
    const response = await fetch(store.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${store.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["SET", key, "1", "NX", "EX", DEDUPE_TTL_SECONDS]),
      signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) return "unavailable";
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object" || "error" in payload || !("result" in payload)) {
      return "unavailable";
    }
    const result = (payload as { result: unknown }).result;
    if (result === "OK") return "claimed";
    if (result === null) return "duplicate";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}
