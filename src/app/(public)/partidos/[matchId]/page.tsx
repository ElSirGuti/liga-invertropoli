import { notFound } from "next/navigation";
import Link from "next/link";
import { getMatch, getMatchEvents, getMatchParticipants } from "@/lib/queries/matches";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TeamCrest } from "@/components/public/team-crest";
import { formatPlayerName } from "@/lib/utils";

const eventLabel: Record<string, string> = {
  goal: "⚽ Gol",
  own_goal: "🥅 Autogol",
  yellow_card: "🟨 Amarilla",
  red_card: "🟥 Roja",
};

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const match = await getMatch(matchId);
  if (!match) notFound();

  const [events, participants] = await Promise.all([
    getMatchEvents(matchId),
    getMatchParticipants(matchId),
  ]);

  const byTeam = (teamId: string) => participants.filter((p) => p.team_id === teamId);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="h-1 bg-primary" />
        <CardContent className="flex flex-col items-center gap-4 py-8">
          <span className="flex flex-wrap items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground">
            {match.status === "in_progress" && (
              <span className="flex items-center gap-1 font-semibold text-red-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" /> EN VIVO
              </span>
            )}
            {new Date(match.match_date).toLocaleString("es-CO")} · {match.duration_minutes} min
            {match.venue ? ` · ${match.venue}` : ""}
          </span>
          <div className="flex items-center gap-4 sm:gap-10">
            <Link href={`/equipos/${match.home_team?.slug}`} className="flex flex-col items-center gap-2">
              <TeamCrest name={match.home_team?.name ?? "—"} logoUrl={match.home_team?.logo_url} size="lg" />
              <span className="text-center text-sm font-semibold sm:text-base">{match.home_team?.name}</span>
            </Link>
            <span className="font-heading text-2xl font-bold tabular-nums sm:text-4xl md:text-5xl">
              {match.status === "finished" || match.status === "in_progress"
                ? `${match.home_score} - ${match.away_score}`
                : "vs"}
            </span>
            <Link href={`/equipos/${match.away_team?.slug}`} className="flex flex-col items-center gap-2">
              <TeamCrest name={match.away_team?.name ?? "—"} logoUrl={match.away_team?.logo_url} size="lg" />
              <span className="text-center text-sm font-semibold sm:text-base">{match.away_team?.name}</span>
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Eventos del partido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {events.map((e) => (
            <div key={e.id} className="flex items-center justify-between border-b py-2 text-sm last:border-0">
              <span>
                {eventLabel[e.type]} —{" "}
                {e.player ? formatPlayerName(e.player.full_name, e.player.nickname) : "—"}
                {e.is_penalty && <Badge className="ml-2" variant="secondary">Penal</Badge>}
                {e.assist_player && (
                  <span className="text-muted-foreground">
                    {" "}
                    (asistencia: {formatPlayerName(e.assist_player.full_name, e.assist_player.nickname)})
                  </span>
                )}
              </span>
              <span className="text-muted-foreground">
                {e.team?.name}
                {e.minute != null && ` · ${e.minute}'`}
              </span>
            </div>
          ))}
          {events.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin eventos registrados todavía.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {[match.home_team, match.away_team].map((team) =>
          team ? (
            <Card key={team.id}>
              <CardHeader>
                <CardTitle>{team.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {byTeam(team.id).map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span>
                      {p.player ? formatPlayerName(p.player.full_name, p.player.nickname) : "—"}
                      {p.is_captain && <Badge className="ml-2">C</Badge>}
                      {p.is_goalkeeper && <Badge className="ml-2" variant="secondary">Arquero</Badge>}
                      {p.role === "substitute" && (
                        <Badge className="ml-2" variant="outline">
                          Suplente {p.entered_minute != null ? `· entró ${p.entered_minute}'` : ""}
                        </Badge>
                      )}
                      {p.player?.is_external && (
                        <Badge className="ml-2" variant="outline">
                          Externo
                        </Badge>
                      )}
                    </span>
                    {p.exited_minute != null && (
                      <span className="text-muted-foreground">salió {p.exited_minute}&apos;</span>
                    )}
                  </div>
                ))}
                {byTeam(team.id).length === 0 && (
                  <p className="text-sm text-muted-foreground">Sin alineación cargada.</p>
                )}
              </CardContent>
            </Card>
          ) : null
        )}
      </div>
    </div>
  );
}
