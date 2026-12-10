import { describe, expect, it } from 'vitest'
import { validateReviewForm, validateSessionForm } from './validation'

const validSession = {
  proposalId: 'pr-2',
  date: '2026-12-20',
  time: '18:30',
  durationMinutes: '60',
  modality: 'Virtual' as const,
  locationOrLink: '',
}

describe('validateSessionForm', () => {
  it('reporta los campos obligatorios vacíos', () => {
    const errors = validateSessionForm({
      proposalId: '',
      date: '',
      time: '',
      durationMinutes: '',
      modality: '',
      locationOrLink: '',
    })

    expect(errors.proposalId).toBe(
      'Selecciona una propuesta aceptada para la sesión.',
    )
    expect(errors.date).toBe('La fecha de la sesión es obligatoria.')
    expect(errors.time).toBe('La hora de la sesión es obligatoria.')
    expect(errors.durationMinutes).toBe(
      'La duración de la sesión es obligatoria.',
    )
    expect(errors.modality).toBe('Selecciona la modalidad de la sesión.')
  })

  it('rechaza una duración menor a 1 minuto', () => {
    const errors = validateSessionForm({
      ...validSession,
      durationMinutes: 0,
    })

    expect(errors.durationMinutes).toBe(
      'La duración debe estar entre 1 y 480 minutos (RNF04).',
    )
  })

  it('rechaza una duración mayor a 480 minutos', () => {
    const errors = validateSessionForm({
      ...validSession,
      durationMinutes: '481',
    })

    expect(errors.durationMinutes).toBe(
      'La duración debe estar entre 1 y 480 minutos (RNF04).',
    )
  })

  it('rechaza fecha, hora y duración con formatos inválidos', () => {
    const errors = validateSessionForm({
      ...validSession,
      date: '20/12/2026',
      time: '25:99',
      durationMinutes: 'doce',
    })

    expect(errors.date).toBe('Ingresa una fecha válida en formato AAAA-MM-DD.')
    expect(errors.time).toBe('Ingresa una hora válida en formato HH:mm.')
    expect(errors.durationMinutes).toBe(
      'Ingresa una duración válida en minutos.',
    )
  })

  it('acepta una sesión válida', () => {
    const errors = validateSessionForm(validSession)

    expect(errors).toEqual({})
  })
})

describe('validateReviewForm', () => {
  it('rechaza una calificación menor a 1', () => {
    const errors = validateReviewForm({ rating: 0, comment: '' })

    expect(errors.rating).toBe(
      'La calificación debe ser un entero entre 1 y 5 estrellas (RNF04).',
    )
  })

  it('rechaza una calificación mayor a 5', () => {
    const errors = validateReviewForm({ rating: '6', comment: '' })

    expect(errors.rating).toBe(
      'La calificación debe ser un entero entre 1 y 5 estrellas (RNF04).',
    )
  })

  it('rechaza una calificación decimal o vacía', () => {
    expect(validateReviewForm({ rating: 4.5, comment: '' }).rating).toBe(
      'La calificación debe ser un entero entre 1 y 5 estrellas (RNF04).',
    )
    expect(validateReviewForm({ rating: '', comment: '' }).rating).toBe(
      'Selecciona una calificación de 1 a 5 estrellas.',
    )
  })

  it('rechaza un comentario de más de 300 caracteres', () => {
    const errors = validateReviewForm({
      rating: 5,
      comment: 'a'.repeat(301),
    })

    expect(errors.comment).toBe(
      'El comentario no puede superar los 300 caracteres.',
    )
  })

  it('acepta una evaluación válida con comentario opcional', () => {
    expect(validateReviewForm({ rating: 5, comment: '' })).toEqual({})
    expect(
      validateReviewForm({ rating: 3, comment: 'Una sesión provechosa.' }),
    ).toEqual({})
  })
})
