import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getGameDay, getGameDayMatches } from "@/lib/queries/game-days";
import { updateGameDay, deleteGameDay } from "@/lib/actions/game-days";
import { GameDayMatchForm } from "@/components/admin/game-day-match-form";
import { EditEntityForm } from "@/components/admin/edit-entity-form";
import { GameDayFormFields } from "@/components/admin/game-day-form-fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusLabel: Record<string, string> = {
  scheduled: "Programado",
  in_progress: "En juego",
  finished: "Finalizado",
  postponed: "Postergado",
  cancelled: "Cancelado",
};

export default async function GameDayDetailPage({
  params,
}: {
  params: Promise<{ gameDayId: string }>;
}) {
  const { gameDayId } = await params;
  const gameDay = await getGameDay(gameDayId);
  if (!gameDay) notFound();

  const supabase = await createClient();
  const [matches, { data: seasonTeams }] = await Promise.all([
    getGameDayMatches(gameDayId),
    supabase.from("season_teams").select("team:teams(id, name)").eq("season_id", gameDay.season_id),
  ]);

  const teams = (seasonTeams ?? [])
    .map((st) => st.team)
    .filter((t): t is { id: string; name: string } => Boolean(t));

  const updateWithId = updateGameDay.bind(null, gameDayId);
  const deleteWithId = deleteGameDay.bind(null, gameDayId);

  // Resumen por equipo dentro de esta jornada: PJ, G-E-P y minutos totales en cancha —
  // ayuda a decidir quién sale (perdió, o en empate quién llevaba más tiempo jugando).
  const summary = new Map(
    teams.map((t) => [t.id, { team: t, played: 0, won: 0, drawn: 0, lost: 0, minutes: 0 }])
  );
  for (const m of matches) {
    if (m.status !== "finished") continue;
    const home = summary.get(m.home_team_id);
    const away = summary.get(m.away_team_id);
    if (home) {
      home.played++;
      home.minutes += m.duration_minutes;
      if (m.home_score > m.away_score) home.won++;
      else if (m.home_score === m.away_score) home.drawn++;
      else home.lost++;
    }
    if (away) {
      away.played++;
      away.minutes += m.duration_minutes;
      if (m.away_score > m.home_score) away.won++;
      else if (m.away_score === m.home_score) away.drawn++;
      else away.lost++;
    }
  }

  // Sugerencia de próximo partido: no reemplaza el criterio del admin, solo ayuda.
  let suggestedHomeTeamId: string | undefined;
  let suggestedAwayTeamId: string | undefined;
  const finishedMatches = matches.filter((m) => m.status === "finished");
  const lastMatch = finishedMatches[finishedMatches.length - 1];
  if (lastMatch && teams.length === 3) {
    const restingTeam = teams.find(
      (t) => t.id !== lastMatch.home_team_id && t.id !== lastMatch.away_team_id
    );
    const isDraw = lastMatch.home_score === lastMatch.away_score;
    let staysTeamId: string;
    if (isDraw) {
      const homeMinutes = summary.get(lastMatch.home_team_id)?.minutes ?? 0;
      const awayMinutes = summary.get(lastMatch.away_team_id)?.minutes ?? 0;
      staysTeamId = homeMinutes <= awayMinutes ? lastMatch.home_team_id : lastMatch.away_team_id;
    } else {
      staysTeamId =
        lastMatch.home_score > lastMatch.away_score ? lastMatch.home_team_id : lastMatch.away_team_id;
    }
    suggestedHomeTeamId = staysTeamId;
    suggestedAwayTeamId = restingTeam?.id;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          {new Date(gameDay.date + "T00:00:00").toLocaleDateString("es-CO", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </h1>
        <p className="text-sm text-muted-foreground">
          {gameDay.venue}
          {gameDay.start_time && ` · ${gameDay.start_time.slice(0, 5)} - ${gameDay.end_time?.slice(0, 5) ?? ""}`}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar jornada</CardTitle>
        </CardHeader>
        <CardContent>
          <EditEntityForm action={updateWithId} deleteAction={deleteWithId}>
            <GameDayFormFields key={JSON.stringify(gameDay)} gameDay={gameDay} />
          </EditEntityForm>
        </CardContent>
      </Card>

      {teams.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resumen de la jornada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipo</TableHead>
                  <TableHead className="text-center">PJ</TableHead>
                  <TableHead className="text-center">G</TableHead>
                  <TableHead className="text-center">E</TableHead>
                  <TableHead className="text-center">P</TableHead>
                  <TableHead className="text-center">Min. en cancha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...summary.values()].map((s) => (
                  <TableRow key={s.team.id}>
                    <TableCell className="font-medium">{s.team.name}</TableCell>
                    <TableCell className="text-center">{s.played}</TableCell>
                    <TableCell className="text-center">{s.won}</TableCell>
                    <TableCell className="text-center">{s.drawn}</TableCell>
                    <TableCell className="text-center">{s.lost}</TableCell>
                    <TableCell className="text-center">{s.minutes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Partidos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {matches.map((m) => (
            <Link
              key={m.id}
              href={`/admin/partidos/${m.id}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
            >
              <span>
                {m.home_team?.name} {m.status === "finished" ? `${m.home_score} - ${m.away_score}` : "vs"}{" "}
                {m.away_team?.name}
              </span>
              <Badge variant="outline">{statusLabel[m.status]}</Badge>
            </Link>
          ))}
          {matches.length === 0 && <p className="text-sm text-muted-foreground">Sin partidos todavía.</p>}
        </CardContent>
      </Card>

      {teams.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Agregar partido</CardTitle>
            {suggestedHomeTeamId && (
              <p className="text-xs text-muted-foreground">
                Sugerencia según el resultado anterior — cambiá los equipos si no aplica.
              </p>
            )}
          </CardHeader>
          <CardContent>
            <GameDayMatchForm
              seasonId={gameDay.season_id}
              gameDayId={gameDay.id}
              teams={teams}
              defaultVenue={gameDay.venue ?? ""}
              defaultDate={`${gameDay.date}T${gameDay.start_time?.slice(0, 5) ?? "00:00"}`}
              suggestedHomeTeamId={suggestedHomeTeamId}
              suggestedAwayTeamId={suggestedAwayTeamId}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
