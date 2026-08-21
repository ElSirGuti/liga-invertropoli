"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setTeamRoster, removeFromRoster, setSeasonCaptain } from "@/lib/actions/seasons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RosterEntry = {
  player_id: string;
  jersey_number: number | null;
  is_captain: boolean;
  player: { full_name: string; is_external: boolean } | null;
};

type Player = { id: string; full_name: string };

export function TeamRosterManager({
  seasonId,
  teamId,
  roster,
  availablePlayers,
}: {
  seasonId: string;
  teamId: string;
  roster: RosterEntry[];
  availablePlayers: Player[];
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleAdd(formData: FormData) {
    const playerId = String(formData.get("player_id") ?? "");
    const jersey = formData.get("jersey_number");
    if (!playerId) return;
    startTransition(async () => {
      try {
        await setTeamRoster(
          seasonId,
          teamId,
          playerId,
          jersey ? Number(jersey) : null,
          false
        );
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleRemove(playerId: string) {
    startTransition(async () => {
      try {
        await removeFromRoster(seasonId, playerId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleSetCaptain(playerId: string) {
    startTransition(async () => {
      try {
        await setSeasonCaptain(seasonId, teamId, playerId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <div className="space-y-2">
      {roster.map((r) => (
        <div
          key={r.player_id}
          className="flex flex-col gap-2 rounded-md border px-3 py-1.5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex flex-wrap items-center gap-1">
            {r.jersey_number != null && <span className="mr-2 text-muted-foreground">#{r.jersey_number}</span>}
            {r.player?.full_name}
            {r.is_captain && (
              <Badge className="ml-2" variant="default">
                Capitán
              </Badge>
            )}
            {r.player?.is_external && (
              <Badge variant="outline" className="ml-2">
                Externo
              </Badge>
            )}
          </span>
          <span className="flex gap-2">
            {!r.is_captain && (
              <button
                onClick={() => handleSetCaptain(r.player_id)}
                disabled={pending}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Hacer capitán
              </button>
            )}
            <button onClick={() => handleRemove(r.player_id)} disabled={pending} className="text-xs text-muted-foreground hover:text-destructive">
              Quitar
            </button>
          </span>
        </div>
      ))}
      {roster.length === 0 && <p className="text-sm text-muted-foreground">Sin jugadores todavía.</p>}

      {availablePlayers.length > 0 && (
        <form action={handleAdd} className="flex flex-col gap-2 pt-2 sm:flex-row">
          <Select name="player_id" items={availablePlayers.map((p) => ({ value: p.id, label: p.full_name }))}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Jugador..." />
            </SelectTrigger>
            <SelectContent>
              {availablePlayers.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input name="jersey_number" type="number" placeholder="#" className="w-full sm:w-20" />
          <Button type="submit" disabled={pending}>
            Agregar
          </Button>
        </form>
      )}
    </div>
  );
}
