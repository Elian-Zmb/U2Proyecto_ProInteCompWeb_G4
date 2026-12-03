import { initialProfile } from '../data/seed'
import type { ProfileDraft, Student } from '../types'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

function clone<T>(value: T): T {
  return structuredClone(value)
}

/** Devuelve el perfil del estudiante actual. */
export async function getProfile(): Promise<Student> {
  return getItem<Student>(STORAGE_KEYS.profile, clone(initialProfile))
}

/** Actualiza y persiste los datos editables del perfil. */
export async function updateProfile(draft: ProfileDraft): Promise<Student> {
  const profile = await getProfile()
  const updated: Student = { ...profile, ...draft }

  setItem(STORAGE_KEYS.profile, updated)
  return updated
}

/** Restablece el perfil inicial y lo devuelve. */
export async function reset(): Promise<Student> {
  removeItem(STORAGE_KEYS.profile)
  return getProfile()
}
