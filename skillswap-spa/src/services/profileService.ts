import type { ProfileDraft, Student } from '../types'
import { removeItem, STORAGE_KEYS } from './storageService'
import * as studentsService from './studentsService'

/** Devuelve el perfil del estudiante activo según su ID. */
export async function getProfile(studentId: string): Promise<Student | null> {
  const student = await studentsService.getById(studentId)
  return student ?? null
}

/** Actualiza y persiste los datos editables del perfil del estudiante activo. */
export async function updateProfile(
  studentId: string,
  draft: ProfileDraft,
): Promise<Student | null> {
  return studentsService.updateProfile(studentId, draft)
}

/** Restablece los perfiles de estudiantes iniciales. */
export async function reset(): Promise<Student[]> {
  removeItem(STORAGE_KEYS.profile)
  return studentsService.reset()
}
