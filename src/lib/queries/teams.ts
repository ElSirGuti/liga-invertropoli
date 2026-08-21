import { createClient } from "@/lib/supabase/server";

export async function listTeams() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("teams").select("*").order("name");

  if (error) throw error;
  return data;
}

export async function getTeamBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("teams").select("*").eq("slug", slug).maybeSingle();

  if (error) throw error;
  return data;
}

export async function getTeamRoster(teamId: string, seasonId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_season_players")
    .select("*, player:players(id, full_name, nickname, photo_url, positions, is_external)")
    .eq("team_id", teamId)
    .eq("season_id", seasonId)
    .order("jersey_number");

  if (error) throw error;
  return data;
}

export async function getTeamMatches(teamId: string, seasonId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(
      "*, home_team:teams!matches_home_team_id_fkey(id, name, slug, logo_url), away_team:teams!matches_away_team_id_fkey(id, name, slug, logo_url)"
    )
    .eq("season_id", seasonId)
    .or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
    .order("match_date");

  if (error) throw error;
  return data;
}
