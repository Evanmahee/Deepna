import webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

type PushKeys = { p256dh?: string; auth?: string };

type SubRow = {
  endpoint: string;
  keys?: PushKeys | null;
  p256dh?: string | null;
  auth_key?: string | null;
};

function extractKeys(row: SubRow): PushKeys | null {
  if (row.keys?.p256dh && row.keys?.auth) {
    return row.keys;
  }
  if (row.p256dh && row.auth_key) {
    return { p256dh: row.p256dh, auth: row.auth_key };
  }
  return null;
}

/** Envoie une notification push à un ou plusieurs utilisateurs (serveur uniquement). */
export async function sendPushToUsers(
  userIds: string[],
  title: string,
  body: string,
): Promise<{ sent: number; errors: string[] }> {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:deepna@app.com";

  if (!pub || !priv || userIds.length === 0) {
    return { sent: 0, errors: [] };
  }

  webpush.setVapidDetails(subject, pub, priv);

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { sent: 0, errors: ["admin client indisponible"] };
  }

  const { data: rows } = await admin
    .from("push_subscriptions")
    .select("endpoint, keys, p256dh, auth_key, user_id")
    .in("user_id", userIds);

  const payload = JSON.stringify({ title, body });
  let sent = 0;
  const errors: string[] = [];

  for (const row of (rows ?? []) as (SubRow & { user_id: string })[]) {
    if (!row.endpoint) continue;
    const keys = extractKeys(row);
    if (!keys?.p256dh || !keys?.auth) continue;
    try {
      await webpush.sendNotification(
        { endpoint: row.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } },
        payload,
        { TTL: 3600 },
      );
      sent += 1;
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }

  return { sent, errors };
}
