import Link from "next/link";
import { getActiveSeason } from "@/lib/queries/seasons";
import { getStandings } from "@/lib/queries/standings";
import { listMatches } from "@/lib/queries/matches";
import { listPlayerStats } from "@/lib/queries/players";
import { StandingsTable } from "@/components/public/standings-table";
import { MatchCard } from "@/components/public/match-card";
import { TeamCrest } from "@/components/public/team-crest";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPlayerName } from "@/lib/utils";

export default async function HomePage() {
  const season = await getActiveSeason();

  if (!season) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        Todavía no hay una temporada activa. Volvé pronto.
      </div>
    );
  }

  const [standings, matches, topScorers] = await Promise.all([
    getStandings(season.id),
    listMatches(season.id),
    listPlayerStats(season.id),
  ]);

  const upcoming = matches.filter((m) => m.status === "scheduled").slice(0, 5);
  const recent = matches
    .filter((m) => m.status === "finished")
    .slice(-5)
    .reverse();
  const live = matches.filter((m) => m.status === "in_progress");
  const scorers = [...topScorers].sort((a, b) => b.goals - a.goals).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <Badge className="bg-primary text-primary-foreground hover:bg-primary">Temporada activa</Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight">{season.name}</h1>
      </div>

      {live.length > 0 && (
        <div className="space-y-2">
          {live.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tabla de posiciones</CardTitle>
        </CardHeader>
        <CardContent>
          <StandingsTable rows={standings.slice(0, 8)} />
          <div className="mt-3 text-right">
            <Link href="/tabla" className="text-sm text-muted-foreground hover:text-foreground hover:underline">
              Ver tabla completa →
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Próximos partidos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcoming.length === 0 && (
              <p className="text-sm text-muted-foreground">No hay partidos programados.</p>
            )}
            {upcoming.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resultados recientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recent.length === 0 && (
              <p className="text-sm text-muted-foreground">Todavía no hay resultados.</p>
            )}
            {recent.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Goleadores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {scorers.map((s, i) => (
            <Link
              key={s.player_id}
              href={`/jugadores/${s.player_id}`}
              className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-secondary/50"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 text-muted-foreground">{i + 1}</span>
                <TeamCrest name={s.player?.full_name ?? "—"} logoUrl={s.player?.photo_url} size="sm" />
                {s.player ? formatPlayerName(s.player.full_name, s.player.nickname) : "—"}
                {s.player?.is_external && (
                  <Badge variant="outline" className="text-[10px]">
                    Externo
                  </Badge>
                )}
              </span>
              <span className="font-bold text-primary tabular-nums">{s.goals}</span>
            </Link>
          ))}
          {scorers.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin goleadores todavía.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
