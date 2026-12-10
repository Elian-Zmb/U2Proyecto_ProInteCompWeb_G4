import type { RegisterDraft, Student } from '../types'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'
import * as studentsService from './studentsService'

/** Devuelve el ID del estudiante con sesión activa, o null si no existe. */
export async function getSessionStudentId(): Promise<string | null> {
  return getItem<string | null>(STORAGE_KEYS.session, null)
}

/** Valida credenciales por correo y contraseña y persiste la sesión. */
export async function login(email: string, password: string): Promise<Student> {
  const student = await studentsService.getByEmail(email)
  if (!student || student.password !== password) {
    throw new Error('Correo o contraseña incorrectos.')
  }
  if (student.status === 'suspended') {
    throw new Error(
      'Tu cuenta está suspendida. Contacta al administrador de SkillSwap.',
    )
  }

  setItem(STORAGE_KEYS.session, student.id)
  return student
}

/** Inicia sesión directamente con el ID de un estudiante (acceso rápido demo). */
export async function loginAsStudent(studentId: string): Promise<Student> {
  const student = await studentsService.getById(studentId)
  if (!student) {
    throw new Error('La cuenta de estudiante seleccionada no existe.')
  }
  if (student.status === 'suspended') {
    throw new Error(
      'Tu cuenta está suspendida. Contacta al administrador de SkillSwap.',
    )
  }

  setItem(STORAGE_KEYS.session, student.id)
  return student
}

/** Crea una cuenta nueva e inicia sesión automáticamente (RF01). */
export async function register(draft: RegisterDraft): Promise<Student> {
  const student = await studentsService.register(draft)
  setItem(STORAGE_KEYS.session, student.id)
  return student
}

/** Cierra la sesión actual limpiando la clave de sesión en localStorage. */
export async function logout(): Promise<void> {
  removeItem(STORAGE_KEYS.session)
}
