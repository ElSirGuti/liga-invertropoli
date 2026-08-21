"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  addParticipant,
  removeParticipant,
  setMatchCaptain,
  setMatchGoalkeeper,
} from "@/lib/actions/match-participants";
import { substitutePlayer } from "@/lib/actions/match-participants";
import { MAX_STARTERS } from "@/lib/match-constants";
import { callAction } from "@/lib/call-action";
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

type Participant = {
  id: string;
  player_id: string;
  role: "starter" | "substitute";
  is_goalkeeper: boolean;
  is_captain: boolean;
  entered_minute: number | null;
  exited_minute: number | null;
  player: { id: string; full_name: string; is_external: boolean } | null;
};

type Player = { id: string; full_name: string };

export function MatchParticipantsPanel({
  matchId,
  team,
  participants,
  allPlayers,
  takenPlayerIds,
}: {
  matchId: string;
  team: { id: string; name: string };
  participants: Participant[];
  allPlayers: Player[];
  takenPlayerIds: string[];
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const active = participants.filter((p) => p.exited_minute == null);
  const hasActiveGoalkeeper = active.some((p) => p.is_goalkeeper);
  const startersCount = active.filter((p) => p.role === "starter").length;
  const startersFull = startersCount >= MAX_STARTERS;
  const thisTeamIds = new Set(participants.map((p) => p.player_id));
  const otherTeamIds = new Set(takenPlayerIds.filter((id) => !thisTeamIds.has(id)));
  const addablePlayers = allPlayers.filter((p) => !thisTeamIds.has(p.id) && !otherTeamIds.has(p.id));
  const enterablePlayers = allPlayers.filter((p) => !otherTeamIds.has(p.id));

  function handleAdd(formData: FormData) {
    formData.set("match_id", matchId);
    formData.set("team_id", team.id);
    startTransition(async () => {
      try {
        await callAction(addParticipant, formData);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleRemove(participantId: string) {
    startTransition(async () => {
      try {
        await removeParticipant(participantId, matchId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleSetCaptain(playerId: string) {
    startTransition(async () => {
      try {
        await setMatchCaptain(matchId, team.id, playerId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleSetGoalkeeper(playerId: string) {
    startTransition(async () => {
      try {
        await setMatchGoalkeeper(matchId, team.id, playerId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleSubstitute(formData: FormData) {
    formData.set("match_id", matchId);
    formData.set("team_id", team.id);
    startTransition(async () => {
      try {
        await callAction(substitutePlayer, formData);
        toast.success("Sustitución cargada.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        {participants.map((p) => (
          <div
            key={p.id}
            className="flex flex-col gap-2 rounded-md border px-3 py-1.5 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="flex flex-wrap items-center gap-1">
              {p.player?.full_name}
              {p.is_captain && (
                <Badge className="ml-2" variant="default">
                  C
                </Badge>
              )}
              {p.is_goalkeeper && (
                <Badge variant="secondary" className="ml-2" title="Arquero">
                  🧤
                </Badge>
              )}
              {p.role === "substitute" && (
                <Badge variant="outline" className="ml-2">
                  Suplente{p.entered_minute != null ? ` · entró ${p.entered_minute}'` : ""}
                </Badge>
              )}
              {p.player?.is_external && (
                <Badge variant="outline" className="ml-2">
                  Externo
                </Badge>
              )}
              {p.exited_minute != null && (
                <span className="ml-2 text-muted-foreground">salió {p.exited_minute}&apos;</span>
              )}
            </span>
            {p.exited_minute == null && (
              <span className="flex gap-2">
                {!p.is_captain && (
                  <button
                    onClick={() => handleSetCaptain(p.player_id)}
                    disabled={pending}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Hacer capitán
                  </button>
                )}
                {!p.is_goalkeeper && (
                  <button
                    onClick={() => handleSetGoalkeeper(p.player_id)}
                    disabled={pending}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Hacer arquero
                  </button>
                )}
                <button
                  onClick={() => handleRemove(p.id)}
                  disabled={pending}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Quitar
                </button>
              </span>
            )}
          </div>
        ))}
        {participants.length === 0 && (
          <p className="text-sm text-muted-foreground">Sin alineación cargada.</p>
        )}
      </div>

      <form action={handleAdd} className="space-y-2 rounded-md border p-3">
        <p className="text-xs font-medium text-muted-foreground">Agregar jugador a la alineación</p>
        <Select name="player_id" items={addablePlayers.map((p) => ({ value: p.id, label: p.full_name }))}>
          <SelectTrigger>
            <SelectValue placeholder="Jugador" />
          </SelectTrigger>
          <SelectContent>
            {addablePlayers.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {addablePlayers.length < allPlayers.length && (
          <p className="text-xs text-muted-foreground">
            No aparecen jugadores que ya participan en este partido con el otro equipo.
          </p>
        )}
        <Select
          key={startersFull ? "role-full" : "role-open"}
          name="role"
          defaultValue={startersFull ? "substitute" : "starter"}
          items={[
            { value: "starter", label: "Titular" },
            { value: "substitute", label: "Suplente (banco)" },
          ]}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="starter" disabled={startersFull}>
              Titular
            </SelectItem>
            <SelectItem value="substitute">Suplente (banco)</SelectItem>
          </SelectContent>
        </Select>
        {startersFull && (
          <p className="text-xs text-muted-foreground">
            Este equipo ya tiene {MAX_STARTERS} titulares confirmados — solo se puede agregar como
            suplente.
          </p>
        )}
        <label
          className="flex items-center gap-2 text-sm"
          title={hasActiveGoalkeeper ? "Este equipo ya tiene un arquero activo. Quitalo o sustituilo antes de asignar otro." : undefined}
        >
          <input
            type="checkbox"
            name="is_goalkeeper"
            value="true"
            className="h-4 w-4"
            disabled={hasActiveGoalkeeper}
          />
          <span className={hasActiveGoalkeeper ? "text-muted-foreground" : undefined}>Es el arquero</span>
        </label>
        {hasActiveGoalkeeper && (
          <p className="text-xs text-muted-foreground">
            Ya hay un arquero activo en este equipo — usá &quot;Hacer arquero&quot; para reemplazarlo.
          </p>
        )}
        <Button type="submit" size="sm" disabled={pending}>
          Agregar
        </Button>
      </form>

      {active.length > 0 && (
        <form action={handleSubstitute} className="space-y-2 rounded-md border p-3">
          <p className="text-xs font-medium text-muted-foreground">Registrar sustitución</p>
          <Select
            name="player_out_id"
            items={active.map((p) => ({ value: p.player_id, label: p.player?.full_name ?? "" }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sale" />
            </SelectTrigger>
            <SelectContent>
              {active.map((p) => (
                <SelectItem key={p.player_id} value={p.player_id}>
                  {p.player?.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            name="player_in_id"
            items={enterablePlayers.map((p) => ({ value: p.id, label: p.full_name }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Entra" />
            </SelectTrigger>
            <SelectContent>
              {enterablePlayers.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input name="minute" type="number" placeholder="Minuto" min={0} required />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_goalkeeper" value="true" className="h-4 w-4" />
            Entra como arquero
          </label>
          {hasActiveGoalkeeper && (
            <p className="text-xs text-muted-foreground">
              Marcá esto solo si el que sale es el arquero actual — si no, primero quitale la
              designación desde &quot;Hacer arquero&quot; con otro jugador.
            </p>
          )}
          <Button type="submit" size="sm" disabled={pending}>
            Sustituir
          </Button>
        </form>
      )}
    </div>
  );
}
