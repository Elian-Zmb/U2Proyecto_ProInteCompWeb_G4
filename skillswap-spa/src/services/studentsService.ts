import { initialStudents } from '../data/seed'
import type { ProfileDraft, Student } from '../types'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

function clone<T>(value: T): T {
  return structuredClone(value)
}

/** Devuelve todos los estudiantes persistidos; si no hay datos, usa el seed. */
export async function getAll(): Promise<Student[]> {
  return getItem<Student[]>(STORAGE_KEYS.students, clone(initialStudents))
}

/** Busca un estudiante por su identificador. */
export async function getById(id: string): Promise<Student | undefined> {
  const students = await getAll()
  return students.find((student) => student.id === id)
}

/** Busca un estudiante por su correo electrónico (insensible a mayúsculas). */
export async function getByEmail(email: string): Promise<Student | undefined> {
  const normalized = email.trim().toLowerCase()
  const students = await getAll()
  return students.find(
    (student) => student.email.trim().toLowerCase() === normalized,
  )
}

/** Actualiza y persiste los datos editables del perfil de un estudiante. */
export async function updateProfile(
  id: string,
  draft: ProfileDraft,
): Promise<Student | null> {
  const students = await getAll()
  const existing = students.find((student) => student.id === id)
  if (!existing) return null

  const updated: Student = { ...existing, ...draft }
  setItem(
    STORAGE_KEYS.students,
    students.map((student) => (student.id === id ? updated : student)),
  )
  return updated
}

/** Valida la contraseña actual y actualiza la contraseña del estudiante. */
export async function updatePassword(
  id: string,
  currentPassword: string,
  newPassword: string,
): Promise<boolean> {
  const students = await getAll()
  const existing = students.find((student) => student.id === id)
  if (!existing || existing.password !== currentPassword) return false

  const updated: Student = { ...existing, password: newPassword }
  setItem(
    STORAGE_KEYS.students,
    students.map((student) => (student.id === id ? updated : student)),
  )
  return true
}

/** Restablece la lista inicial de estudiantes y la devuelve. */
export async function reset(): Promise<Student[]> {
  removeItem(STORAGE_KEYS.students)
  return getAll()
}
