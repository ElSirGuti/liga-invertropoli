"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbError } from "@/lib/actions/db-errors";
import { emptyToNull, parseOrThrow } from "@/lib/actions/form-utils";
import type { PlayerPosition } from "@/lib/types/database.types";

const playerSchema = z.object({
  full_name: z.string().min(1),
  nickname: z.string().optional().nullable(),
  photo_url: z.string().url().optional().nullable().or(z.literal("")),
  birth_date: z.string().optional().nullable(),
});

const VALID_POSITIONS: PlayerPosition[] = ["GK", "DEF", "MID", "FWD"];

// z.coerce.boolean() NO sirve acá: hace `Boolean(valor)`, y en JS cualquier string no
// vacío (incluido el texto "false") es truthy. Tampoco sirve formData.get(): devuelve el
// PRIMER valor con ese nombre, y el input hidden ("false") va antes que el checkbox en el
// HTML — así que siempre leía "false" sin importar si el checkbox estaba tildado. getAll()
// + includes() no depende del orden.
function resolveIsExternal(formData: FormData): boolean {
  return formData.getAll("is_external").includes("true");
}

// Un jugador puede marcar varias posiciones (checkboxes con el mismo name).
function resolvePositions(formData: FormData): PlayerPosition[] {
  return formData
    .getAll("positions")
    .map(String)
    .filter((p): p is PlayerPosition => VALID_POSITIONS.includes(p as PlayerPosition));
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
  const positions = resolvePositions(formData);
  const raw = emptyToNull(Object.fromEntries(formData), ["birth_date"]);
  const parsed = parseOrThrow(playerSchema, { ...raw, photo_url });

  const { error } = await supabase.from("players").insert({ ...parsed, is_external, positions });
  if (error) throw dbError(error);

  revalidatePath("/admin/jugadores");
  revalidatePath("/jugadores");
}

export async function updatePlayer(playerId: string, formData: FormData) {
  const supabase = await createClient();
  const photo_url = await resolvePhotoUrl(supabase, formData);
  const is_external = resolveIsExternal(formData);
  const positions = resolvePositions(formData);
  const raw = emptyToNull(Object.fromEntries(formData), ["birth_date"]);
  const parsed = parseOrThrow(playerSchema.partial(), { ...raw, photo_url });

  const { error } = await supabase
    .from("players")
    .update({ ...parsed, is_external, positions })
    .eq("id", playerId);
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
