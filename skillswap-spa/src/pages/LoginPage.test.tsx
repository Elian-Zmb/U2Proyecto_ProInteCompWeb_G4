import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initialStudents } from '../data/seed'
import { LoginPage } from './LoginPage'

const { mockUseSkillSwap } = vi.hoisted(() => ({
  mockUseSkillSwap: vi.fn(),
}))

vi.mock('../context/useSkillSwap', () => ({
  useSkillSwap: mockUseSkillSwap,
}))

describe('LoginPage', () => {
  const loginMock = vi.fn()
  const loginWithStudentIdMock = vi.fn()
  const notifyMock = vi.fn()

  beforeEach(() => {
    loginMock.mockReset()
    loginWithStudentIdMock.mockReset()
    notifyMock.mockReset()

    mockUseSkillSwap.mockReturnValue({
      students: initialStudents,
      login: loginMock,
      loginWithStudentId: loginWithStudentIdMock,
      notify: notifyMock,
    })
  })

  it('renderiza el formulario de inicio de sesión y las 6 cuentas de acceso rápido', () => {
    render(<LoginPage />)

    expect(
      screen.getByRole('heading', { name: 'Iniciar sesión en SkillSwap' }),
    ).toBeVisible()
    expect(screen.getByLabelText(/Correo institucional/i)).toBeVisible()
    expect(screen.getByLabelText(/^Contraseña/i)).toBeVisible()
    expect(
      screen.getByRole('button', { name: /Iniciar sesión/i }),
    ).toBeVisible()

    for (const student of initialStudents) {
      expect(screen.getByText(student.name)).toBeInTheDocument()
      expect(screen.getByText(student.email)).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: `Entrar como ${student.name}` }),
      ).toBeInTheDocument()
    }
  })

  it('muestra un error visible cuando las credenciales son inválidas', async () => {
    const user = userEvent.setup()
    loginMock.mockResolvedValue(false)

    render(<LoginPage />)

    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'ana.valencia@espe.edu.ec',
    )
    await user.type(screen.getByLabelText(/^Contraseña/i), 'clave-incorrecta')
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/i }))

    expect(loginMock).toHaveBeenCalledWith(
      'ana.valencia@espe.edu.ec',
      'clave-incorrecta',
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Correo o contraseña incorrectos.',
    )
    expect(notifyMock).not.toHaveBeenCalled()
  })

  it('inicia sesión correctamente mediante el formulario con credenciales válidas', async () => {
    const user = userEvent.setup()
    loginMock.mockResolvedValue(true)

    render(<LoginPage />)

    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'ana.valencia@espe.edu.ec',
    )
    await user.type(screen.getByLabelText(/^Contraseña/i), 'espe2026')
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/i }))

    expect(loginMock).toHaveBeenCalledWith(
      'ana.valencia@espe.edu.ec',
      'espe2026',
    )
    expect(notifyMock).toHaveBeenCalledWith('Sesión iniciada correctamente.')
  })

  it('permite iniciar sesión con un clic desde el panel de acceso rápido', async () => {
    const user = userEvent.setup()
    loginWithStudentIdMock.mockResolvedValue(true)

    render(<LoginPage />)

    await user.click(
      screen.getByRole('button', { name: 'Entrar como Luis Cañizares' }),
    )

    expect(loginWithStudentIdMock).toHaveBeenCalledWith('est-luis')
    expect(notifyMock).toHaveBeenCalledWith('Bienvenido/a, Luis Cañizares.')
  })
})
