import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { serializeSupabaseError } from "@/lib/supabase-errors";
import {
  formatEmojiAvatar,
  isAllowedAvatarEmoji,
} from "@/lib/avatar-presets";

const MAX_BYTES = 2 * 1024 * 1024;

function extFromMime(type: string): string | null {
  if (type === "image/png") return "png";
  if (type === "image/jpeg" || type === "image/jpg") return "jpg";
  if (type === "image/webp") return "webp";
  return null;
}

function uploadErrorMessage(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("bucket") && lower.includes("not found")) {
    return "Stockage photos non configuré — exécute 202607072300_avatars_storage.sql dans Supabase";
  }
  return message;
}

export async function POST(request: Request) {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Fichier requis" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image trop lourde (max 2 Mo)" }, { status: 400 });
  }

  const ext = extFromMime(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Format non supporté — utilise JPG, PNG ou WebP" },
      { status: 400 },
    );
  }

  const path = `${user.id}/avatar.${ext}`;

  const { error: upErr } = await supabase.storage
    .from("avatars")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (upErr) {
    const serialized = serializeSupabaseError(upErr);
    const message = uploadErrorMessage(String(serialized.message ?? upErr.message));
    return NextResponse.json(
      { error: message, supabase: serialized },
      { status: 500 },
    );
  }

  const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
  const avatar_url = `${pub.publicUrl}?t=${Date.now()}`;

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Photo enregistrée mais profil non mis à jour", supabase: serializeSupabaseError(error) },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, avatar_url });
}

type PresetBody = { preset?: string };

export async function PUT(request: Request) {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = (await request.json()) as PresetBody;
  const preset = body.preset?.trim();
  if (!preset || !isAllowedAvatarEmoji(preset)) {
    return NextResponse.json({ error: "Avatar invalide" }, { status: 400 });
  }

  const avatar_url = formatEmojiAvatar(preset);

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Impossible d'enregistrer l'avatar", supabase: serializeSupabaseError(error) },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, avatar_url });
}

export async function DELETE() {
  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: objects } = await supabase.storage.from("avatars").list(user.id);
  if (objects && objects.length > 0) {
    const paths = objects.map((o) => `${user.id}/${o.name}`);
    await supabase.storage.from("avatars").remove(paths);
  }

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Impossible de supprimer la photo", supabase: serializeSupabaseError(error) },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, avatar_url: null });
}
