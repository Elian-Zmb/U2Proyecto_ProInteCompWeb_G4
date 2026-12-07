import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initialStudents } from '../data/seed'
import { LoginPage } from './LoginPage'

const { mockUseSkillSwap, navigateMock } = vi.hoisted(() => ({
  mockUseSkillSwap: vi.fn(),
  navigateMock: vi.fn(),
}))

vi.mock('../context/useSkillSwap', () => ({
  useSkillSwap: mockUseSkillSwap,
}))

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
}))

describe('LoginPage', () => {
  const loginMock = vi.fn()
  const registerMock = vi.fn()
  const loginWithStudentIdMock = vi.fn()
  const notifyMock = vi.fn()

  beforeEach(() => {
    loginMock.mockReset()
    registerMock.mockReset()
    loginWithStudentIdMock.mockReset()
    notifyMock.mockReset()
    navigateMock.mockReset()

    mockUseSkillSwap.mockReturnValue({
      students: initialStudents,
      login: loginMock,
      register: registerMock,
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

  it('permite cambiar a la pestaña de registro con roles accesibles', async () => {
    const user = userEvent.setup()

    render(<LoginPage />)

    const registerTab = screen.getByRole('tab', { name: 'Crear cuenta' })
    expect(registerTab).toHaveAttribute('aria-selected', 'false')

    await user.click(registerTab)

    expect(registerTab).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByRole('tabpanel', { name: 'Crear cuenta' }),
    ).toBeVisible()
    expect(screen.getByLabelText(/Nombre completo/i)).toBeVisible()
    expect(screen.getByLabelText(/^WhatsApp/i)).toBeVisible()
  })

  it('registra un nuevo estudiante, muestra bienvenida y redirige a explorar', async () => {
    const user = userEvent.setup()
    const newStudent = {
      ...initialStudents[0],
      id: 'est-nueva',
      name: 'Nueva Estudiante',
      email: 'nueva@espe.edu.ec',
      whatsapp: '593991234567',
    }
    registerMock.mockResolvedValue({ ok: true, student: newStudent })

    render(<LoginPage />)

    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }))
    await user.type(screen.getByLabelText(/Nombre completo/i), 'Nueva Estudiante')
    await user.type(
      screen.getByLabelText(/^Carrera/i),
      'Ingeniería de Sistemas',
    )
    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'nueva@espe.edu.ec',
    )
    await user.type(screen.getByLabelText(/^WhatsApp/i), '593991234567')
    await user.type(screen.getByLabelText(/^Contraseña/i), 'clave2026')
    await user.type(
      screen.getByLabelText(/Confirmar contraseña/i),
      'clave2026',
    )
    await user.click(screen.getByRole('button', { name: /Crear cuenta/i }))

    expect(registerMock).toHaveBeenCalledWith({
      name: 'Nueva Estudiante',
      career: 'Ingeniería de Sistemas',
      email: 'nueva@espe.edu.ec',
      whatsapp: '593991234567',
      password: 'clave2026',
    })
    expect(notifyMock).toHaveBeenCalledWith('Bienvenido/a, Nueva Estudiante.')
    expect(navigateMock).toHaveBeenCalledWith('/explorar', { replace: true })
  })

  it('rechaza el registro si el correo ya pertenece a una cuenta', async () => {
    const user = userEvent.setup()

    render(<LoginPage />)

    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }))
    await user.type(screen.getByLabelText(/Nombre completo/i), 'Nueva Estudiante')
    await user.type(
      screen.getByLabelText(/^Carrera/i),
      'Ingeniería de Sistemas',
    )
    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'ana.valencia@espe.edu.ec',
    )
    await user.type(screen.getByLabelText(/^WhatsApp/i), '593991234567')
    await user.type(screen.getByLabelText(/^Contraseña/i), 'clave2026')
    await user.type(
      screen.getByLabelText(/Confirmar contraseña/i),
      'clave2026',
    )
    await user.click(screen.getByRole('button', { name: /Crear cuenta/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ya existe una cuenta registrada con este correo.',
    )
    expect(registerMock).not.toHaveBeenCalled()
    expect(navigateMock).not.toHaveBeenCalled()
  })

  it('muestra el error del servicio cuando el correo duplicado se detecta al guardar', async () => {
    const user = userEvent.setup()
    registerMock.mockResolvedValue({
      ok: false,
      message:
        'Ese correo ya está registrado. Inicia sesión o utiliza otro correo.',
    })

    render(<LoginPage />)

    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }))
    await user.type(screen.getByLabelText(/Nombre completo/i), 'Nueva Estudiante')
    await user.type(
      screen.getByLabelText(/^Carrera/i),
      'Ingeniería de Sistemas',
    )
    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'nueva@espe.edu.ec',
    )
    await user.type(screen.getByLabelText(/^WhatsApp/i), '593991234567')
    await user.type(screen.getByLabelText(/^Contraseña/i), 'clave2026')
    await user.type(
      screen.getByLabelText(/Confirmar contraseña/i),
      'clave2026',
    )
    await user.click(screen.getByRole('button', { name: /Crear cuenta/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ese correo ya está registrado.',
    )
    expect(navigateMock).not.toHaveBeenCalled()
  })
})
