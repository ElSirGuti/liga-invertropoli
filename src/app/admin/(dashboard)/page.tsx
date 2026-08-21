import Link from "next/link";
import { getActiveSeason } from "@/lib/queries/seasons";
import { listMatches } from "@/lib/queries/matches";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboardPage() {
  const season = await getActiveSeason();
  const matches = season ? await listMatches(season.id) : [];
  const pending = matches.filter((m) => m.status === "scheduled" || m.status === "in_progress");

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Dashboard</h1>

      <Card>
        <CardHeader>
          <CardTitle>Temporada activa</CardTitle>
        </CardHeader>
        <CardContent>
          {season ? (
            <p>
              {season.name} <Badge className="ml-2">activa</Badge>
            </p>
          ) : (
            <p className="text-muted-foreground">
              No hay temporada activa. Creá una en{" "}
              <Link href="/admin/temporadas" className="underline">
                Temporadas
              </Link>
              .
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Partidos por registrar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {pending.map((m) => (
            <Link
              key={m.id}
              href={`/admin/partidos/${m.id}`}
              className="flex flex-wrap items-center justify-between gap-1 rounded-md border px-3 py-2 text-sm hover:bg-muted"
            >
              <span>
                {m.home_team?.name} vs {m.away_team?.name}
              </span>
              <span className="text-muted-foreground">
                {new Date(m.match_date).toLocaleDateString("es-CO")}
              </span>
            </Link>
          ))}
          {pending.length === 0 && (
            <p className="text-sm text-muted-foreground">No hay partidos pendientes.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
