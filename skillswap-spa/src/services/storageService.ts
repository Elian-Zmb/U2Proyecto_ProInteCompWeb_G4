/**
 * Capa de acceso a localStorage.
 *
 * Centraliza las claves, la serialización JSON y el manejo de errores para que
 * el resto de servicios no interactúe directamente con el almacenamiento del
 * navegador. En la Unidad 3 esta implementación podrá sustituirse por fetch
 * sin cambiar el contrato que consumen el contexto y la interfaz.
 */

export const STORAGE_KEYS = {
  profile: 'skillswap:profile:v1',
  students: 'skillswap:students:v1',
  session: 'skillswap:session:v1',
  skills: 'skillswap:skills:v1',
  proposals: 'skillswap:proposals:v1',
  sessions: 'skillswap:sessions:v1',
  reviews: 'skillswap:reviews:v1',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]

export class StorageError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'StorageError'
  }
}

function isStorageAvailable(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage)
  } catch {
    return false
  }
}

/** Lee y deserializa un valor. Si falla, devuelve el valor por defecto. */
export function getItem<T>(key: StorageKey, fallback: T): T {
  if (!isStorageAvailable()) return fallback

  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch (error) {
    console.warn(`[storageService] No se pudo leer la clave "${key}".`, error)
    return fallback
  }
}

/** Serializa y guarda un valor. Lanza StorageError si la escritura falla. */
export function setItem<T>(key: StorageKey, value: T): void {
  if (!isStorageAvailable()) {
    throw new StorageError(
      'El almacenamiento local no está disponible en este navegador.',
    )
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    throw new StorageError(
      `No se pudo guardar la información en la clave "${key}".`,
      { cause: error },
    )
  }
}

/** Elimina una clave concreta. Lanza StorageError si la operación falla. */
export function removeItem(key: StorageKey): void {
  if (!isStorageAvailable()) return

  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    throw new StorageError(
      `No se pudo limpiar la información de la clave "${key}".`,
      { cause: error },
    )
  }
}

/** Limpia todas las claves administradas por SkillSwap. */
export function clearAll(): void {
  Object.values(STORAGE_KEYS).forEach((key) => removeItem(key))
}
