import { createClient } from "@/lib/supabase/server";

export async function listGameDays(seasonId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("game_days")
    .select("*")
    .eq("season_id", seasonId)
    .order("date", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getGameDay(gameDayId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("game_days")
    .select("*")
    .eq("id", gameDayId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getGameDayMatches(gameDayId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(
      "*, home_team:teams!matches_home_team_id_fkey(id, name, slug), away_team:teams!matches_away_team_id_fkey(id, name, slug)"
    )
    .eq("game_day_id", gameDayId)
    .order("match_date");

  if (error) throw error;
  return data;
}
