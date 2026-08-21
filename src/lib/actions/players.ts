"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbError } from "@/lib/actions/db-errors";

const playerSchema = z.object({
  full_name: z.string().min(1),
  nickname: z.string().optional().nullable(),
  photo_url: z.string().url().optional().nullable().or(z.literal("")),
  position: z.enum(["GK", "DEF", "MID", "FWD"]).optional().nullable(),
  birth_date: z.string().optional().nullable(),
});

// z.coerce.boolean() NO sirve acá: hace `Boolean(valor)`, y en JS cualquier string no
// vacío (incluido el texto "false") es truthy — por eso is_external siempre quedaba en
// true. Se interpreta el string a mano en vez de dejárselo a zod.
function resolveIsExternal(formData: FormData): boolean {
  return formData.get("is_external") === "true";
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// Si se subió un archivo nuevo, lo sube al bucket "player-photos" y devuelve su URL pública.
// Si no, conserva la foto que ya tenía el jugador (o null si nunca tuvo).
async function resolvePhotoUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formData: FormData
): Promise<string | null> {
  const file = formData.get("photo");
  const existingUrl = String(formData.get("existing_photo_url") ?? "");

  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) {
      throw new Error("La foto debe ser una imagen.");
    }
    if (file.size > MAX_PHOTO_BYTES) {
      throw new Error("La imagen no puede superar los 5MB.");
    }

    const extension = file.name.split(".").pop() || "jpg";
    const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("player-photos").upload(path, file, {
      upsert: true,
      contentType: file.type,
    });
    if (error) throw new Error(error.message);

    return supabase.storage.from("player-photos").getPublicUrl(path).data.publicUrl;
  }

  return existingUrl || null;
}

export async function createPlayer(formData: FormData) {
  const supabase = await createClient();
  const photo_url = await resolvePhotoUrl(supabase, formData);
  const is_external = resolveIsExternal(formData);
  const parsed = playerSchema.parse({ ...Object.fromEntries(formData), photo_url });

  const { error } = await supabase.from("players").insert({ ...parsed, is_external });
  if (error) throw dbError(error);

  revalidatePath("/admin/jugadores");
  revalidatePath("/jugadores");
}

export async function updatePlayer(playerId: string, formData: FormData) {
  const supabase = await createClient();
  const photo_url = await resolvePhotoUrl(supabase, formData);
  const is_external = resolveIsExternal(formData);
  const parsed = playerSchema.partial().parse({ ...Object.fromEntries(formData), photo_url });

  const { error } = await supabase.from("players").update({ ...parsed, is_external }).eq("id", playerId);
  if (error) throw dbError(error);

  revalidatePath("/admin/jugadores");
  revalidatePath(`/admin/jugadores/${playerId}`);
  revalidatePath("/jugadores");
}

export async function deletePlayer(playerId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("players").delete().eq("id", playerId);
  if (error) {
    // 23503 = foreign_key_violation: el jugador ya tiene partidos/goles registrados.
    // Borrarlo rompería ese historial, así que no se permite — hay que desactivarlo.
    if (error.code === "23503") {
      throw new Error(
        "No se puede eliminar: este jugador ya tiene partidos registrados. Si ya no juega, marcalo como inactivo en vez de borrarlo."
      );
    }
    throw dbError(error);
  }

  revalidatePath("/admin/jugadores");
  revalidatePath("/jugadores");
}

// Alternativa a borrar cuando el jugador ya tiene historial: deja de aparecer para sumarlo
// a nuevas plantillas/alineaciones, pero conserva intactas todas sus estadísticas pasadas.
export async function setPlayerActive(playerId: string, isActive: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("players").update({ is_active: isActive }).eq("id", playerId);
  if (error) throw dbError(error);

  revalidatePath("/admin/jugadores");
  revalidatePath(`/admin/jugadores/${playerId}`);
  revalidatePath("/jugadores");
}

// Vincula un jugador existente a un usuario ya creado en Supabase Auth (invite/dashboard).
// El jugador conserva su identidad (players.id) aunque más adelante tenga su propio login.
export async function linkPlayerToUser(playerId: string, userId: string) {
  const supabase = await createClient();

  // Si el usuario ya tiene perfil (ej. es admin), no le pisamos el rol al vincularlo a un
  // jugador — un upsert con role fijo en "player" degradaría a un admin sin querer.
  const { data: existing } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, player_id: playerId, role: existing?.role ?? "player" }, { onConflict: "id" });
  if (error) throw dbError(error);

  revalidatePath(`/admin/jugadores/${playerId}`);
}
