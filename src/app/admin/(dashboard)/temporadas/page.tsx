import Link from "next/link";
import { listSeasons } from "@/lib/queries/seasons";
import { createSeason } from "@/lib/actions/seasons";
import { CreateEntityDialog } from "@/components/admin/create-entity-dialog";
import { SeasonFormFields } from "@/components/admin/season-form-fields";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminTemporadasPage() {
  const seasons = await listSeasons();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Temporadas</h1>
        <CreateEntityDialog triggerLabel="Nueva temporada" title="Crear temporada" action={createSeason}>
          <SeasonFormFields />
        </CreateEntityDialog>
      </div>

      <div className="space-y-3">
        {seasons.map((season) => (
          <Link key={season.id} href={`/admin/temporadas/${season.id}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardContent className="flex flex-wrap items-center justify-between gap-2 py-4">
                <span className="font-medium">{season.name}</span>
                {season.is_active && <Badge>Activa</Badge>}
              </CardContent>
            </Card>
          </Link>
        ))}
        {seasons.length === 0 && <p className="text-muted-foreground">No hay temporadas todavía.</p>}
      </div>
    </div>
  );
}
