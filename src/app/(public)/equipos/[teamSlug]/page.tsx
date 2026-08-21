import { notFound } from "next/navigation";
import Link from "next/link";
import { getTeamBySlug, getTeamRoster, getTeamMatches } from "@/lib/queries/teams";
import { getActiveSeason } from "@/lib/queries/seasons";
import { getTeamStatsTotal } from "@/lib/queries/standings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TeamCrest } from "@/components/public/team-crest";
import { MatchCard } from "@/components/public/match-card";
import { formatPlayerName } from "@/lib/utils";

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ teamSlug: string }>;
}) {
  const { teamSlug } = await params;
  const team = await getTeamBySlug(teamSlug);
  if (!team) notFound();

  const [season, stats] = await Promise.all([getActiveSeason(), getTeamStatsTotal(team.id)]);
  const [roster, matches] = season
    ? await Promise.all([getTeamRoster(team.id, season.id), getTeamMatches(team.id, season.id)])
    : [[], []];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <TeamCrest name={team.name} logoUrl={team.logo_url} size="lg" />
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{team.name}</h1>
      </div>

      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-6 text-sm">
            <span>PJ: <b className="tabular-nums">{stats.played}</b></span>
            <span>G: <b className="tabular-nums">{stats.won}</b></span>
            <span>E: <b className="tabular-nums">{stats.drawn}</b></span>
            <span>P: <b className="tabular-nums">{stats.lost}</b></span>
            <span>GF: <b className="tabular-nums">{stats.goals_for}</b></span>
            <span>GC: <b className="tabular-nums">{stats.goals_against}</b></span>
            <span>Pts: <b className="tabular-nums text-primary">{stats.points}</b></span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Plantilla {season ? `— ${season.name}` : ""}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {roster.map((r) => (
            <Link
              key={r.id}
              href={`/jugadores/${r.player?.id}`}
              className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-secondary/50"
            >
              <span className="flex items-center gap-2">
                {r.jersey_number != null && (
                  <span className="w-5 text-muted-foreground">#{r.jersey_number}</span>
                )}
                <TeamCrest name={r.player?.full_name ?? "—"} logoUrl={r.player?.photo_url} size="sm" />
                {r.player ? formatPlayerName(r.player.full_name, r.player.nickname) : "—"}
                {r.is_captain && (
                  <Badge className="ml-1" variant="secondary">
                    Capitán
                  </Badge>
                )}
                {r.player?.is_external && (
                  <Badge className="ml-1" variant="outline">
                    Externo
                  </Badge>
                )}
              </span>
              <span className="text-muted-foreground">{r.player?.positions?.join(", ")}</span>
            </Link>
          ))}
          {roster.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin plantilla cargada para esta temporada.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Partidos {season ? `— ${season.name}` : ""}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {matches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
          {matches.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin partidos en esta temporada.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
