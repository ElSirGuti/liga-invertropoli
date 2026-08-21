import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database } from "@/lib/types/database.types";

type GameDay = Database["public"]["Tables"]["game_days"]["Row"];

export function GameDayFormFields({
  gameDay,
  seasonId,
}: {
  gameDay?: GameDay | null;
  seasonId?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="date">Fecha</Label>
        <Input id="date" name="date" type="date" required defaultValue={gameDay?.date ?? ""} />
      </div>
      {seasonId && <input type="hidden" name="season_id" value={seasonId} />}
      <div className="space-y-1.5">
        <Label htmlFor="venue">Cancha</Label>
        <Input id="venue" name="venue" placeholder="Cancha El Bosque" defaultValue={gameDay?.venue ?? ""} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="start_time">Desde</Label>
          <Input id="start_time" name="start_time" type="time" defaultValue={gameDay?.start_time ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end_time">Hasta</Label>
          <Input id="end_time" name="end_time" type="time" defaultValue={gameDay?.end_time ?? ""} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notas</Label>
        <Input id="notes" name="notes" defaultValue={gameDay?.notes ?? ""} />
      </div>
    </div>
  );
}
