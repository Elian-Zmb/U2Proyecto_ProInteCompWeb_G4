import { initialSessions } from '../data/seed'
import type {
  LearningSession,
  Proposal,
  SessionDraft,
  SessionStatus,
} from '../types'
import * as proposalsService from './proposalsService'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function makeSessionId(): string {
  return `ses-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function nowIso(): string {
  return new Date().toISOString()
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  )
}

function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function assertValidDraft(draft: SessionDraft): void {
  if (!isValidDate(draft.date.trim())) {
    throw new Error('La fecha de la sesión no es válida (usa AAAA-MM-DD).')
  }
  if (!isValidTime(draft.time.trim())) {
    throw new Error('La hora de la sesión no es válida (usa HH:mm).')
  }
  if (
    !Number.isFinite(draft.durationMinutes) ||
    !Number.isInteger(draft.durationMinutes) ||
    draft.durationMinutes < 1 ||
    draft.durationMinutes > 480
  ) {
    throw new Error('La duración debe estar entre 1 y 480 minutos.')
  }
  if (draft.modality !== 'Virtual' && draft.modality !== 'Presencial') {
    throw new Error('Selecciona una modalidad válida para la sesión.')
  }
}

/**
 * Comprueba que la propuesta exista, esté aceptada y que el usuario sea uno
 * de sus dos participantes (remitente o receptor).
 */
async function getAuthorizedProposal(
  proposalId: string,
  currentUserId: string,
): Promise<Proposal> {
  const proposals = await proposalsService.getAll()
  const proposal = proposals.find((item) => item.id === proposalId)
  if (!proposal) {
    throw new Error('La propuesta asociada ya no existe.')
  }
  if (proposal.status !== 'Aceptada') {
    throw new Error('Solo puedes programar sesiones de propuestas aceptadas.')
  }

  const receiverId = await proposalsService.getReceiverId(proposal)
  if (proposal.senderId !== currentUserId && receiverId !== currentUserId) {
    throw new Error(
      'Solo los participantes de la propuesta pueden gestionar esta sesión.',
    )
  }

  return proposal
}

/** Devuelve todas las sesiones persistidas; si no hay datos, usa el seed. */
export async function getAll(): Promise<LearningSession[]> {
  return getItem<LearningSession[]>(
    STORAGE_KEYS.sessions,
    clone(initialSessions),
  )
}

/** Programa una sesión para una propuesta aceptada del usuario. */
export async function create(
  draft: SessionDraft,
  currentUserId: string,
): Promise<LearningSession> {
  assertValidDraft(draft)
  const proposal = await getAuthorizedProposal(draft.proposalId, currentUserId)

  const sessions = await getAll()
  const activeSession = sessions.find(
    (session) =>
      session.proposalId === proposal.id && session.status !== 'Cancelada',
  )
  if (activeSession) {
    throw new Error('Esta propuesta ya tiene una sesión activa.')
  }

  const session: LearningSession = {
    id: makeSessionId(),
    proposalId: proposal.id,
    date: draft.date.trim(),
    time: draft.time.trim(),
    durationMinutes: draft.durationMinutes,
    modality: draft.modality,
    locationOrLink: draft.locationOrLink?.trim() || undefined,
    status: 'Programada',
    createdBy: currentUserId,
    updatedAt: nowIso(),
  }

  setItem(STORAGE_KEYS.sessions, [session, ...sessions])
  return session
}

/** Actualiza los datos de una sesión programada de la que el usuario participa. */
export async function update(
  id: string,
  draft: SessionDraft,
  currentUserId: string,
): Promise<LearningSession | null> {
  const sessions = await getAll()
  const existing = sessions.find((session) => session.id === id)
  if (!existing) return null

  if (draft.proposalId !== existing.proposalId) {
    throw new Error('No puedes mover una sesión a otra propuesta.')
  }
  await getAuthorizedProposal(existing.proposalId, currentUserId)
  if (existing.status !== 'Programada') {
    throw new Error('Solo puedes editar una sesión programada.')
  }
  assertValidDraft(draft)

  const updated: LearningSession = {
    ...existing,
    date: draft.date.trim(),
    time: draft.time.trim(),
    durationMinutes: draft.durationMinutes,
    modality: draft.modality,
    locationOrLink: draft.locationOrLink?.trim() || undefined,
    updatedAt: nowIso(),
  }

  setItem(
    STORAGE_KEYS.sessions,
    sessions.map((session) => (session.id === id ? updated : session)),
  )
  return updated
}

/** Cambia el estado de una sesión. Solo sus participantes pueden hacerlo. */
export async function updateStatus(
  id: string,
  status: SessionStatus,
  currentUserId: string,
): Promise<LearningSession | null> {
  const sessions = await getAll()
  const existing = sessions.find((session) => session.id === id)
  if (!existing) return null

  await getAuthorizedProposal(existing.proposalId, currentUserId)

  const updated: LearningSession = {
    ...existing,
    status,
    updatedAt: nowIso(),
  }

  setItem(
    STORAGE_KEYS.sessions,
    sessions.map((session) => (session.id === id ? updated : session)),
  )
  return updated
}

/** Restablece las sesiones iniciales y las devuelve. */
export async function reset(): Promise<LearningSession[]> {
  removeItem(STORAGE_KEYS.sessions)
  return getAll()
}
