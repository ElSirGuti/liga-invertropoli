import Link from "next/link";
import { getActiveSeason, listSeasons } from "@/lib/queries/seasons";
import { listPlayerStats } from "@/lib/queries/players";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TeamCrest } from "@/components/public/team-crest";
import { formatPlayerName } from "@/lib/utils";

export default async function JugadoresPage({
  searchParams,
}: {
  searchParams: Promise<{ temporada?: string }>;
}) {
  const { temporada } = await searchParams;
  const seasons = await listSeasons();
  const activeSeason = await getActiveSeason();

  const viewAll = temporada === "historico";
  const season = !viewAll
    ? temporada
      ? seasons.find((s) => s.slug === temporada) ?? activeSeason
      : activeSeason
    : null;

  const stats = await listPlayerStats(season?.id);
  const sorted = [...stats].sort((a, b) => b.goals - a.goals || b.assists - a.assists);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Jugadores {season ? `— ${season.name}` : "— Histórico"}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/jugadores?temporada=historico">
            <Badge variant={viewAll ? "default" : "outline"}>Histórico</Badge>
          </Link>
          {seasons.map((s) => (
            <Link key={s.id} href={`/jugadores?temporada=${s.slug}`}>
              <Badge variant={season?.id === s.id ? "default" : "outline"}>{s.name}</Badge>
            </Link>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/5 bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-8 text-xs">#</TableHead>
              <TableHead className="text-xs">Jugador</TableHead>
              <TableHead className="text-center text-xs">PJ</TableHead>
              <TableHead className="text-center text-xs">Goles</TableHead>
              <TableHead className="text-center text-xs">Asist.</TableHead>
              <TableHead className="hidden text-center text-xs sm:table-cell">Autogoles</TableHead>
              <TableHead className="hidden text-center text-xs sm:table-cell">🟨</TableHead>
              <TableHead className="hidden text-center text-xs sm:table-cell">🟥</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row, i) => (
              <TableRow key={row.player_id} className="border-white/5">
                <TableCell className="text-xs text-muted-foreground">{i + 1}</TableCell>
                <TableCell className="font-medium">
                  <Link href={`/jugadores/${row.player_id}`} className="flex items-center gap-2 hover:underline">
                    <TeamCrest name={row.player?.full_name ?? "—"} logoUrl={row.player?.photo_url} size="sm" />
                    <span className="truncate">
                      {row.player ? formatPlayerName(row.player.full_name, row.player.nickname) : "—"}
                    </span>
                    {row.player?.is_external && (
                      <Badge variant="outline" className="text-[10px]">
                        Externo
                      </Badge>
                    )}
                  </Link>
                </TableCell>
                <TableCell className="text-center text-sm tabular-nums text-muted-foreground">{row.matches_played}</TableCell>
                <TableCell className="text-center text-sm font-bold tabular-nums text-primary">{row.goals}</TableCell>
                <TableCell className="text-center text-sm tabular-nums text-muted-foreground">{row.assists}</TableCell>
                <TableCell className="hidden text-center text-sm tabular-nums text-muted-foreground sm:table-cell">{row.own_goals}</TableCell>
                <TableCell className="hidden text-center text-sm tabular-nums text-muted-foreground sm:table-cell">{row.yellow_cards}</TableCell>
                <TableCell className="hidden text-center text-sm tabular-nums text-muted-foreground sm:table-cell">{row.red_cards}</TableCell>
              </TableRow>
            ))}
            {sorted.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                  Sin estadísticas todavía.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
