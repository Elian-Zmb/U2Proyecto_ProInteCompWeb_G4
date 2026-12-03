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
  career: string
  interests: string[]
  description: string
  avatarColor: string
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
  message: string
}

export type ProfileDraft = Pick<
  Student,
  'name' | 'email' | 'career' | 'interests' | 'description'
>

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: number
  kind: ToastKind
  message: string
}
