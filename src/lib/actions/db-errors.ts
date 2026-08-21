// Traduce errores comunes de Postgres/Supabase a mensajes en español entendibles,
// en vez de mostrar el texto crudo del error (ej. "violates foreign key constraint...").
export function dbError(error: { code?: string; message: string }): Error {
  if (error.code === "23503") {
    return new Error(
      "No se puede completar la acción: hay datos relacionados que dependen de este registro (partidos, plantillas o eventos ya cargados)."
    );
  }
  if (error.code === "23505") {
    return new Error("Ya existe un registro con ese mismo nombre o slug. Probá con otro.");
  }
  if (error.code === "42501") {
    return new Error("No tenés permisos de administrador para hacer esto.");
  }
  return new Error(error.message);
}
