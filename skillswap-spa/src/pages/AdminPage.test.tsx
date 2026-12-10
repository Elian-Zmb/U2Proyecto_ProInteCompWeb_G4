import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initialSkills, initialStudents } from '../data/seed'
import { AdminPage } from './AdminPage'

const { mockUseSkillSwap } = vi.hoisted(() => ({
  mockUseSkillSwap: vi.fn(),
}))

vi.mock('../context/useSkillSwap', () => ({
  useSkillSwap: mockUseSkillSwap,
}))

const adminStudent = initialStudents.find((item) => item.id === 'est-admin')!

describe('AdminPage', () => {
  const setUserStatusMock = vi.fn()
  const moderateDeleteSkillMock = vi.fn()
  const notifyMock = vi.fn()

  beforeEach(() => {
    setUserStatusMock.mockReset()
    moderateDeleteSkillMock.mockReset()
    notifyMock.mockReset()

    mockUseSkillSwap.mockReturnValue({
      students: initialStudents,
      skills: initialSkills,
      student: adminStudent,
      isAdmin: true,
      getStudent: (id: string) =>
        initialStudents.find((item) => item.id === id),
      setUserStatus: setUserStatusMock,
      moderateDeleteSkill: moderateDeleteSkillMock,
      notify: notifyMock,
    })
  })

  it('renderiza la gestión de usuarios y la identificación del administrador', () => {
    render(<AdminPage />)

    expect(
      screen.getByRole('heading', { name: 'Gestión de la comunidad' }),
    ).toBeVisible()
    expect(
      screen.getByRole('tab', { name: /Gestión de usuarios/i }),
    ).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getAllByText('Administración SkillSwap').length,
    ).toBeGreaterThan(0)
    expect(screen.getAllByText('Tu cuenta').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Activo').length).toBeGreaterThan(0)
  })

  it('suspende una cuenta después de confirmar la acción', async () => {
    const user = userEvent.setup()
    setUserStatusMock.mockResolvedValue(true)

    render(<AdminPage />)

    const table = screen.getByRole('table')
    const row = within(table).getByText('Luis Cañizares').closest('tr')!
    await user.click(within(row).getByRole('button', { name: 'Suspender' }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('¿Suspender la cuenta de Luis Cañizares?')

    await user.click(within(dialog).getByRole('button', { name: 'Suspender' }))

    expect(setUserStatusMock).toHaveBeenCalledWith('est-luis', 'suspended')
    expect(notifyMock).toHaveBeenCalledWith('Luis Cañizares fue suspendido/a.')
  })

  it('filtra los usuarios según el criterio de búsqueda', async () => {
    const user = userEvent.setup()

    render(<AdminPage />)

    await user.type(screen.getByLabelText('Buscar usuarios'), 'Luis')

    expect(screen.getAllByText('Luis Cañizares').length).toBeGreaterThan(0)
    expect(screen.queryByText('María Fernanda Rojas')).not.toBeInTheDocument()
  })

  it('elimina una publicación desde la pestaña de moderación', async () => {
    const user = userEvent.setup()
    moderateDeleteSkillMock.mockResolvedValue(true)

    render(<AdminPage />)

    await user.click(
      screen.getByRole('tab', { name: /Moderación de publicaciones/i }),
    )

    const table = screen.getByRole('table')
    const row = within(table).getByText('Desarrollo con React y TypeScript').closest(
      'tr',
    )!
    await user.click(
      within(row).getByRole('button', { name: 'Eliminar publicación' }),
    )

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent(
      'Se eliminará “Desarrollo con React y TypeScript”',
    )

    await user.click(
      within(dialog).getByRole('button', { name: 'Eliminar publicación' }),
    )

    expect(moderateDeleteSkillMock).toHaveBeenCalledWith('sk-1')
    expect(notifyMock).toHaveBeenCalledWith(
      'Publicación “Desarrollo con React y TypeScript” eliminada por moderación.',
      'info',
    )
  })
})
