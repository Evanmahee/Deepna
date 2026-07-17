import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const TOKEN_PREFIX = "dwgt_";

export function hashWidgetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateWidgetToken(): { token: string; hash: string } {
  const raw = randomBytes(32);
  const token = `${TOKEN_PREFIX}${raw.toString("base64url")}`;
  return { token, hash: hashWidgetToken(token) };
}

export function isWidgetTokenFormat(token: string): boolean {
  return token.startsWith(TOKEN_PREFIX) && token.length > TOKEN_PREFIX.length + 16;
}

export async function resolveWidgetUserId(request: Request): Promise<string | null> {
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;

  const token = auth.slice(7).trim();
  if (!isWidgetTokenFormat(token)) return null;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("widget_tokens")
    .select("id, user_id, expires_at")
    .eq("token_hash", hashWidgetToken(token))
    .maybeSingle();

  if (error || !data) return null;
  if (data.expires_at && Date.parse(data.expires_at) < Date.now()) return null;

  void admin
    .from("widget_tokens")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", data.id);

  return data.user_id;
}
