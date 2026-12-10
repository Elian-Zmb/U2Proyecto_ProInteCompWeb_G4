export const CATEGORIES = [
  'Programación',
  'Diseño Gráfico',
  'Idiomas',
  'Edición de Video',
  'Bases de Datos',
  'Electrónica',
] as const

export const LEVELS = ['Básico', 'Intermedio', 'Avanzado'] as const

export const SKILL_TYPES = ['Ofrecida', 'Solicitada'] as const

export const PROPOSAL_STATUSES = ['Pendiente', 'Aceptada', 'Rechazada'] as const

export const SESSION_MODALITIES = ['Virtual', 'Presencial'] as const

export const SESSION_STATUSES = [
  'Programada',
  'Completada',
  'Cancelada',
] as const

export const USER_ROLES = ['student', 'admin'] as const

export const ACCOUNT_STATUSES = ['active', 'suspended'] as const

export type Category = (typeof CATEGORIES)[number]
export type Level = (typeof LEVELS)[number]
export type SkillType = (typeof SKILL_TYPES)[number]
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number]
export type SessionModality = (typeof SESSION_MODALITIES)[number]
export type SessionStatus = (typeof SESSION_STATUSES)[number]
export type UserRole = (typeof USER_ROLES)[number]
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number]

export interface Student {
  id: string
  name: string
  email: string
  password: string
  career: string
  interests: string[]
  description: string
  avatarColor: string
  /** Número de WhatsApp normalizado (por ejemplo, 593991234567). */
  whatsapp: string
  /** Rol de la cuenta (RF12). Los datos antiguos se normalizan a `student`. */
  role?: UserRole
  /** Estado de la cuenta (RF12). Los datos antiguos se normalizan a `active`. */
  status?: AccountStatus
}

export interface Skill {
  id: string
  ownerId: string
  name: string
  category: Category
  level: Level
  type: SkillType
  description: string
  createdAt: string
  /** Nota interna cuando la publicación fue retirada por moderación (RF12). */
  moderationNote?: string
}

export interface Proposal {
  id: string
  senderId: string
  offeredSkillId: string
  requestedSkillId: string
  /** Nombre del tema que ofrece el remitente, guardado al crear la propuesta. */
  offeredSkillName?: string
  /** Nombre del tema que solicita el remitente, guardado al crear la propuesta. */
  requestedSkillName?: string
  /** Estudiante con quien se realiza el intercambio (independiente del dueño del registro). */
  counterpartId?: string
  message: string
  status: ProposalStatus
  createdAt: string
}

export type ProposalDirection = 'Enviadas' | 'Recibidas'

/** Modelo de vista que usan las tarjetas y filas de propuestas. */
export interface ProposalView {
  proposal: Proposal
  offered: Skill | undefined
  requested: Skill | undefined
  counterpart: Student | undefined
}

export interface AppState {
  student: Student
  skills: Skill[]
  proposals: Proposal[]
}

export type SkillDraft = Pick<
  Skill,
  'name' | 'category' | 'level' | 'type' | 'description'
>

export interface ProposalDraft {
  offeredSkillId: string
  requestedSkillId: string
  offeredSkillName: string
  requestedSkillName: string
  counterpartId: string
  message: string
}

export type ProfileDraft = Pick<
  Student,
  'name' | 'email' | 'career' | 'interests' | 'description' | 'whatsapp'
>

/** Datos mínimos para crear una cuenta nueva (RF01). */
export interface RegisterDraft {
  name: string
  career: string
  email: string
  whatsapp: string
  password: string
}

/** Sesión de intercambio acordada a partir de una propuesta aceptada (RF10). */
export interface LearningSession {
  id: string
  proposalId: string
  /** Fecha en formato YYYY-MM-DD. */
  date: string
  /** Hora en formato HH:mm. */
  time: string
  durationMinutes: number
  modality: SessionModality
  locationOrLink?: string
  status: SessionStatus
  createdBy: string
  updatedAt: string
}

export type SessionDraft = Pick<
  LearningSession,
  'proposalId' | 'date' | 'time' | 'durationMinutes' | 'modality'
> & {
  locationOrLink?: string
}

/** Evaluación de 1 a 5 estrellas entre participantes de una sesión (RF11). */
export interface SessionReview {
  id: string
  sessionId: string
  proposalId: string
  reviewerId: string
  reviewedStudentId: string
  /** Entero entre 1 y 5. */
  rating: number
  comment?: string
  createdAt: string
}

export interface ReviewDraft {
  sessionId: string
  rating: number
  comment?: string
}

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: number
  kind: ToastKind
  message: string
}
