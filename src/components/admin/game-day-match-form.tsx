"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createMatch } from "@/lib/actions/matches";
import { callAction } from "@/lib/call-action";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Team = { id: string; name: string };

export function GameDayMatchForm({
  seasonId,
  gameDayId,
  teams,
  defaultVenue,
  defaultDate,
  suggestedHomeTeamId,
  suggestedAwayTeamId,
}: {
  seasonId: string;
  gameDayId: string;
  teams: Team[];
  defaultVenue: string;
  defaultDate: string;
  suggestedHomeTeamId?: string;
  suggestedAwayTeamId?: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await callAction(createMatch, formData);
        toast.success("Partido creado.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-3 rounded-md border p-3">
      <input type="hidden" name="season_id" value={seasonId} />
      <input type="hidden" name="game_day_id" value={gameDayId} />
      <input type="hidden" name="venue" value={defaultVenue} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Local</Label>
          <Select
            name="home_team_id"
            defaultValue={suggestedHomeTeamId}
            required
            items={teams.map((t) => ({ value: t.id, label: t.name }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Equipo" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Visitante</Label>
          <Select
            name="away_team_id"
            defaultValue={suggestedAwayTeamId}
            required
            items={teams.map((t) => ({ value: t.id, label: t.name }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Equipo" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="match_date">Hora</Label>
          <Input
            id="match_date"
            name="match_date"
            type="datetime-local"
            required
            defaultValue={defaultDate}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="duration_minutes">Duración (min)</Label>
          <Input id="duration_minutes" name="duration_minutes" type="number" defaultValue={10} />
        </div>
      </div>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Creando..." : "Agregar partido a la jornada"}
      </Button>
    </form>
  );
}
