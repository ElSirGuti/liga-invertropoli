import { createClient } from "@/lib/supabase/server";

// PostgREST no puede inferir relaciones de FK a través de vistas con union/CTE, así que
// traemos la vista y los jugadores por separado y los unimos acá en vez de embeber en el select.
export async function listPlayerStats(seasonId?: string) {
  const supabase = await createClient();

  const { data: rows, error } = seasonId
    ? await supabase.from("v_player_stats").select("*").eq("season_id", seasonId).order("goals", { ascending: false })
    : await supabase.from("v_player_stats_total").select("*").order("goals", { ascending: false });

  if (error) throw error;
  if (rows.length === 0) return [];

  const { data: players, error: playersError } = await supabase
    .from("players")
    .select("id, full_name, nickname, photo_url, positions, is_external")
    .in(
      "id",
      rows.map((r) => r.player_id)
    );
  if (playersError) throw playersError;

  const playersById = new Map((players ?? []).map((p) => [p.id, p]));
  return rows.map((row) => ({ ...row, player: playersById.get(row.player_id) ?? null }));
}

export async function getPlayer(playerId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("players").select("*").eq("id", playerId).maybeSingle();

  if (error) throw error;
  return data;
}

export async function getPlayerStatsBySeason(playerId: string) {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("v_player_stats")
    .select("*")
    .eq("player_id", playerId);

  if (error) throw error;
  if (rows.length === 0) return [];

  const { data: seasons, error: seasonsError } = await supabase
    .from("seasons")
    .select("id, name, slug, start_date")
    .in(
      "id",
      rows.map((r) => r.season_id)
    )
    .order("start_date", { ascending: false });
  if (seasonsError) throw seasonsError;

  const seasonsById = new Map((seasons ?? []).map((s) => [s.id, s]));
  return rows
    .map((row) => ({ ...row, season: seasonsById.get(row.season_id) ?? null }))
    .sort((a, b) => (b.season?.start_date ?? "").localeCompare(a.season?.start_date ?? ""));
}

export async function getPlayerStatsTotal(playerId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_player_stats_total")
    .select("*")
    .eq("player_id", playerId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getGoalkeeperStatsTotal(playerId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_goalkeeper_stats_total")
    .select("*")
    .eq("player_id", playerId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getPlayerTeamHistory(playerId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_season_players")
    .select("*, team:teams(id, name, slug, logo_url), season:seasons(id, name, slug)")
    .eq("player_id", playerId);

  if (error) throw error;
  return data;
}
