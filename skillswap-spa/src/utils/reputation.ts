import type { SessionReview } from '../types'

export interface RatingSummary {
  /** Promedio de 1 a 5 con los decimales disponibles. */
  average: number
  count: number
}

/**
 * Calcula la reputación de un estudiante a partir de las evaluaciones que
 * recibió. Devuelve `null` cuando todavía no tiene evaluaciones (RF11).
 */
export function getStudentRating(
  reviews: SessionReview[],
  studentId: string,
): RatingSummary | null {
  const received = reviews.filter(
    (review) => review.reviewedStudentId === studentId,
  )
  if (received.length === 0) return null

  const total = received.reduce((sum, review) => sum + review.rating, 0)
  return {
    average: total / received.length,
    count: received.length,
  }
}
