import { createHmac, timingSafeEqual } from "node:crypto";
import { getDedupeStoreConfig } from "./messengerDedupe";
import {
  AVAILABLE_TENURES,
  EXPENSE_CATEGORIES,
  MAX_AMOUNT,
  MIN_AMOUNT,
  type ExpenseCategoryId,
  type Tenure,
  type UpfrontOption,
} from "./calculator";

export function getMessengerConfig() {
  const {
    MESSENGER_AUTOMATION_ENABLED,
    META_APP_SECRET: appSecret,
    META_VERIFY_TOKEN: verifyToken,
    META_PAGE_ACCESS_TOKEN: pageToken,
    MESSENGER_REF_SECRET: refSecret,
    META_GRAPH_API_VERSION: version,
  } = process.env;
  // The shared dedupe store is required too, so automation never runs with per-instance dedupe.
  const dedupeStore = getDedupeStoreConfig();
  if (MESSENGER_AUTOMATION_ENABLED !== "true" || !appSecret?.trim() ||
    !verifyToken?.trim() || !pageToken?.trim() || !refSecret?.trim() || !dedupeStore) {
    return null;
  }
  const graphVersion = version && /^v\d+\.\d+$/.test(version) ? version : "v21.0";
  return { appSecret, verifyToken, pageToken, refSecret, graphVersion, dedupeStore };
}

function equalBytes(actual: Buffer, expected: Buffer) {
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function verifyWebhookToken(token: string | null, expected: string) {
  return token !== null && equalBytes(Buffer.from(token), Buffer.from(expected));
}

export function verifyMetaSignature(body: string, header: string | null, secret: string) {
  if (!header || !/^sha256=[a-fA-F0-9]{64}$/.test(header)) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  return equalBytes(Buffer.from(header.slice(7), "hex"), expected);
}

type Quote = {
  category: ExpenseCategoryId;
  amount: number;
  tenure: Tenure;
  option: UpfrontOption;
};

export function parseQuote(category: string, amount: string, tenure: string, option: string): Quote | null {
  const match = EXPENSE_CATEGORIES.find((item) => item.id === category);
  const months = AVAILABLE_TENURES.find((value) => String(value) === tenure);
  const pesos = Number(amount);
  if (!match || !months || (option !== "A" && option !== "B") ||
    !/^\d+$/.test(amount) || pesos < MIN_AMOUNT || pesos > MAX_AMOUNT) {
    return null;
  }
  return { category: match.id, amount: pesos, tenure: months, option };
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url").slice(0, 16);
}

export function encodeSignedQuoteRef(quote: Quote, secret: string) {
  const { category, amount, tenure, option } = quote;
  const payload = `q1-${category}-${amount}-${tenure}-${option}`;
  return `${payload}-${sign(payload, secret)}`;
}

export function decodeSignedQuoteRef(ref: unknown, secret: string): Quote | null {
  if (typeof ref !== "string" || ref.length > 100) return null;
  const match = /^q1-([a-z]+)-([1-9]\d*)-(\d+)-([AB])-([A-Za-z0-9_-]{16})$/.exec(ref);
  if (!match) return null;
  const [, category, amount, tenure, option, signature] = match;
  const payload = ref.slice(0, -17);
  if (!equalBytes(Buffer.from(signature), Buffer.from(sign(payload, secret)))) return null;
  return parseQuote(category, amount, tenure, option);
}
