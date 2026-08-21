import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getPlayer,
  getPlayerStatsBySeason,
  getPlayerStatsTotal,
  getGoalkeeperStatsTotal,
  getPlayerTeamHistory,
} from "@/lib/queries/players";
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
import { TeamCrest } from "@/components/public/team-crest";
import { formatPlayerName } from "@/lib/utils";

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ playerId: string }>;
}) {
  const { playerId } = await params;
  const player = await getPlayer(playerId);
  if (!player) notFound();

  const [total, bySeasonRaw, teamHistory, goalkeeperStats] = await Promise.all([
    getPlayerStatsTotal(playerId),
    getPlayerStatsBySeason(playerId),
    getPlayerTeamHistory(playerId),
    getGoalkeeperStatsTotal(playerId),
  ]);

  const bySeason = bySeasonRaw.filter((s) => s.season);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <TeamCrest name={player.full_name} logoUrl={player.photo_url} size="lg" />
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {formatPlayerName(player.full_name, player.nickname)}
          </h1>
          <div className="mt-1 flex flex-wrap gap-2">
            {player.positions?.map((pos) => (
              <Badge key={pos} variant="secondary">
                {pos}
              </Badge>
            ))}
            {player.is_external && <Badge variant="outline">Externo</Badge>}
          </div>
        </div>
      </div>

      {total && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-6 text-sm">
            <span>Partidos: <b className="tabular-nums">{total.matches_played}</b></span>
            <span>Goles: <b className="tabular-nums text-primary">{total.goals}</b></span>
            <span>Asistencias: <b className="tabular-nums">{total.assists}</b></span>
            <span>Autogoles: <b className="tabular-nums">{total.own_goals}</b></span>
            <span>🟨 <b className="tabular-nums">{total.yellow_cards}</b></span>
            <span>🟥 <b className="tabular-nums">{total.red_cards}</b></span>
          </CardContent>
        </Card>
      )}

      {goalkeeperStats && goalkeeperStats.matches_as_goalkeeper > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Como arquero</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-6 text-sm">
            <span>Partidos atajando: <b className="tabular-nums">{goalkeeperStats.matches_as_goalkeeper}</b></span>
            <span>Vallas en cero: <b className="tabular-nums text-primary">{goalkeeperStats.clean_sheets}</b></span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Por temporada</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs">Temporada</TableHead>
                <TableHead className="text-center text-xs">PJ</TableHead>
                <TableHead className="text-center text-xs">Goles</TableHead>
                <TableHead className="text-center text-xs">Asist.</TableHead>
                <TableHead className="text-center text-xs">Autogoles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bySeason.map((s) => (
                <TableRow key={s.season_id} className="border-white/5">
                  <TableCell className="text-sm">{s.season?.name}</TableCell>
                  <TableCell className="text-center text-sm tabular-nums">{s.matches_played}</TableCell>
                  <TableCell className="text-center text-sm font-bold tabular-nums text-primary">{s.goals}</TableCell>
                  <TableCell className="text-center text-sm tabular-nums">{s.assists}</TableCell>
                  <TableCell className="text-center text-sm tabular-nums">{s.own_goals}</TableCell>
                </TableRow>
              ))}
              {bySeason.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                    Sin estadísticas todavía.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Equipos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {teamHistory.map((t) => (
            <Link
              key={t.id}
              href={`/equipos/${t.team?.slug}`}
              className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-secondary/50"
            >
              <span className="flex items-center gap-2">
                <TeamCrest name={t.team?.name ?? "—"} logoUrl={t.team?.logo_url} size="sm" />
                {t.team?.name}
              </span>
              <span className="text-muted-foreground">{t.season?.name}</span>
            </Link>
          ))}
          {teamHistory.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin equipos registrados.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
