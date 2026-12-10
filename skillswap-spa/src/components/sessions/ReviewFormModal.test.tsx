import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { LearningSession } from '../../types'
import { ReviewFormModal } from './ReviewFormModal'

const completedSession: LearningSession = {
  id: 'ses-2',
  proposalId: 'pr-6',
  date: '2026-11-28',
  time: '16:00',
  durationMinutes: 90,
  modality: 'Presencial',
  locationOrLink: 'Biblioteca ESPE, sala 3',
  status: 'Completada',
  createdBy: 'est-maria',
  updatedAt: '2026-11-29T09:00:00',
}

describe('ReviewFormModal', () => {
  it('muestra el error de calificación y no guarda sin estrellas', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    render(
      <ReviewFormModal
        isOpen
        session={completedSession}
        counterpartName="María Fernanda Rojas"
        onClose={vi.fn()}
        onSave={onSave}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /Enviar evaluación/i }),
    )

    expect(
      screen.getByText('Selecciona una calificación de 1 a 5 estrellas.'),
    ).toBeVisible()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('selecciona estrellas y envía la evaluación con comentario', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(true)

    render(
      <ReviewFormModal
        isOpen
        session={completedSession}
        counterpartName="María Fernanda Rojas"
        onClose={vi.fn()}
        onSave={onSave}
      />,
    )

    const fiveStars = screen.getByRole('button', {
      name: '5 de 5 estrellas',
    })
    await user.click(fiveStars)
    expect(fiveStars).toHaveAttribute('aria-pressed', 'true')

    await user.type(
      screen.getByLabelText(/Comentario/i),
      'Explicó todo con mucha claridad.',
    )
    await user.click(
      screen.getByRole('button', { name: /Enviar evaluación/i }),
    )

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        sessionId: 'ses-2',
        rating: 5,
        comment: 'Explicó todo con mucha claridad.',
      })
    })
  })
})
