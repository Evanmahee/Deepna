import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";

const MIN_LEN = 10;
const MAX_LEN = 2000;

type Body = {
  message?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const message = body.message?.trim() ?? "";

  if (message.length < MIN_LEN) {
    return NextResponse.json(
      { error: `Écris au moins ${MIN_LEN} caractères pour nous aider à comprendre.` },
      { status: 400 },
    );
  }
  if (message.length > MAX_LEN) {
    return NextResponse.json(
      { error: `Message trop long (max ${MAX_LEN} caractères).` },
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

  const { error } = await supabase.from("app_feedback").insert({
    user_id: user.id,
    message,
  });

  if (error) {
    const code = error.code ?? "";
    if (code === "42P01" || error.message.includes("app_feedback")) {
      return NextResponse.json(
        {
          error: "Les suggestions ne sont pas encore activées sur le serveur.",
          migration_pending: true,
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Envoi impossible", supabase: serializeSupabaseError(error) },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
