import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Skill, Student } from '../../types'
import { SkillCard } from './SkillCard'

const owner: Student = {
  id: 'u1',
  name: 'Ana Valencia',
  email: 'ana@espe.edu.ec',
  password: 'espe2026',
  career: 'Ingeniería de Sistemas',
  interests: ['React'],
  description: 'Estudiante de sistemas.',
  avatarColor: '#4f46e5',
  whatsapp: '593991234567',
}

const skill: Skill = {
  id: 'sk-1',
  ownerId: 'u1',
  name: 'React con TypeScript',
  category: 'Programación',
  level: 'Intermedio',
  type: 'Ofrecida',
  description: 'Puedo enseñar componentes, hooks y tipado básico.',
  createdAt: '2026-10-12T09:00:00',
}

describe('SkillCard', () => {
  it('renderiza datos y dispara onPropose en modo explorar', async () => {
    const user = userEvent.setup()
    const onPropose = vi.fn()

    render(<SkillCard skill={skill} owner={owner} onPropose={onPropose} />)

    expect(screen.getByText('React con TypeScript')).toBeInTheDocument()
    expect(screen.getByText('Programación')).toBeInTheDocument()
    expect(screen.getByText('Nivel Intermedio')).toBeInTheDocument()
    expect(screen.getByText('Ana Valencia')).toBeInTheDocument()
    expect(
      screen.getByText('Puedo enseñar componentes, hooks y tipado básico.'),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Proponer intercambio' }),
    )

    expect(onPropose).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByRole('button', { name: /Editar/i }),
    ).not.toBeInTheDocument()
  })

  it('renderiza acciones de gestión y dispara onEdit/onDelete', async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    const onDelete = vi.fn()

    render(
      <SkillCard
        skill={skill}
        owner={owner}
        isOwn
        mode="manage"
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    )

    expect(screen.getByText('Tu habilidad')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Editar React con TypeScript' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Eliminar React con TypeScript' }),
    )

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByRole('button', { name: 'Proponer intercambio' }),
    ).not.toBeInTheDocument()
  })
})
