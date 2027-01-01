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

// Abort a stalled Send API call so the webhook can still acknowledge Meta promptly.
const SEND_TIMEOUT_MS = 3000;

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

async function sendQuote(id: string, text: string, version: string, pageToken: string) {
  try {
    const response = await fetch(`https://graph.facebook.com/${version}/me/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pageToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ recipient: { id }, messaging_type: "RESPONSE", message: { text } }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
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

  const sends: Promise<void>[] = [];
  let storeUnavailable = false;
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

      // Shared atomic claim across serverless instances. On a store error, fail closed:
      // skip the send and answer non-2xx so Meta retries later. A duplicate is worse than a delay.
      const claim = await claimSharedDelivery(
        buildDedupeKey(id, ref, event.timestamp, event.message?.mid),
        config.dedupeStore,
      );
      if (claim === "unavailable") {
        storeUnavailable = true;
        console.error("Messenger quote dedupe store unavailable");
        continue;
      }
      if (claim === "duplicate") continue;

      const text = buildMessengerQuoteReply(category.label, plan);
      sends.push(sendQuote(id, text, config.graphVersion, config.pageToken));
    }
  }
  await Promise.all(sends);
  if (storeUnavailable) return new Response(null, { status: 503 });
  return new Response("EVENT_RECEIVED", { headers: { "Content-Type": "text/plain" } });
}
