"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addTeamToSeason, removeTeamFromSeason } from "@/lib/actions/seasons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Team = { id: string; name: string };

export function SeasonTeamsManager({
  seasonId,
  participatingTeams,
  availableTeams,
}: {
  seasonId: string;
  participatingTeams: Team[];
  availableTeams: Team[];
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleAdd(formData: FormData) {
    const teamId = String(formData.get("team_id") ?? "");
    if (!teamId) return;
    startTransition(async () => {
      try {
        await addTeamToSeason(seasonId, teamId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleRemove(teamId: string) {
    startTransition(async () => {
      try {
        await removeTeamFromSeason(seasonId, teamId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {participatingTeams.map((team) => (
          <Badge key={team.id} variant="secondary" className="gap-2">
            {team.name}
            <button onClick={() => handleRemove(team.id)} disabled={pending} className="text-xs">
              ✕
            </button>
          </Badge>
        ))}
        {participatingTeams.length === 0 && (
          <p className="text-sm text-muted-foreground">Ningún equipo asignado todavía.</p>
        )}
      </div>

      {availableTeams.length > 0 && (
        <form action={handleAdd} className="flex flex-col gap-2 sm:flex-row">
          <Select name="team_id" items={availableTeams.map((t) => ({ value: t.id, label: t.name }))}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="Agregar equipo..." />
            </SelectTrigger>
            <SelectContent>
              {availableTeams.map((team) => (
                <SelectItem key={team.id} value={team.id}>
                  {team.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" disabled={pending}>
            Agregar
          </Button>
        </form>
      )}
    </div>
  );
}
