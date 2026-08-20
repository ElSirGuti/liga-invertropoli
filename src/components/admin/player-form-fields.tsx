"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Database } from "@/lib/types/database.types";

type Player = Database["public"]["Tables"]["players"]["Row"];

export function PlayerFormFields({ player }: { player?: Player | null }) {
  const [preview, setPreview] = useState<string | null>(player?.photo_url ?? null);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input id="full_name" name="full_name" required defaultValue={player?.full_name} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="nickname">Apodo</Label>
        <Input id="nickname" name="nickname" defaultValue={player?.nickname ?? ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="photo">Foto</Label>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Vista previa" className="h-20 w-20 rounded-full object-cover" />
        )}
        <Input
          id="photo"
          name="photo"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPreview(URL.createObjectURL(file));
          }}
        />
        <input type="hidden" name="existing_photo_url" value={player?.photo_url ?? ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="position">Posición</Label>
        <Select name="position" defaultValue={player?.position ?? undefined}>
          <SelectTrigger id="position">
            <SelectValue placeholder="Seleccionar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="GK">Arquero (GK)</SelectItem>
            <SelectItem value="DEF">Defensa (DEF)</SelectItem>
            <SelectItem value="MID">Mediocampista (MID)</SelectItem>
            <SelectItem value="FWD">Delantero (FWD)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="birth_date">Fecha de nacimiento</Label>
        <Input id="birth_date" name="birth_date" type="date" defaultValue={player?.birth_date ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        {/* un checkbox no marcado no se envía en FormData: este hidden con el mismo name
            asegura que siempre viaje "false" salvo que el checkbox (que va después en el DOM
            y por eso pisa el valor) esté tildado */}
        <input type="hidden" name="is_external" value="false" />
        <input
          type="checkbox"
          name="is_external"
          value="true"
          defaultChecked={player?.is_external ?? false}
          className="h-4 w-4"
        />
        Jugador externo (invitado, no es empleado)
      </label>
    </div>
  );
}
