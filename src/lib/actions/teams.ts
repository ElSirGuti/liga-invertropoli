"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { dbError } from "@/lib/actions/db-errors";
import { parseOrThrow } from "@/lib/actions/form-utils";

const teamSchema = z.object({
  name: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Solo minúsculas, números y guiones."),
  short_name: z.string().optional().nullable(),
  logo_url: z.string().url().optional().nullable().or(z.literal("")),
  primary_color: z.string().optional().nullable(),
});

function normalizeSlug(raw: Record<string, FormDataEntryValue>) {
  if (typeof raw.slug === "string" && raw.slug) raw.slug = slugify(raw.slug);
  return raw;
}

export async function createTeam(formData: FormData) {
  const parsed = parseOrThrow(teamSchema, normalizeSlug(Object.fromEntries(formData)));
  const supabase = await createClient();

  const { error } = await supabase.from("teams").insert(parsed);
  if (error) throw dbError(error);

  revalidatePath("/admin/equipos");
  revalidatePath("/equipos");
}

export async function updateTeam(teamId: string, formData: FormData) {
  const parsed = parseOrThrow(teamSchema.partial(), normalizeSlug(Object.fromEntries(formData)));
  const supabase = await createClient();

  const { error } = await supabase.from("teams").update(parsed).eq("id", teamId);
  if (error) throw dbError(error);

  revalidatePath("/admin/equipos");
  revalidatePath(`/admin/equipos/${teamId}`);
  revalidatePath("/equipos");
}

export async function deleteTeam(teamId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("teams").delete().eq("id", teamId);
  if (error) throw dbError(error);

  revalidatePath("/admin/equipos");
  revalidatePath("/equipos");
}
