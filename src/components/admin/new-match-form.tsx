"use client";

import { useState, useTransition } from "react";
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
type Season = { id: string; name: string; teams: Team[] };

export function NewMatchForm({ seasons }: { seasons: Season[] }) {
  const [seasonId, setSeasonId] = useState(seasons[0]?.id ?? "");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const teams = seasons.find((s) => s.id === seasonId)?.teams ?? [];

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        const matchId = await callAction(createMatch, formData);
        toast.success("Partido creado.");
        router.push(`/admin/partidos/${matchId}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="max-w-md space-y-4">
      <div className="space-y-1.5">
        <Label>Temporada</Label>
        <Select
          name="season_id"
          value={seasonId}
          onValueChange={(value) => value && setSeasonId(value)}
          required
          items={seasons.map((s) => ({ value: s.id, label: s.name }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar temporada" />
          </SelectTrigger>
          <SelectContent>
            {seasons.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Equipo local</Label>
        <Select name="home_team_id" required items={teams.map((t) => ({ value: t.id, label: t.name }))}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar equipo" />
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
        <Label>Equipo visitante</Label>
        <Select name="away_team_id" required items={teams.map((t) => ({ value: t.id, label: t.name }))}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar equipo" />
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
        <Label htmlFor="match_date">Fecha y hora</Label>
        <Input id="match_date" name="match_date" type="datetime-local" required />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="duration_minutes">Duración (minutos)</Label>
        <Input id="duration_minutes" name="duration_minutes" type="number" defaultValue={90} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="venue">Cancha</Label>
        <Input id="venue" name="venue" />
      </div>

      <Button type="submit" disabled={pending || !teams.length}>
        {pending ? "Creando..." : "Crear partido"}
      </Button>
      {!teams.length && (
        <p className="text-sm text-muted-foreground">
          Esta temporada todavía no tiene equipos asignados.
        </p>
      )}
    </form>
  );
}
