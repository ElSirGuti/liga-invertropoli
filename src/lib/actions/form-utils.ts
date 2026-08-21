import { z, ZodError } from "zod";
import type { ZodType } from "zod";

// zod's z.string().uuid() valida el formato RFC4122 estricto (nibble de versión 1-5),
// que rechaza UUIDs perfectamente válidos para Postgres pero "no estándar" (ej. los ids
// de prueba tipo 00000000-0000-0000-0000-000000000001 de un seed). A la app le alcanza con
// que tenga forma de UUID — Postgres es el que manda sobre si es un uuid válido o no.
export const uuidLike = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, {
  message: "ID inválido.",
});

// Los inputs de fecha/hora vacíos mandan un string vacío ("") en el FormData, no ausencia
// del campo. Postgres rechaza "" para columnas tipadas date/time ("invalid input syntax"),
// así que hay que convertirlo a null antes de insertar/actualizar.
export function emptyToNull(raw: Record<string, FormDataEntryValue>, keys: string[]) {
  for (const key of keys) {
    if (raw[key] === "") raw[key] = null as unknown as FormDataEntryValue;
  }
  return raw;
}

const FIELD_LABELS: Record<string, string> = {
  season_id: "Temporada",
  team_id: "Equipo",
  home_team_id: "Equipo local",
  away_team_id: "Equipo visitante",
  player_id: "Jugador",
  player_out_id: "Jugador que sale",
  player_in_id: "Jugador que entra",
  goalkeeper_id: "Arquero",
  match_id: "Partido",
  match_date: "Fecha y hora",
  date: "Fecha",
  full_name: "Nombre completo",
  name: "Nombre",
  slug: "Slug",
  type: "Tipo de evento",
  minute: "Minuto",
};

// zodSchema.parse() tira un ZodError cuyo .message es un JSON crudo con los detalles de
// validación — nada entendible para mostrar en un toast. Esto lo traduce a "Completá: X"
// (típicamente porque un select obligatorio quedó sin elegir y llegó vacío).
export function parseOrThrow<T>(schema: ZodType<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (err) {
    if (err instanceof ZodError) {
      const first = err.issues[0];
      const field = String(first?.path[0] ?? "");
      const label = FIELD_LABELS[field] ?? (field || "un campo obligatorio");
      throw new Error(`Completá el campo: ${label}.`);
    }
    throw err;
  }
}
