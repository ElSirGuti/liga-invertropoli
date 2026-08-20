import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TeamRosterManager } from "@/components/admin/team-roster-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SeasonRosterPage({
  params,
}: {
  params: Promise<{ seasonId: string }>;
}) {
  const { seasonId } = await params;
  const supabase = await createClient();

  const [{ data: season }, { data: seasonTeams }, { data: roster }, { data: allPlayers }] =
    await Promise.all([
      supabase.from("seasons").select("*").eq("id", seasonId).maybeSingle(),
      supabase.from("season_teams").select("team_id, team:teams(id, name)").eq("season_id", seasonId),
      supabase
        .from("team_season_players")
        .select("player_id, team_id, jersey_number, is_captain, player:players(full_name, is_external)")
        .eq("season_id", seasonId),
      supabase.from("players").select("id, full_name").eq("is_active", true).order("full_name"),
    ]);
  if (!season) notFound();

  const rosteredPlayerIds = new Set((roster ?? []).map((r) => r.player_id));
  const availablePlayers = (allPlayers ?? []).filter((p) => !rosteredPlayerIds.has(p.id));

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Plantillas — {season.name}</h1>

      {(seasonTeams ?? []).map((st) =>
        st.team ? (
          <Card key={st.team.id}>
            <CardHeader>
              <CardTitle>{st.team.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <TeamRosterManager
                seasonId={seasonId}
                teamId={st.team.id}
                roster={(roster ?? []).filter((r) => r.team_id === st.team!.id)}
                availablePlayers={availablePlayers}
              />
            </CardContent>
          </Card>
        ) : null
      )}
      {(!seasonTeams || seasonTeams.length === 0) && (
        <p className="text-muted-foreground">
          Primero agregá equipos a esta temporada desde su página de edición.
        </p>
      )}
    </div>
  );
}
