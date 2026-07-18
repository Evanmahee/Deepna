import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { resolveWidgetUserId } from "@/lib/widget-auth";
import { buildWidgetSnapshot } from "@/lib/widget-snapshot";

export async function GET(request: Request) {
  let userId = await resolveWidgetUserId(request);

  if (!userId) {
    const supabase = await createRouteHandlerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }
    userId = user.id;
  }

  const admin = createAdminClient();
  const includeMeta = new URL(request.url).searchParams.get("meta") === "1";
  const snapshot = await buildWidgetSnapshot(admin, userId, undefined, {
    includeMeta,
    includeSlots: true,
  });

  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "private, max-age=60",
    },
  });
}
