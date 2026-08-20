import { createClient } from "@/lib/supabase/server";

const MATCH_TEAMS_SELECT =
  "*, home_team:teams!matches_home_team_id_fkey(id, name, slug, logo_url), away_team:teams!matches_away_team_id_fkey(id, name, slug, logo_url)";

export async function listMatches(seasonId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(MATCH_TEAMS_SELECT)
    .eq("season_id", seasonId)
    .order("match_date");

  if (error) throw error;
  return data;
}

export async function getMatch(matchId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(MATCH_TEAMS_SELECT)
    .eq("id", matchId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getMatchEvents(matchId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("match_events")
    .select(
      "*, team:teams(id, name, slug), player:players!match_events_player_id_fkey(id, full_name, nickname), assist_player:players!match_events_assist_player_id_fkey(id, full_name, nickname)"
    )
    .eq("match_id", matchId)
    .order("minute", { ascending: true, nullsFirst: false });

  if (error) throw error;
  return data;
}

export async function getMatchParticipants(matchId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("match_participants")
    .select(
      "*, team:teams(id, name, slug), player:players!match_participants_player_id_fkey(id, full_name, nickname, is_external)"
    )
    .eq("match_id", matchId)
    .order("role");

  if (error) throw error;
  return data;
}
