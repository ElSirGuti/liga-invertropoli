"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbError } from "@/lib/actions/db-errors";
import { parseOrThrow, uuidLike } from "@/lib/actions/form-utils";
import { MAX_STARTERS } from "@/lib/match-constants";

const addParticipantSchema = z.object({
  match_id: uuidLike,
  team_id: uuidLike,
  player_id: uuidLike,
  role: z.enum(["starter", "substitute"]).default("starter"),
  is_goalkeeper: z.coerce.boolean().default(false),
});

// Arma la alineación inicial (titulares + banco) de un partido.
// team_id es el equipo con el que juega ESTE partido, no necesariamente su equipo de temporada
// (puede ser un jugador prestado del rival o un invitado externo sin equipo de temporada).
export async function addParticipant(formData: FormData) {
  const parsed = parseOrThrow(addParticipantSchema, Object.fromEntries(formData));
  const supabase = await createClient();

  if (parsed.role === "starter") {
    const { count, error: countError } = await supabase
      .from("match_participants")
      .select("id", { count: "exact", head: true })
      .eq("match_id", parsed.match_id)
      .eq("team_id", parsed.team_id)
      .eq("role", "starter")
      .is("exited_minute", null);
    if (countError) throw dbError(countError);
    if ((count ?? 0) >= MAX_STARTERS) {
      throw new Error(`Este equipo ya tiene ${MAX_STARTERS} titulares confirmados. Agregalo como suplente.`);
    }
  }

  const { error } = await supabase.from("match_participants").insert(parsed);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${parsed.match_id}`);
}

const lineupSchema = z.object({
  match_id: uuidLike,
  season_id: uuidLike,
  team_id: uuidLike,
  goalkeeper_id: uuidLike.optional().nullable(),
});

// Creador de alineación: da de alta titulares Y suplentes (banco) de una sola vez desde
// la plantilla de temporada — no todos juegan todas las semanas, así que un jugador puede
// quedar registrado en el banco sin haber entrado (entered_minute queda null hasta que
// substitutePlayer lo marque como ingresado).
export async function addLineup(formData: FormData) {
  const parsed = parseOrThrow(lineupSchema, {
    match_id: formData.get("match_id"),
    season_id: formData.get("season_id"),
    team_id: formData.get("team_id"),
    goalkeeper_id: formData.get("goalkeeper_id") || null,
  });
  const starterIds = new Set(formData.getAll("starter_ids").map(String).filter(Boolean));
  const substituteIds = new Set(formData.getAll("substitute_ids").map(String).filter(Boolean));
  if (starterIds.size === 0 && substituteIds.size === 0) {
    throw new Error("Marcá al menos un jugador como titular o suplente.");
  }
  if (starterIds.size > MAX_STARTERS) {
    throw new Error(`Máximo ${MAX_STARTERS} titulares por equipo.`);
  }

  const supabase = await createClient();

  // Si el capitán por defecto de la temporada está en esta alineación, queda de capitán
  // del partido automáticamente. Si no juega, el admin elige otro desde el panel del partido.
  const { data: seasonCaptain } = await supabase
    .from("team_season_players")
    .select("player_id")
    .eq("season_id", parsed.season_id)
    .eq("team_id", parsed.team_id)
    .eq("is_captain", true)
    .maybeSingle();

  const rows = [
    ...[...starterIds].map((player_id) => ({
      match_id: parsed.match_id,
      team_id: parsed.team_id,
      player_id,
      role: "starter" as const,
      is_goalkeeper: player_id === parsed.goalkeeper_id,
      is_captain: player_id === seasonCaptain?.player_id,
    })),
    ...[...substituteIds].map((player_id) => ({
      match_id: parsed.match_id,
      team_id: parsed.team_id,
      player_id,
      role: "substitute" as const,
      is_goalkeeper: false,
      is_captain: player_id === seasonCaptain?.player_id,
    })),
  ];

  const { error } = await supabase.from("match_participants").insert(rows);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${parsed.match_id}`);
}

