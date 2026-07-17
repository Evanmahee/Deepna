import {
  authedFetch,
  formatApiError,
} from "@/lib/ensure-server-session";

type StripeUrlResponse = {
  url?: string;
  error?: string;
};

export async function startStripeCheckout(promotionCode?: string): Promise<string> {
  const res = await authedFetch("/api/stripe/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(promotionCode ? { promotion_code: promotionCode } : {}),
  });
  const json = (await res.json()) as StripeUrlResponse;
  if (!res.ok || !json.url) {
    throw new Error(formatApiError(res, json.error, "Checkout impossible"));
  }
  return json.url;
}

export async function openStripePortal(): Promise<string> {
  const res = await authedFetch("/api/stripe/portal", { method: "POST" });
  const json = (await res.json()) as StripeUrlResponse;
  if (!res.ok || !json.url) {
    throw new Error(formatApiError(res, json.error, "Portail impossible"));
  }
  return json.url;
}
