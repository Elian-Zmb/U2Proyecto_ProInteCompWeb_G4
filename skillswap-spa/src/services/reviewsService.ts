import { initialReviews } from '../data/seed'
import type { ReviewDraft, SessionReview } from '../types'
import * as proposalsService from './proposalsService'
import * as sessionsService from './sessionsService'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function makeReviewId(): string {
  return `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

/** Devuelve todas las evaluaciones persistidas; si no hay datos, usa el seed. */
export async function getAll(): Promise<SessionReview[]> {
  return getItem<SessionReview[]>(STORAGE_KEYS.reviews, clone(initialReviews))
}

/**
 * Registra la evaluación de una contraparte en una sesión completada.
 *
 * Reglas (RF11): rating entero entre 1 y 5, solo participantes de la sesión,
 * sesión completada y una única evaluación por revisor y sesión.
 */
export async function create(
  draft: ReviewDraft,
  currentUserId: string,
): Promise<SessionReview> {
  if (
    !Number.isInteger(draft.rating) ||
    draft.rating < 1 ||
    draft.rating > 5
  ) {
    throw new Error('La calificación debe ser un entero entre 1 y 5 estrellas.')
  }

  const comment = draft.comment?.trim() || undefined
  if (comment && comment.length > 300) {
    throw new Error('El comentario no puede superar los 300 caracteres.')
  }

  const sessions = await sessionsService.getAll()
  const session = sessions.find((item) => item.id === draft.sessionId)
  if (!session) {
    throw new Error('La sesión que intentas evaluar ya no existe.')
  }
  if (session.status !== 'Completada') {
    throw new Error('Solo puedes evaluar sesiones completadas.')
  }

  const proposals = await proposalsService.getAll()
  const proposal = proposals.find((item) => item.id === session.proposalId)
  if (!proposal) {
    throw new Error('La propuesta asociada a la sesión ya no existe.')
  }
  if (proposal.status !== 'Aceptada') {
    throw new Error('Solo puedes evaluar sesiones de propuestas aceptadas.')
  }

  const receiverId = await proposalsService.getReceiverId(proposal)
  if (proposal.senderId !== currentUserId && receiverId !== currentUserId) {
    throw new Error(
      'Solo los participantes de la sesión pueden evaluar a la contraparte.',
    )
  }

  const reviewedStudentId =
    currentUserId === proposal.senderId ? receiverId : proposal.senderId
  if (!reviewedStudentId || reviewedStudentId === currentUserId) {
    throw new Error('No se encontró a la contraparte de la sesión.')
  }

  const reviews = await getAll()
  const alreadyReviewed = reviews.some(
    (review) =>
      review.sessionId === session.id && review.reviewerId === currentUserId,
  )
  if (alreadyReviewed) {
    throw new Error('Ya evaluaste a tu contraparte en esta sesión.')
  }

  const review: SessionReview = {
    id: makeReviewId(),
    sessionId: session.id,
    proposalId: session.proposalId,
    reviewerId: currentUserId,
    reviewedStudentId,
    rating: draft.rating,
    comment,
    createdAt: new Date().toISOString(),
  }

  setItem(STORAGE_KEYS.reviews, [review, ...reviews])
  return review
}

/** Restablece las evaluaciones iniciales y las devuelve. */
export async function reset(): Promise<SessionReview[]> {
  removeItem(STORAGE_KEYS.reviews)
  return getAll()
}
