export const MESSENGER_BASE_URL = "https://m.me/hap.installments";
export const FACEBOOK_PAGE_URL = "https://www.facebook.com/hap.installments";

/**
 * Builds a Facebook Messenger deep link (`m.me`) with an optional sanitized
 * `ref` parameter for Phase 1 lead-source attribution and Phase 2 webhook routing.
 */
export function buildMessengerUrl(ref?: string): string {
  if (!ref) {
    return MESSENGER_BASE_URL;
  }

  const sanitized = ref.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 100);
  if (!sanitized) {
    return MESSENGER_BASE_URL;
  }

  return `${MESSENGER_BASE_URL}?ref=${encodeURIComponent(sanitized)}`;
}
