"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database, PlayerPosition } from "@/lib/types/database.types";

type Player = Database["public"]["Tables"]["players"]["Row"];

const POSITIONS: { value: PlayerPosition; label: string }[] = [
  { value: "GK", label: "Arquero (GK)" },
  { value: "DEF", label: "Defensa (DEF)" },
  { value: "MID", label: "Mediocampista (MID)" },
  { value: "FWD", label: "Delantero (FWD)" },
];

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
        <Label>Posiciones (puede jugar en más de una)</Label>
        <div className="flex flex-wrap gap-3">
          {POSITIONS.map((pos) => (
            <label key={pos.value} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="positions"
                value={pos.value}
                defaultChecked={player?.positions?.includes(pos.value) ?? false}
                className="h-4 w-4"
              />
              {pos.label}
            </label>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="birth_date">Fecha de nacimiento</Label>
        <Input id="birth_date" name="birth_date" type="date" defaultValue={player?.birth_date ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        {/* un checkbox no marcado no se envía en FormData: este hidden con el mismo name
            asegura que siempre viaje al menos "false". El server action lee con getAll()
            en vez de get() para no depender de qué input aparece primero en el DOM. */}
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
