"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteMatch } from "@/lib/actions/matches";
import { Button } from "@/components/ui/button";

export function DeleteMatchButton({ matchId }: { matchId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    if (!confirm("¿Seguro que querés eliminar este partido? Se borran también sus eventos y alineación.")) {
      return;
    }
    startTransition(async () => {
      try {
        await deleteMatch(matchId);
        toast.success("Partido eliminado.");
        router.push("/admin/partidos");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <Button variant="destructive" size="sm" onClick={handleClick} disabled={pending}>
      {pending ? "Eliminando..." : "Eliminar partido"}
    </Button>
  );
}
