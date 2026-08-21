"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { callAction } from "@/lib/call-action";

export function EditEntityForm({
  action,
  deleteAction,
  children,
}: {
  action: (formData: FormData) => Promise<void>;
  deleteAction?: () => Promise<void>;
  children: React.ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [deleting, startDeleteTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await callAction(action, formData);
        toast.success("Cambios guardados.");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  function handleDelete() {
    if (!deleteAction) return;
    if (!confirm("¿Seguro que querés eliminarlo? Esta acción no se puede deshacer.")) return;
    startDeleteTransition(async () => {
      try {
        await deleteAction();
        toast.success("Eliminado.");
        router.back();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Ocurrió un error.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {children}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : "Guardar cambios"}
        </Button>
        {deleteAction && (
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Eliminando..." : "Eliminar"}
          </Button>
        )}
      </div>
    </form>
  );
}
