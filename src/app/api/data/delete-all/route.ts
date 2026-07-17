import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import {
  DELETE_ALL_DATA_CONFIRM,
  deleteAllUserData,
} from "@/lib/delete-all-user-data";

type Body = { confirm?: string };

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Body;
  if (body.confirm !== DELETE_ALL_DATA_CONFIRM) {
    return NextResponse.json(
      { error: `Envoyez { "confirm": "${DELETE_ALL_DATA_CONFIRM}" } pour confirmer` },
      { status: 400 },
    );
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  try {
    const admin = createAdminClient();
    const result = await deleteAllUserData(admin, user.id);
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof Error && e.message.includes("SUPABASE_SERVICE_ROLE_KEY")) {
      return NextResponse.json(
        { error: "Suppression impossible — configuration serveur incomplète" },
        { status: 500 },
      );
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Suppression impossible" },
      { status: 500 },
    );
  }
}
