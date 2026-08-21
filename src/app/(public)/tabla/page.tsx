import { getActiveSeason, listSeasons } from "@/lib/queries/seasons";
import { getStandings } from "@/lib/queries/standings";
import { StandingsTable } from "@/components/public/standings-table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function TablaPage({
  searchParams,
}: {
  searchParams: Promise<{ temporada?: string }>;
}) {
  const { temporada } = await searchParams;
  const seasons = await listSeasons();
  const activeSeason = await getActiveSeason();
  const season = temporada
    ? seasons.find((s) => s.slug === temporada) ?? activeSeason
    : activeSeason;

  if (!season) {
    return <p className="text-muted-foreground">No hay temporadas cargadas todavía.</p>;
  }

  const standings = await getStandings(season.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Tabla de posiciones</h1>
        <div className="flex flex-wrap gap-2">
          {seasons.map((s) => (
            <Link key={s.id} href={`/tabla?temporada=${s.slug}`}>
              <Badge variant={s.id === season.id ? "default" : "outline"}>{s.name}</Badge>
            </Link>
          ))}
        </div>
      </div>
      <StandingsTable rows={standings} />
    </div>
  );
}
