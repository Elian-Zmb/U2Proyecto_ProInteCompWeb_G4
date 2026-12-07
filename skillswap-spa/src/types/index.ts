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

export type Category = (typeof CATEGORIES)[number]
export type Level = (typeof LEVELS)[number]
export type SkillType = (typeof SKILL_TYPES)[number]
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number]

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

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: number
  kind: ToastKind
  message: string
}
