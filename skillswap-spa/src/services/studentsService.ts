import { OTHER_STUDENTS } from '../data/seed'
import type { Student } from '../types'

function clone<T>(value: T): T {
  return structuredClone(value)
}

/**
 * Devuelve los compañeros simulados de solo lectura.
 * El perfil editable se consulta a través de profileService.
 */
export async function getPeers(): Promise<Student[]> {
  return clone(OTHER_STUDENTS)
}
