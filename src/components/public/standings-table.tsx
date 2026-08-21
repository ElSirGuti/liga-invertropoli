import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TeamCrest } from "@/components/public/team-crest";
import { cn } from "@/lib/utils";

type StandingRow = {
  team_id: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  team: { id: string; name: string; slug: string; short_name: string | null; logo_url?: string | null } | null;
};

export function StandingsTable({ rows }: { rows: StandingRow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/5 bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-8 text-xs">#</TableHead>
            <TableHead className="text-xs">Equipo</TableHead>
            <TableHead className="text-center text-xs">PJ</TableHead>
            <TableHead className="text-center text-xs">G</TableHead>
            <TableHead className="text-center text-xs">E</TableHead>
            <TableHead className="text-center text-xs">P</TableHead>
            <TableHead className="hidden text-center text-xs sm:table-cell">GF</TableHead>
            <TableHead className="hidden text-center text-xs sm:table-cell">GC</TableHead>
            <TableHead className="hidden text-center text-xs sm:table-cell">DG</TableHead>
            <TableHead className="text-center text-xs font-bold">Pts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={row.team_id} className={cn("border-white/5", i === 0 && "bg-primary/5")}>
              <TableCell className={cn("relative pl-3 text-xs text-muted-foreground", i === 0 && "border-l-2 border-primary")}>
                {i + 1}
              </TableCell>
              <TableCell className="font-medium">
                <Link
                  href={`/equipos/${row.team?.slug ?? ""}`}
                  className="flex items-center gap-2 hover:underline"
                >
                  <TeamCrest name={row.team?.name ?? "—"} logoUrl={row.team?.logo_url} size="sm" />
                  <span className="truncate">{row.team?.name ?? "—"}</span>
                </Link>
              </TableCell>
              <TableCell className="text-center text-sm tabular-nums text-muted-foreground">{row.played}</TableCell>
              <TableCell className="text-center text-sm tabular-nums text-muted-foreground">{row.won}</TableCell>
              <TableCell className="text-center text-sm tabular-nums text-muted-foreground">{row.drawn}</TableCell>
              <TableCell className="text-center text-sm tabular-nums text-muted-foreground">{row.lost}</TableCell>
              <TableCell className="hidden text-center text-sm tabular-nums text-muted-foreground sm:table-cell">{row.goals_for}</TableCell>
              <TableCell className="hidden text-center text-sm tabular-nums text-muted-foreground sm:table-cell">{row.goals_against}</TableCell>
              <TableCell className="hidden text-center text-sm tabular-nums text-muted-foreground sm:table-cell">{row.goal_difference}</TableCell>
              <TableCell className="text-center text-sm font-bold tabular-nums text-primary">{row.points}</TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={10} className="py-8 text-center text-muted-foreground">
                Todavía no hay partidos finalizados en esta temporada.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
