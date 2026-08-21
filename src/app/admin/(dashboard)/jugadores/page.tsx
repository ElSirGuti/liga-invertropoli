import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createPlayer } from "@/lib/actions/players";
import { CreateEntityDialog } from "@/components/admin/create-entity-dialog";
import { PlayerFormFields } from "@/components/admin/player-form-fields";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPlayerName } from "@/lib/utils";

export default async function AdminJugadoresPage() {
  const supabase = await createClient();
  const { data: players } = await supabase.from("players").select("*").order("full_name");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Jugadores</h1>
        <CreateEntityDialog triggerLabel="Nuevo jugador" title="Crear jugador" action={createPlayer}>
          <PlayerFormFields />
        </CreateEntityDialog>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {players?.map((player) => (
          <Link key={player.id} href={`/admin/jugadores/${player.id}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardContent className={`py-4 ${!player.is_active ? "opacity-60" : ""}`}>
                <p className="font-medium">
                  {formatPlayerName(player.full_name, player.nickname)}
                  {player.is_external && (
                    <Badge variant="outline" className="ml-2">
                      Externo
                    </Badge>
                  )}
                  {!player.is_active && (
                    <Badge variant="outline" className="ml-2">
                      Inactivo
                    </Badge>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {player.positions?.length ? player.positions.join(", ") : "Sin posición"}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
        {(!players || players.length === 0) && (
          <p className="text-muted-foreground">No hay jugadores todavía.</p>
        )}
      </div>
    </div>
  );
}
