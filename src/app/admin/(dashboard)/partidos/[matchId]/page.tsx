import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMatch, getMatchEvents, getMatchParticipants } from "@/lib/queries/matches";
import { MatchStatusControl } from "@/components/admin/match-status-control";
import { DeleteMatchButton } from "@/components/admin/delete-match-button";
import { LineupBuilder } from "@/components/admin/lineup-builder";
import { MatchParticipantsPanel } from "@/components/admin/match-participants-panel";
import { MatchEventsPanel } from "@/components/admin/match-events-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminMatchDetailPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const match = await getMatch(matchId);
  if (!match || !match.home_team || !match.away_team) notFound();

  const [participants, events] = await Promise.all([
    getMatchParticipants(matchId),
    getMatchEvents(matchId),
  ]);

  const supabase = await createClient();
  const [{ data: allPlayers }, { data: homeRoster }, { data: awayRoster }] = await Promise.all([
    supabase.from("players").select("id, full_name").eq("is_active", true).order("full_name"),
    supabase
      .from("team_season_players")
      .select("player:players(id, full_name)")
      .eq("season_id", match.season_id)
      .eq("team_id", match.home_team.id),
    supabase
      .from("team_season_players")
      .select("player:players(id, full_name)")
      .eq("season_id", match.season_id)
      .eq("team_id", match.away_team.id),
  ]);

  const toRoster = (rows: { player: { id: string; full_name: string } | null }[] | null) =>
    (rows ?? []).map((r) => r.player).filter((p): p is { id: string; full_name: string } => Boolean(p));

  const homeParticipants = participants.filter((p) => p.team_id === match.home_team!.id);
  const awayParticipants = participants.filter((p) => p.team_id === match.away_team!.id);
  const takenPlayerIds = participants.map((p) => p.player_id);

  const playersByTeam: Record<string, { id: string; full_name: string }[]> = {
    [match.home_team.id]: participants
      .filter((p) => p.team_id === match.home_team!.id)
      .map((p) => p.player)
      .filter((p): p is { id: string; full_name: string; nickname: string | null; is_external: boolean } =>
        Boolean(p)
      ),
    [match.away_team.id]: participants
      .filter((p) => p.team_id === match.away_team!.id)
      .map((p) => p.player)
      .filter((p): p is { id: string; full_name: string; nickname: string | null; is_external: boolean } =>
        Boolean(p)
      ),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {match.home_team.name} {match.home_score} - {match.away_score} {match.away_team.name}
          </h1>
          <DeleteMatchButton matchId={match.id} />
        </div>
        <MatchStatusControl matchId={match.id} status={match.status} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{match.home_team.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {homeParticipants.length === 0 && (
              <LineupBuilder
                matchId={matchId}
                seasonId={match.season_id}
                team={match.home_team}
                roster={toRoster(homeRoster)}
              />
            )}
            <MatchParticipantsPanel
              matchId={matchId}
              team={match.home_team}
              participants={homeParticipants}
              allPlayers={allPlayers ?? []}
              takenPlayerIds={takenPlayerIds}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{match.away_team.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {awayParticipants.length === 0 && (
              <LineupBuilder
                matchId={matchId}
                seasonId={match.season_id}
                team={match.away_team}
                roster={toRoster(awayRoster)}
              />
            )}
            <MatchParticipantsPanel
              matchId={matchId}
              team={match.away_team}
              participants={awayParticipants}
              allPlayers={allPlayers ?? []}
              takenPlayerIds={takenPlayerIds}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Eventos (goles, autogoles, tarjetas)</CardTitle>
        </CardHeader>
        <CardContent>
          <MatchEventsPanel
            matchId={matchId}
            seasonId={match.season_id}
            homeTeam={match.home_team}
            awayTeam={match.away_team}
            playersByTeam={playersByTeam}
            events={events}
          />
        </CardContent>
      </Card>
    </div>
  );
}
