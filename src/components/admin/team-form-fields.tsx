"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify, sanitizeSlugInput } from "@/lib/utils";
import type { Database } from "@/lib/types/database.types";

type Team = Database["public"]["Tables"]["teams"]["Row"];

export function TeamFormFields({ team }: { team?: Team | null }) {
  const [slug, setSlug] = useState(team?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(team?.slug));

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={team?.name}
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
          placeholder="los-tigres"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(sanitizeSlugInput(e.target.value));
          }}
          onBlur={(e) => setSlug(slugify(e.target.value))}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="short_name">Nombre corto</Label>
        <Input id="short_name" name="short_name" defaultValue={team?.short_name ?? ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="logo_url">URL del logo</Label>
        <Input id="logo_url" name="logo_url" type="url" defaultValue={team?.logo_url ?? ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="primary_color">Color principal</Label>
        <Input id="primary_color" name="primary_color" type="color" defaultValue={team?.primary_color ?? "#16a34a"} />
      </div>
    </div>
  );
}
