import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// "Juan Pérez" + "El Tanque" -> Juan Pérez "El Tanque"
export function formatPlayerName(fullName: string, nickname?: string | null) {
  return nickname ? `${fullName} "${nickname}"` : fullName
}

// Normaliza cualquier texto a un slug valido (minusculas, sin acentos, solo [a-z0-9-]),
// colapsando guiones repetidos y recortando los de las puntas. Usar para el valor final
// (ej. al derivar el slug automáticamente desde el nombre, o al normalizar en el servidor).
export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // saca acentos/tildes (marcas de combinación tras NFD)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

// Versión "suave" para usar en el onChange del campo de slug: solo saca caracteres
// inválidos y espacios, pero NO colapsa ni recorta guiones — si lo hiciera, un guión al
// final del texto se borraría solo apenas se tipea (el usuario no podría escribirlo).
// El recorte final (colapsar/quitar guiones de punta) lo hace `slugify` en el servidor.
export function sanitizeSlugInput(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
}
