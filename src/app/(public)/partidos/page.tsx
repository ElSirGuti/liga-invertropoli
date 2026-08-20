import { getActiveSeason } from "@/lib/queries/seasons";
import { listMatches } from "@/lib/queries/matches";
import { MatchCard } from "@/components/public/match-card";

export default async function PartidosPage() {
  const season = await getActiveSeason();
  if (!season) return <p className="text-muted-foreground">No hay temporada activa.</p>;

  const matches = await listMatches(season.id);

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Partidos — {season.name}</h1>
      <div className="space-y-2">
        {matches.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
        {matches.length === 0 && (
          <p className="text-muted-foreground">No hay partidos cargados en esta temporada.</p>
        )}
      </div>
    </div>
  );
}
