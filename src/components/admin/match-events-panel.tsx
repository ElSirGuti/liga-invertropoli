"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addMatchEvent, deleteMatchEvent } from "@/lib/actions/match-events";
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

const eventLabel: Record<string, string> = {
  goal: "⚽ Gol",
  own_goal: "🥅 Autogol",
  yellow_card: "🟨 Amarilla",
  red_card: "🟥 Roja",
};

type Team = { id: string; name: string };
type Player = { id: string; full_name: string };
type MatchEvent = {
  id: string;
  type: string;
  minute: number | null;
  is_penalty: boolean;
  team: { name: string } | null;
  player: { full_name: string } | null;
  assist_player: { full_name: string } | null;
};

export function MatchEventsPanel({
  matchId,
  seasonId,
  homeTeam,
  awayTeam,
  playersByTeam,
  events,
}: {
  matchId: string;
  seasonId: string;
  homeTeam: Team;
  awayTeam: Team;
  playersByTeam: Record<string, Player[]>;
  events: MatchEvent[];
}) {
  const [teamId, setTeamId] = useState(homeTeam.id);
  const [type, setType] = useState("goal");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const players = playersByTeam[teamId] ?? [];

  function handleSubmit(formData: FormData) {
    formData.set("match_id", matchId);
    formData.set("season_id", seasonId);
    startTransition(async () => {
      try {
        await callAction(addMatchEvent, formData);
        toast.success("Evento cargado.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleDelete(eventId: string) {
    startTransition(async () => {
      try {
        await deleteMatchEvent(eventId, matchId);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        {events.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded-md border px-3 py-1.5 text-sm">
            <span>
              {eventLabel[e.type]} — {e.player?.full_name ?? "—"}
              {e.is_penalty && (
                <Badge variant="secondary" className="ml-2">
                  Penal
                </Badge>
              )}
              {e.assist_player && (
                <span className="text-muted-foreground"> (asist: {e.assist_player.full_name})</span>
              )}
              <Badge variant="outline" className="ml-2">
                {e.team?.name}
              </Badge>
              {e.minute != null && <span className="ml-2 text-muted-foreground">{e.minute}&apos;</span>}
            </span>
            <button
              onClick={() => handleDelete(e.id)}
              disabled={pending}
              className="text-xs text-muted-foreground hover:text-destructive"
            >
              Eliminar
            </button>
          </div>
        ))}
        {events.length === 0 && <p className="text-sm text-muted-foreground">Sin eventos todavía.</p>}
      </div>

      <form action={handleSubmit} className="space-y-2 rounded-md border p-3">
        <p className="text-xs font-medium text-muted-foreground">Cargar evento</p>

        <Select
          name="team_id"
          value={teamId}
          onValueChange={(v) => v && setTeamId(v)}
          items={[
            { value: homeTeam.id, label: homeTeam.name },
            { value: awayTeam.id, label: awayTeam.name },
          ]}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={homeTeam.id}>{homeTeam.name}</SelectItem>
            <SelectItem value={awayTeam.id}>{awayTeam.name}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          name="type"
          value={type}
          onValueChange={(v) => v && setType(v)}
          items={[
            { value: "goal", label: "Gol" },
            { value: "own_goal", label: "Autogol" },
            { value: "yellow_card", label: "Tarjeta amarilla" },
            { value: "red_card", label: "Tarjeta roja" },
          ]}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="goal">Gol</SelectItem>
            <SelectItem value="own_goal">Autogol</SelectItem>
            <SelectItem value="yellow_card">Tarjeta amarilla</SelectItem>
            <SelectItem value="red_card">Tarjeta roja</SelectItem>
          </SelectContent>
        </Select>

        {(() => {
          const eventPlayers =
            type === "own_goal"
              ? (teamId === homeTeam.id ? playersByTeam[awayTeam.id] : playersByTeam[homeTeam.id]) ?? []
              : players;
          return (
            <Select
              name="player_id"
              items={eventPlayers.map((p) => ({ value: p.id, label: p.full_name }))}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={type === "own_goal" ? "Autor del autogol (del equipo rival)" : "Jugador"}
                />
              </SelectTrigger>
              <SelectContent>
                {eventPlayers.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        })()}

        {type === "goal" && (
          <>
            <Select
              name="assist_player_id"
              items={players.map((p) => ({ value: p.id, label: p.full_name }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Asistencia (opcional)" />
              </SelectTrigger>
              <SelectContent>
                {players.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_penalty" value="true" className="h-4 w-4" />
              Fue de penal
            </label>
          </>
        )}

        <Input name="minute" type="number" placeholder="Minuto (opcional)" min={0} />

        <Button type="submit" size="sm" disabled={pending}>
          Agregar evento
        </Button>
      </form>
    </div>
  );
}
