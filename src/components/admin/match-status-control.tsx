"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateMatchStatus } from "@/lib/actions/matches";
import type { MatchStatus } from "@/lib/types/database.types";
import { Button } from "@/components/ui/button";

const statuses: { value: MatchStatus; label: string }[] = [
  { value: "scheduled", label: "Programado" },
  { value: "in_progress", label: "En juego" },
  { value: "finished", label: "Finalizado" },
  { value: "postponed", label: "Postergado" },
  { value: "cancelled", label: "Cancelado" },
];

export function MatchStatusControl({ matchId, status }: { matchId: string; status: MatchStatus }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick(next: MatchStatus) {
    startTransition(async () => {
      try {
        await updateMatchStatus(matchId, next);
        toast.success("Estado actualizado.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((s) => (
        <Button
          key={s.value}
          size="sm"
          variant={status === s.value ? "default" : "outline"}
          disabled={pending}
          onClick={() => handleClick(s.value)}
        >
          {s.label}
        </Button>
      ))}
    </div>
  );
}
