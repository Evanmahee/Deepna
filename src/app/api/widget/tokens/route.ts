import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { generateWidgetToken } from "@/lib/widget-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isWidgetMigrationError, WIDGET_MIGRATION_HINT } from "@/lib/widget-migration";

type PostBody = {
  label?: string;
  device_platform?: "ios" | "android" | "unknown";
};

export async function GET() {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("widget_tokens")
    .select("id, label, device_platform, last_used_at, expires_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    if (isWidgetMigrationError(error.message)) {
      return NextResponse.json({
        tokens: [],
        migration_required: true,
        hint: WIDGET_MIGRATION_HINT,
      });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ tokens: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as PostBody;
  const label = body.label?.trim() || "Widget Deepna";
  const device_platform = body.device_platform ?? "unknown";

  const { token, hash } = generateWidgetToken();
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("widget_tokens")
    .insert({
      user_id: user.id,
      token_hash: hash,
      label,
      device_platform,
    })
    .select("id, label, device_platform, created_at")
    .single();

  if (error) {
    if (isWidgetMigrationError(error.message)) {
      return NextResponse.json(
        { error: WIDGET_MIGRATION_HINT, migration_required: true },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    token,
    token_meta: data,
    message:
      "Copie ce token maintenant — il ne sera plus affiché. Utilise-le dans l'app native Deepna.",
  });
}
