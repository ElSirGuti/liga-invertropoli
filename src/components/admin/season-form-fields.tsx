"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify, sanitizeSlugInput } from "@/lib/utils";
import type { Database } from "@/lib/types/database.types";

type Season = Database["public"]["Tables"]["seasons"]["Row"];

export function SeasonFormFields({ season }: { season?: Season | null }) {
  const [slug, setSlug] = useState(season?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(season?.slug));

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          required
          placeholder="Apertura 2026"
          defaultValue={season?.name}
          onChange={(e) => {
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="slug">Slug (para la URL)</Label>
        <Input
          id="slug"
          name="slug"
          required
          placeholder="apertura-2026"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(sanitizeSlugInput(e.target.value));
          }}
          onBlur={(e) => setSlug(slugify(e.target.value))}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="start_date">Inicio</Label>
          <Input id="start_date" name="start_date" type="date" defaultValue={season?.start_date ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end_date">Fin</Label>
          <Input id="end_date" name="end_date" type="date" defaultValue={season?.end_date ?? ""} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="points_win">Pts. victoria</Label>
          <Input id="points_win" name="points_win" type="number" defaultValue={season?.points_win ?? 3} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="points_draw">Pts. empate</Label>
          <Input id="points_draw" name="points_draw" type="number" defaultValue={season?.points_draw ?? 1} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="points_loss">Pts. derrota</Label>
          <Input id="points_loss" name="points_loss" type="number" defaultValue={season?.points_loss ?? 0} />
        </div>
      </div>
    </div>
  );
}
