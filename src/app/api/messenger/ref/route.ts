import { encodeSignedQuoteRef, getMessengerConfig, parseQuote } from "@/lib/messengerRef";

export const runtime = "nodejs";

export function GET(request: Request) {
  const config = getMessengerConfig();
  const params = new URL(request.url).searchParams;
  const quote = config && parseQuote(
    params.get("category") ?? "",
    params.get("amount") ?? "",
    params.get("tenure") ?? "",
    params.get("option") ?? "",
  );
  const result = quote && config
    ? { enabled: true, ref: encodeSignedQuoteRef(quote, config.refSecret) }
    : { enabled: false };
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
