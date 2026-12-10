import { beforeEach, describe, expect, it } from 'vitest'
import type { SessionDraft } from '../types'
import * as proposalsService from './proposalsService'
import * as reviewsService from './reviewsService'
import * as sessionsService from './sessionsService'

function sessionDraft(proposalId: string): SessionDraft {
  return {
    proposalId,
    date: '2026-12-20',
    time: '18:30',
    durationMinutes: 60,
    modality: 'Virtual',
    locationOrLink: '',
  }
}

describe('autorización de sesiones', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('rechaza programar sesiones de propuestas no aceptadas', async () => {
    await expect(
      sessionsService.create(sessionDraft('pr-1'), 'est-ana'),
    ).rejects.toThrow('Solo puedes programar sesiones de propuestas aceptadas.')
  })

  it('rechaza a usuarios que no participan en la propuesta', async () => {
    await expect(
      sessionsService.create(sessionDraft('pr-6'), 'est-luis'),
    ).rejects.toThrow(
      'Solo los participantes de la propuesta pueden gestionar esta sesión.',
    )
  })

  it('rechaza crear una segunda sesión activa para la misma propuesta', async () => {
    await expect(
      sessionsService.create(sessionDraft('pr-2'), 'est-ana'),
    ).rejects.toThrow('Esta propuesta ya tiene una sesión activa.')
  })

  it('rechaza cambiar el estado si el usuario no participa en la sesión', async () => {
    await expect(
      sessionsService.updateStatus('ses-1', 'Completada', 'est-luis'),
    ).rejects.toThrow(
      'Solo los participantes de la propuesta pueden gestionar esta sesión.',
    )
  })

  it('permite al participante crear, editar y completar su sesión', async () => {
    await proposalsService.updateStatus('pr-1', 'Aceptada', 'est-luis')

    const created = await sessionsService.create(
      sessionDraft('pr-1'),
      'est-ana',
    )
    expect(created.status).toBe('Programada')
    expect(created.proposalId).toBe('pr-1')

    const updated = await sessionsService.update(
      created.id,
      { ...sessionDraft('pr-1'), time: '19:00', durationMinutes: 90 },
      'est-luis',
    )
    expect(updated?.time).toBe('19:00')
    expect(updated?.durationMinutes).toBe(90)

    const completed = await sessionsService.updateStatus(
      created.id,
      'Completada',
      'est-ana',
    )
    expect(completed?.status).toBe('Completada')
  })
})

describe('autorización de evaluaciones', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('rechaza evaluar una sesión que no está completada', async () => {
    await expect(
      reviewsService.create({ sessionId: 'ses-1', rating: 5 }, 'est-ana'),
    ).rejects.toThrow('Solo puedes evaluar sesiones completadas.')
  })

  it('rechaza evaluar si el usuario no participa en la sesión', async () => {
    await expect(
      reviewsService.create({ sessionId: 'ses-2', rating: 5 }, 'est-luis'),
    ).rejects.toThrow(
      'Solo los participantes de la sesión pueden evaluar a la contraparte.',
    )
  })

  it('rechaza una segunda evaluación del mismo revisor en la misma sesión', async () => {
    await expect(
      reviewsService.create({ sessionId: 'ses-2', rating: 4 }, 'est-maria'),
    ).rejects.toThrow('Ya evaluaste a tu contraparte en esta sesión.')
  })

  it('rechaza calificaciones fuera del rango de 1 a 5', async () => {
    await expect(
      reviewsService.create({ sessionId: 'ses-2', rating: 6 }, 'est-ana'),
    ).rejects.toThrow(
      'La calificación debe ser un entero entre 1 y 5 estrellas.',
    )
  })

  it('permite evaluar a la contraparte en una sesión completada', async () => {
    const review = await reviewsService.create(
      { sessionId: 'ses-2', rating: 4, comment: 'Muy buena sesión.' },
      'est-ana',
    )

    expect(review.reviewerId).toBe('est-ana')
    expect(review.reviewedStudentId).toBe('est-maria')
    expect(review.rating).toBe(4)
  })
})
