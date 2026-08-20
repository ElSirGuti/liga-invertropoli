"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setPlayerActive } from "@/lib/actions/players";
import { Button } from "@/components/ui/button";

export function TogglePlayerActiveButton({
  playerId,
  isActive,
}: {
  playerId: string;
  isActive: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    startTransition(async () => {
      try {
        await setPlayerActive(playerId, !isActive);
        toast.success(isActive ? "Jugador desactivado." : "Jugador reactivado.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "Guardando..." : isActive ? "Desactivar" : "Reactivar"}
    </Button>
  );
}
