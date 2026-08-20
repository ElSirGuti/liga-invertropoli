"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { linkPlayerToUser } from "@/lib/actions/players";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function LinkPlayerUserForm({ playerId }: { playerId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(formData: FormData) {
    const userId = String(formData.get("user_id") ?? "");
    startTransition(async () => {
      try {
        await linkPlayerToUser(playerId, userId);
        toast.success("Usuario vinculado al jugador.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Primero creá/invitá el usuario desde el dashboard de Supabase (Authentication → Users) y
        pegá acá su UUID para vincularlo con este jugador.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="user_id">UUID del usuario</Label>
        <Input id="user_id" name="user_id" required placeholder="00000000-0000-0000-0000-000000000000" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Vinculando..." : "Vincular"}
      </Button>
    </form>
  );
}
