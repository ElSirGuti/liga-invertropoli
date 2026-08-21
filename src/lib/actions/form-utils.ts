// Los inputs de fecha/hora vacíos mandan un string vacío ("") en el FormData, no ausencia
// del campo. Postgres rechaza "" para columnas tipadas date/time ("invalid input syntax"),
// así que hay que convertirlo a null antes de insertar/actualizar.
export function emptyToNull(raw: Record<string, FormDataEntryValue>, keys: string[]) {
  for (const key of keys) {
    if (raw[key] === "") raw[key] = null as unknown as FormDataEntryValue;
  }
  return raw;
}
