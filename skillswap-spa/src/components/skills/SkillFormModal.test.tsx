import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SkillFormModal } from './SkillFormModal'

describe('SkillFormModal', () => {
  it('muestra errores visibles con datos inválidos y no guarda', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    render(
      <SkillFormModal
        isOpen
        skill={null}
        defaultType="Ofrecida"
        onClose={vi.fn()}
        onSave={onSave}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /Publicar habilidad/i }),
    )

    expect(
      screen.getByText('El nombre de la habilidad es obligatorio.'),
    ).toBeVisible()
    expect(screen.getByText('Selecciona una categoría.')).toBeVisible()
    expect(screen.getByText('Selecciona un nivel.')).toBeVisible()
    expect(screen.getByText('La descripción es obligatoria.')).toBeVisible()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('envía datos válidos correctamente', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()

    render(
      <SkillFormModal
        isOpen
        skill={null}
        defaultType="Ofrecida"
        onClose={vi.fn()}
        onSave={onSave}
      />,
    )

    await user.type(
      screen.getByLabelText(/Nombre de la habilidad/i),
      'React con TypeScript',
    )
    await user.selectOptions(
      screen.getByLabelText(/Categoría/i),
      'Programación',
    )
    await user.click(screen.getByRole('radio', { name: 'Intermedio' }))
    await user.type(
      screen.getByLabelText(/Descripción/i),
      'Puedo enseñar componentes, hooks y tipado básico.',
    )

    await user.click(
      screen.getByRole('button', { name: /Publicar habilidad/i }),
    )

    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith({
      name: 'React con TypeScript',
      category: 'Programación',
      level: 'Intermedio',
      type: 'Ofrecida',
      description: 'Puedo enseñar componentes, hooks y tipado básico.',
    })
  })
})
