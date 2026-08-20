import Link from "next/link";
import { listTeams } from "@/lib/queries/teams";
import { Card, CardContent } from "@/components/ui/card";
import { TeamCrest } from "@/components/public/team-crest";

export default async function EquiposPage() {
  const teams = await listTeams();

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Equipos</h1>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {teams.map((team) => (
          <Link key={team.id} href={`/equipos/${team.slug}`}>
            <Card className="h-full transition-colors hover:bg-secondary/40">
              <CardContent className="flex flex-col items-center gap-3 py-6">
                <TeamCrest name={team.name} logoUrl={team.logo_url} size="lg" />
                <span className="font-semibold">{team.name}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
        {teams.length === 0 && <p className="text-muted-foreground">No hay equipos cargados.</p>}
      </div>
    </div>
  );
}