// Capitán de ESTE partido: por defecto es el capitán de temporada si juega, pero si no
// entra en la alineación (o simplemente el admin quiere cambiarlo) se puede designar a
// cualquier otro participante activo del mismo equipo en el partido.
export async function setMatchCaptain(matchId: string, teamId: string, playerId: string) {
  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("match_participants")
    .update({ is_captain: false })
    .eq("match_id", matchId)
    .eq("team_id", teamId)
    .eq("is_captain", true);
  if (clearError) throw dbError(clearError);

  const { error } = await supabase
    .from("match_participants")
    .update({ is_captain: true })
    .eq("match_id", matchId)
    .eq("player_id", playerId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${matchId}`);
}

// Arquero de ESTE partido: a lo sumo uno activo (no salido) por equipo, garantizado por el
// índice único parcial one_active_goalkeeper_per_team_match — por eso hay que destituir al
// anterior antes de designar al nuevo, igual que con el capitán.
export async function setMatchGoalkeeper(matchId: string, teamId: string, playerId: string) {
  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("match_participants")
    .update({ is_goalkeeper: false })
    .eq("match_id", matchId)
    .eq("team_id", teamId)
    .eq("is_goalkeeper", true);
  if (clearError) throw dbError(clearError);

  const { error } = await supabase
    .from("match_participants")
    .update({ is_goalkeeper: true })
    .eq("match_id", matchId)
    .eq("player_id", playerId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${matchId}`);
}

export async function removeParticipant(participantId: string, matchId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("match_participants").delete().eq("id", participantId);
  if (error) throw dbError(error);

  revalidatePath(`/admin/partidos/${matchId}`);
}

const substituteSchema = z.object({
  match_id: uuidLike,
  team_id: uuidLike,
  player_out_id: uuidLike,
  player_in_id: uuidLike,
  minute: z.coerce.number().int().min(0),
  // El arquero es fijo por partido salvo sustitución explícita: si se está reemplazando
  // al arquero, marcar true para que el que entra herede el rol.
  is_goalkeeper: z.coerce.boolean().default(false),
});

// Cierra la participación del jugador que sale (exited_minute) y crea la fila del que entra.
// Si el que entra es el nuevo arquero, is_goalkeeper=true — el índice único parcial en la DB
// garantiza que no quede más de un arquero "activo" por equipo y partido.
export async function substitutePlayer(formData: FormData) {
  const parsed = parseOrThrow(substituteSchema, Object.fromEntries(formData));
  const supabase = await createClient();

  const { data: outgoing, error: findError } = await supabase
    .from("match_participants")
    .select("id")
    .eq("match_id", parsed.match_id)
    .eq("player_id", parsed.player_out_id)
    .is("exited_minute", null)
    .maybeSingle();

  if (findError) throw dbError(findError);
  if (!outgoing) throw new Error("El jugador que sale no tiene una participación activa en este partido.");

  const { error: closeError } = await supabase
    .from("match_participants")
    .update({ exited_minute: parsed.minute })
    .eq("id", outgoing.id);
  if (closeError) throw dbError(closeError);

  // Si el que entra ya estaba anotado en el banco (suplente cargado al armar la alineación),
  // actualizamos esa fila en vez de insertar una nueva — match_participants tiene un unique
  // (match_id, player_id), así que no puede haber dos filas del mismo jugador en el partido.
  const { data: benchRow, error: benchError } = await supabase
    .from("match_participants")
    .select("id")
    .eq("match_id", parsed.match_id)
    .eq("player_id", parsed.player_in_id)
    .maybeSingle();
  if (benchError) throw dbError(benchError);

  if (benchRow) {
    const { error: updateError } = await supabase
      .from("match_participants")
      .update({
        entered_minute: parsed.minute,
        is_goalkeeper: parsed.is_goalkeeper,
        substituted_for_player_id: parsed.player_out_id,
      })
      .eq("id", benchRow.id);
    if (updateError) throw dbError(updateError);
  } else {
    const { error: insertError } = await supabase.from("match_participants").insert({
      match_id: parsed.match_id,
      team_id: parsed.team_id,
      player_id: parsed.player_in_id,
      role: "substitute",
      is_goalkeeper: parsed.is_goalkeeper,
      entered_minute: parsed.minute,
      substituted_for_player_id: parsed.player_out_id,
    });
    if (insertError) throw dbError(insertError);
  }

  revalidatePath(`/admin/partidos/${parsed.match_id}`);
}
