"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addLineup } from "@/lib/actions/match-participants";
import { MAX_STARTERS } from "@/lib/match-constants";
import { callAction } from "@/lib/call-action";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RosterPlayer = { id: string; full_name: string };
type PlayerStatus = "none" | "starter" | "substitute";

const STATUS_OPTIONS: { value: PlayerStatus; label: string }[] = [
  { value: "none", label: "No juega" },
  { value: "starter", label: "Titular" },
  { value: "substitute", label: "Suplente" },
];

export function LineupBuilder({
  matchId,
  seasonId,
  team,
  roster,
}: {
  matchId: string;
  seasonId: string;
  team: { id: string; name: string };
  roster: RosterPlayer[];
}) {
  const [status, setStatus] = useState<Record<string, PlayerStatus>>({});
  const [goalkeeperId, setGoalkeeperId] = useState<string | undefined>(undefined);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const starters = roster.filter((p) => status[p.id] === "starter");
  const totalSelected = roster.filter((p) => status[p.id] && status[p.id] !== "none").length;

  function handleSubmit() {
    const formData = new FormData();
    formData.set("match_id", matchId);
    formData.set("season_id", seasonId);
    formData.set("team_id", team.id);
    if (goalkeeperId) formData.set("goalkeeper_id", goalkeeperId);
    for (const p of roster) {
      if (status[p.id] === "starter") formData.append("starter_ids", p.id);
      if (status[p.id] === "substitute") formData.append("substitute_ids", p.id);
    }

    startTransition(async () => {
      try {
        await callAction(addLineup, formData);
        toast.success("Alineación cargada.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  if (roster.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Este equipo todavía no tiene plantilla cargada para la temporada — agregá jugadores uno por
        uno más abajo (por ejemplo si son todos prestados o externos).
      </p>
    );
  }

  return (
    <div className="space-y-3 rounded-md border p-3">
      <p className="text-xs font-medium text-muted-foreground">
        Armar alineación desde la plantilla — no todos juegan todas las semanas, marcá quién es
        titular, quién queda en el banco y quién no va este partido. Máximo {MAX_STARTERS} titulares.
      </p>
      <div className="space-y-1.5">
        {roster.map((p) => (
          <div key={p.id} className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-2">
            <span className="truncate">{p.full_name}</span>
            <div className="flex shrink-0 gap-1">
              {STATUS_OPTIONS.map((opt) => {
                const isCurrent = (status[p.id] ?? "none") === opt.value;
                const disabled =
                  opt.value === "starter" && !isCurrent && starters.length >= MAX_STARTERS;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={disabled}
                    title={disabled ? `Ya hay ${MAX_STARTERS} titulares marcados.` : undefined}
                    onClick={() => setStatus((prev) => ({ ...prev, [p.id]: opt.value }))}
                    className={cn(
                      "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                      disabled && "cursor-not-allowed opacity-40",
                      isCurrent
                        ? opt.value === "starter"
                          ? "bg-primary text-primary-foreground"
                          : opt.value === "substitute"
                            ? "bg-secondary text-secondary-foreground"
                            : "bg-muted text-muted-foreground"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <Select
          value={goalkeeperId}
          onValueChange={(v) => v && setGoalkeeperId(v)}
          items={starters.map((p) => ({ value: p.id, label: p.full_name }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="¿Quién arranca de arquero?" />
          </SelectTrigger>
          <SelectContent>
            {starters.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.full_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="button" size="sm" disabled={pending || totalSelected === 0} onClick={handleSubmit}>
        {pending ? "Guardando..." : `Confirmar alineación (${totalSelected})`}
      </Button>
    </div>
  );
}
