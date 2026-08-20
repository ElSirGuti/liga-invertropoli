import { createClient } from "@/lib/supabase/server";

// PostgREST no puede inferir relaciones de FK a través de vistas con union/CTE, así que
// traemos la vista y los equipos por separado y los unimos acá en vez de embeber en el select.
export async function getStandings(seasonId: string) {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("v_standings")
    .select("*")
    .eq("season_id", seasonId)
    .order("points", { ascending: false })
    .order("goal_difference", { ascending: false })
    .order("goals_for", { ascending: false });

  if (error) throw error;
  if (rows.length === 0) return [];

  const { data: teams, error: teamsError } = await supabase
    .from("teams")
    .select("id, name, slug, short_name, logo_url")
    .in(
      "id",
      rows.map((r) => r.team_id)
    );
  if (teamsError) throw teamsError;

  const teamsById = new Map((teams ?? []).map((t) => [t.id, t]));
  return rows.map((row) => ({ ...row, team: teamsById.get(row.team_id) ?? null }));
}

export async function getTeamStatsTotal(teamId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_team_stats_total")
    .select("*")
    .eq("team_id", teamId)
    .maybeSingle();

  if (error) throw error;
  return data;
}
