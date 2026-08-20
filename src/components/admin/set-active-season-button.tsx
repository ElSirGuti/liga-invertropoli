"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setActiveSeason } from "@/lib/actions/seasons";
import { Button } from "@/components/ui/button";

export function SetActiveSeasonButton({ seasonId, isActive }: { seasonId: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (isActive) return null;

  function handleClick() {
    startTransition(async () => {
      try {
        await setActiveSeason(seasonId);
        toast.success("Temporada activada.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "Activando..." : "Marcar como activa"}
    </Button>
  );
}
