import { calculateInstallmentPlan, EXPENSE_CATEGORIES } from "@/lib/calculator";
import {
  decodeSignedQuoteRef,
  getMessengerConfig,
  verifyMetaSignature,
  verifyWebhookToken,
} from "@/lib/messengerRef";
import { buildDedupeKey, claimSharedDelivery } from "@/lib/messengerDedupe";
import { buildMessengerQuoteReply } from "@/lib/quoteSummary";

export const runtime = "nodejs";

// Upper bound for one Send API call.
const SEND_TIMEOUT_MS = 3000;
// Whole-handler budget so Meta gets its acknowledgment quickly whatever the batch size.
const WEBHOOK_BUDGET_MS = 3000;
// Independent referral events are claimed and answered in parallel, a few at a time.
const CLAIM_CONCURRENCY = 4;
// Do not start another claim unless a full store timeout still fits in the budget.
const MIN_CLAIM_WINDOW_MS = 2000;

export function GET(request: Request) {
  const config = getMessengerConfig();
  if (!config) return new Response(null, { status: 404 });

  const params = new URL(request.url).searchParams;
  const challenge = params.get("hub.challenge");
  if (params.get("hub.mode") !== "subscribe" || !challenge ||
    !verifyWebhookToken(params.get("hub.verify_token"), config.verifyToken)) {
    return new Response(null, { status: 403 });
  }
  return new Response(challenge, { headers: { "Content-Type": "text/plain" } });
}

async function sendQuote(id: string, text: string, version: string, pageToken: string, timeoutMs: number) {
  try {
    const response = await fetch(`https://graph.facebook.com/${version}/me/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pageToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient: { id }, messaging_type: "RESPONSE", message: { text } }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
      redirect: "error",
    });
    if (response.ok) return;
  } catch {
    // Acknowledge the webhook even if the Send API is unreachable.
  }
  console.error("Messenger quote delivery failed");
}

export async function POST(request: Request) {
  const config = getMessengerConfig();
  if (!config) return new Response(null, { status: 404 });

  const raw = await request.text();
  if (!verifyMetaSignature(raw, request.headers.get("X-Hub-Signature-256"), config.appSecret)) {
    return new Response(null, { status: 403 });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (body?.object !== "page") return new Response(null, { status: 404 });

  type QuoteJob = { id: string; key: string; text: string };
  const jobs: QuoteJob[] = [];
  for (const entry of Array.isArray(body.entry) ? body.entry : []) {
    if (!Array.isArray(entry?.messaging)) continue;
    for (const event of entry.messaging) {
      const id = event?.sender?.id;
      if (typeof id !== "string" || !id.trim() || event.message?.is_echo || event.delivery || event.read) {
        continue;
      }
      const ref = event.referral?.ref ?? event.postback?.referral?.ref ?? event.message?.referral?.ref;
      const quote = decodeSignedQuoteRef(ref, config.refSecret);
      if (!quote) continue;

      const category = EXPENSE_CATEGORIES.find((item) => item.id === quote.category);
      if (!category) continue;
      const plan = calculateInstallmentPlan(quote.amount, quote.tenure, quote.option);
      jobs.push({
        id,
        key: buildDedupeKey(id, ref, event.timestamp, event.message?.mid),
        text: buildMessengerQuoteReply(category.label, plan),
      });
    }
  }

  const { dedupeStore, graphVersion, pageToken } = config;
  const deadline = Date.now() + WEBHOOK_BUDGET_MS;
  let nextJob = 0;
  let storeUnavailable = false;
  let deferred = false;

  // Shared atomic claim across serverless instances. On a store error, fail closed:
  // skip the send and answer non-2xx so Meta retries later. A duplicate is worse than a delay.
  async function runJob(job: QuoteJob) {
    const claim = await claimSharedDelivery(job.key, dedupeStore);
    if (claim === "unavailable") {
      storeUnavailable = true;
      console.error("Messenger quote dedupe store unavailable");
      return;
    }
    if (claim === "duplicate") return;
    const remaining = deadline - Date.now();
    await sendQuote(job.id, job.text, graphVersion, pageToken, Math.max(1, Math.min(SEND_TIMEOUT_MS, remaining)));
  }

  async function worker() {
    while (nextJob < jobs.length) {
      if (deadline - Date.now() < MIN_CLAIM_WINDOW_MS) {
        // Leave unclaimed events for Meta's retry instead of holding the acknowledgment.
        deferred = true;
        return;
      }
      const job = jobs[nextJob++];
      await runJob(job);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CLAIM_CONCURRENCY, jobs.length) }, () => worker()));
  if (nextJob < jobs.length) deferred = true;
  if (deferred) console.error("Messenger quote batch deferred to a retry");
  if (storeUnavailable || deferred) return new Response(null, { status: 503 });
  return new Response("EVENT_RECEIVED", { headers: { "Content-Type": "text/plain" } });
}
