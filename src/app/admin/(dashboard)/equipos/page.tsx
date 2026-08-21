import Link from "next/link";
import { listTeams } from "@/lib/queries/teams";
import { createTeam } from "@/lib/actions/teams";
import { CreateEntityDialog } from "@/components/admin/create-entity-dialog";
import { TeamFormFields } from "@/components/admin/team-form-fields";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminEquiposPage() {
  const teams = await listTeams();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Equipos</h1>
        <CreateEntityDialog triggerLabel="Nuevo equipo" title="Crear equipo" action={createTeam}>
          <TeamFormFields />
        </CreateEntityDialog>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {teams.map((team) => (
          <Link key={team.id} href={`/admin/equipos/${team.id}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardContent className="py-4">
                <p className="font-medium">{team.name}</p>
                <p className="text-sm text-muted-foreground">/{team.slug}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
        {teams.length === 0 && <p className="text-muted-foreground">No hay equipos todavía.</p>}
      </div>
    </div>
  );
}
