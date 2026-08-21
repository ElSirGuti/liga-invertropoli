import Link from "next/link";
import { getActiveSeason } from "@/lib/queries/seasons";
import { listGameDays } from "@/lib/queries/game-days";
import { createGameDay } from "@/lib/actions/game-days";
import { CreateEntityDialog } from "@/components/admin/create-entity-dialog";
import { GameDayFormFields } from "@/components/admin/game-day-form-fields";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminGameDaysPage() {
  const season = await getActiveSeason();
  const gameDays = season ? await listGameDays(season.id) : [];

  async function handleCreate(formData: FormData) {
    "use server";
    await createGameDay(formData);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Jornadas</h1>
        {season && (
          <CreateEntityDialog triggerLabel="Nueva jornada" title="Crear jornada" action={handleCreate}>
            <GameDayFormFields seasonId={season.id} />
          </CreateEntityDialog>
        )}
      </div>

      {!season && (
        <p className="text-muted-foreground">Necesitás una temporada activa para crear jornadas.</p>
      )}

      <div className="space-y-3">
        {gameDays.map((gd) => (
          <Link key={gd.id} href={`/admin/jornadas/${gd.id}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardContent className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-medium">
                  {new Date(gd.date + "T00:00:00").toLocaleDateString("es-CO", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </span>
                <span className="text-sm text-muted-foreground">
                  {gd.venue}
                  {gd.start_time && ` · ${gd.start_time.slice(0, 5)} - ${gd.end_time?.slice(0, 5) ?? ""}`}
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
        {gameDays.length === 0 && season && (
          <p className="text-muted-foreground">No hay jornadas todavía.</p>
        )}
      </div>
    </div>
  );
}
