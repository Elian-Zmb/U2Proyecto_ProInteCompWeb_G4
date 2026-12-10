import { initialStudents } from '../data/seed'
import type {
  AccountStatus,
  ProfileDraft,
  RegisterDraft,
  Student,
} from '../types'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

const AVATAR_COLORS = [
  '#4f46e5',
  '#0ea5e9',
  '#ec4899',
  '#f59e0b',
  '#8b5cf6',
  '#14b8a6',
]

function clone<T>(value: T): T {
  return structuredClone(value)
}

function makeStudentId(): string {
  return `est-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/**
 * Completa campos agregados después del seed para no romper datos previos
 * guardados en `skillswap:students:v1` (por ejemplo, estudiantes sin WhatsApp,
 * sin rol o sin estado de cuenta).
 */
function withSafeDefaults(student: Student): Student {
  const seedMatch = initialStudents.find((item) => item.id === student.id)

  return {
    ...student,
    whatsapp: student.whatsapp?.trim()
      ? student.whatsapp
      : (seedMatch?.whatsapp ?? ''),
    role: student.role ?? seedMatch?.role ?? 'student',
    status: student.status ?? seedMatch?.status ?? 'active',
  }
}

/**
 * Garantiza que la cuenta administrativa de la demo exista incluso cuando
 * `skillswap:students:v1` fue persistido antes de RF12.
 */
function withSeedAdmin(students: Student[]): Student[] {
  const admin = initialStudents.find((item) => item.role === 'admin')
  if (!admin || students.some((item) => item.id === admin.id)) return students
  return [...students, withSafeDefaults(admin)]
}

/** Devuelve todos los estudiantes persistidos; si no hay datos, usa el seed. */
export async function getAll(): Promise<Student[]> {
  const stored = getItem<Student[]>(
    STORAGE_KEYS.students,
    clone(initialStudents),
  )
  return withSeedAdmin(stored.map(withSafeDefaults))
}

/** Busca un estudiante por su identificador. */
export async function getById(id: string): Promise<Student | undefined> {
  const students = await getAll()
  return students.find((student) => student.id === id)
}

/** Busca un estudiante por su correo electrónico (insensible a mayúsculas). */
export async function getByEmail(email: string): Promise<Student | undefined> {
  const normalized = normalizeEmail(email)
  const students = await getAll()
  return students.find(
    (student) => normalizeEmail(student.email) === normalized,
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

  const email = normalizeEmail(draft.email)
  const duplicate = students.some(
    (student) => student.id !== id && normalizeEmail(student.email) === email,
  )
  if (duplicate) {
    throw new Error(
      'Ese correo ya está registrado por otro estudiante. Usa uno diferente.',
    )
  }

  const updated: Student = {
    ...existing,
    ...draft,
    email,
    whatsapp: draft.whatsapp.trim(),
  }
  setItem(
    STORAGE_KEYS.students,
    students.map((student) => (student.id === id ? updated : student)),
  )
  return updated
}

/** Crea una cuenta nueva y la persiste (RF01). */
export async function register(draft: RegisterDraft): Promise<Student> {
  const students = await getAll()
  const email = normalizeEmail(draft.email)
  const duplicate = students.some(
    (student) => normalizeEmail(student.email) === email,
  )
  if (duplicate) {
    throw new Error(
      'Ese correo ya está registrado. Inicia sesión o utiliza otro correo.',
    )
  }

  const id = makeStudentId()
  const student: Student = {
    id,
    name: draft.name.trim(),
    email,
    password: draft.password,
    career: draft.career.trim(),
    interests: [],
    description: `Estudiante de ${draft.career.trim()}. Me interesa intercambiar conocimientos en SkillSwap.`,
    avatarColor: AVATAR_COLORS[students.length % AVATAR_COLORS.length],
    whatsapp: draft.whatsapp.trim(),
    role: 'student',
    status: 'active',
  }

  setItem(STORAGE_KEYS.students, [...students, student])
  return student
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

/**
 * Suspende o reactiva una cuenta (RF12). Solo un administrador puede hacerlo y
 * no puede suspender su propia cuenta.
 */
export async function setAccountStatus(
  targetStudentId: string,
  status: AccountStatus,
  currentUserId: string,
): Promise<Student | null> {
  const students = await getAll()
  const actor = students.find((student) => student.id === currentUserId)
  if (!actor || actor.role !== 'admin') {
    throw new Error('Solo un administrador puede cambiar el estado de las cuentas.')
  }
  if (targetStudentId === currentUserId && status === 'suspended') {
    throw new Error('No puedes suspender tu propia cuenta de administrador.')
  }

  const existing = students.find((student) => student.id === targetStudentId)
  if (!existing) return null

  const updated: Student = { ...existing, status }
  setItem(
    STORAGE_KEYS.students,
    students.map((student) =>
      student.id === targetStudentId ? updated : student,
    ),
  )
  return updated
}

/** Restablece la lista inicial de estudiantes y la devuelve. */
export async function reset(): Promise<Student[]> {
  removeItem(STORAGE_KEYS.students)
  return getAll()
}
