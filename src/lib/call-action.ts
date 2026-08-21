// Bug de Next.js/React: cuando se invoca una Server Action directamente como función
// (ej. `await action(formData)` desde un cliente, en vez de un submit nativo de <form
// action={fn}>), la PRIMERA entrada del FormData se pierde en la serialización. Se
// reprodujo con Playwright: el primer campo del formulario (season_id en jornadas/partidos)
// siempre llegaba undefined al servidor, sin importar cuál fuera.
// Arreglo: anteponer una entrada descartable para que nunca se pierda un campo real.
export function callAction<T>(
  action: (formData: FormData) => Promise<T>,
  formData: FormData
): Promise<T> {
  const padded = new FormData();
  padded.append("__pad", "1");
  for (const [key, value] of formData.entries()) {
    padded.append(key, value);
  }
  return action(padded);
}
