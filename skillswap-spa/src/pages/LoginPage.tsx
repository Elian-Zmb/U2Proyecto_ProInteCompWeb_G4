import { useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Info,
  LogIn,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { Tabs } from '../components/ui/Tabs'
import { useSkillSwap } from '../context/useSkillSwap'
import { DEFAULT_DEMO_PASSWORD } from '../data/seed'
import {
  validateLoginForm,
  validateRegisterForm,
  type LoginFormErrors,
  type LoginFormValues,
  type RegisterFormErrors,
  type RegisterFormValues,
} from '../utils/validation'

type AuthTab = 'login' | 'register'

const LOGIN_ERROR =
  'Correo o contraseña incorrectos. Verifica tus datos o usa una cuenta de acceso rápido.'

/**
 * Normaliza el resultado de autenticación del contexto (`AuthResult`) y tolera
 * los valores booleanos que usan las pruebas heredadas.
 */
function authFailureMessage(
  result: boolean | { ok: boolean; message?: string },
  fallback: string,
): string | null {
  if (typeof result === 'boolean') return result ? null : fallback
  return result.ok ? null : result.message || fallback
}

const INITIAL_VALUES: LoginFormValues = {
  email: '',
  password: '',
}

const INITIAL_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  career: '',
  email: '',
  whatsapp: '',
  password: '',
  confirmPassword: '',
}

export function LoginPage() {
  const navigate = useNavigate()
  const {
    students,
    login,
    register,
    loginWithStudentId,
    notify,
  } = useSkillSwap()
  const [activeTab, setActiveTab] = useState<AuthTab>('login')
  const [form, setForm] = useState<LoginFormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<LoginFormErrors>({})
  const [registerForm, setRegisterForm] = useState<RegisterFormValues>(
    INITIAL_REGISTER_VALUES,
  )
  const [registerErrors, setRegisterErrors] = useState<RegisterFormErrors>({})
  const [authError, setAuthError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const setField = <K extends keyof LoginFormValues>(
    field: K,
    value: LoginFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    if (authError) setAuthError(null)
  }

  const setRegisterField = <K extends keyof RegisterFormValues>(
    field: K,
    value: RegisterFormValues[K],
  ) => {
    setRegisterForm((prev) => ({ ...prev, [field]: value }))
    setRegisterErrors((prev) => ({ ...prev, [field]: undefined }))
    if (authError) setAuthError(null)
  }

  const changeTab = (tab: AuthTab) => {
    setActiveTab(tab)
    setAuthError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateLoginForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    setAuthError(null)
    try {
      const result = await login(form.email.trim(), form.password)
      const failure = authFailureMessage(result, LOGIN_ERROR)
      if (failure) {
        setAuthError(failure)
        return
      }
      notify('Sesión iniciada correctamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRegisterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const emailExists = (email: string) =>
      students.some(
        (student) => student.email.trim().toLowerCase() === email.toLowerCase(),
      )
    const nextErrors = validateRegisterForm(registerForm, emailExists)
    setRegisterErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    setAuthError(null)
    try {
      const result = await register({
        name: registerForm.name.trim(),
        career: registerForm.career.trim(),
        email: registerForm.email.trim(),
        whatsapp: registerForm.whatsapp.trim(),
        password: registerForm.password,
      })
      if (!result.ok) {
        setAuthError(result.message)
        return
      }

      notify(`Bienvenido/a, ${result.student.name}.`)
      navigate('/explorar', { replace: true })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleQuickLogin = async (studentId: string, studentName: string) => {
    setAuthError(null)
    setIsSubmitting(true)
    try {
      const result = await loginWithStudentId(studentId)
      const failure = authFailureMessage(result, LOGIN_ERROR)
      if (failure) {
        setAuthError(failure)
        return
      }
      notify(`Bienvenido/a, ${studentName}.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const loginPanelId = 'panel-login'
  const registerPanelId = 'panel-register'

  return (
    <section className="page login-page" aria-labelledby="login-title">
      <PageHeader
        id="login-title"
        eyebrow="Acceso a la comunidad"
        title="Iniciar sesión en SkillSwap"
        description="Ingresa con tu correo institucional para publicar habilidades, proponer intercambios y gestionar tu perfil. Si eres nuevo, crea tu cuenta en segundos."
      />

      <div className="login-layout">
        <div className="login-panel-col">
          <Tabs
            ariaLabel="Iniciar sesión o crear una cuenta"
            activeId={activeTab}
            onChange={changeTab}
            items={[
              {
                id: 'login',
                label: 'Iniciar sesión',
                controls: loginPanelId,
              },
              {
                id: 'register',
                label: 'Crear cuenta',
                controls: registerPanelId,
              },
            ]}
          />

          {activeTab === 'login' ? (
            <form
              id={loginPanelId}
              role="tabpanel"
              aria-labelledby="tab-login"
              className="card login-form"
              onSubmit={handleSubmit}
              noValidate
              aria-label="Formulario de inicio de sesión"
            >
              <h2>Credenciales de estudiante</h2>
              <p className="section-subtitle">
                Accede con cualquiera de las cuentas registradas en la
                plataforma.
              </p>

              {authError && (
                <div className="login-alert" role="alert">
                  <AlertTriangle size={18} aria-hidden="true" />
                  <p>{authError}</p>
                </div>
              )}

              <FormField
                id="login-email"
                label="Correo institucional"
                required
                error={errors.email}
              >
                <input
                  id="login-email"
                  data-autofocus
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setField('email', event.target.value)}
                  placeholder="ana.valencia@espe.edu.ec"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                />
              </FormField>

              <FormField
                id="login-password"
                label="Contraseña"
                required
                error={errors.password}
              >
                <div className="password-input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(event) => setField('password', event.target.value)}
                    placeholder="Ingresa tu contraseña"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'login-password-error' : undefined
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>

              <div className="empty-inline login-demo-note">
                <Info size={18} aria-hidden="true" />
                <p>
                  Contraseña inicial de prueba para todas las cuentas:{' '}
                  <strong>{DEFAULT_DEMO_PASSWORD}</strong>
                </p>
              </div>

              <div className="form-actions">
                <Button type="submit" disabled={isSubmitting}>
                  <LogIn size={17} aria-hidden="true" /> Iniciar sesión
                </Button>
              </div>
            </form>
          ) : (
            <form
              id={registerPanelId}
              role="tabpanel"
              aria-labelledby="tab-register"
              className="card login-form"
              onSubmit={handleRegisterSubmit}
              noValidate
              aria-label="Formulario de registro de estudiante"
            >
              <h2>Crea tu cuenta</h2>
              <p className="section-subtitle">
                Registra tus datos para empezar a intercambiar conocimientos.
              </p>

              {authError && (
                <div className="login-alert" role="alert">
                  <AlertTriangle size={18} aria-hidden="true" />
                  <p>{authError}</p>
                </div>
              )}

              <FormField
                id="register-name"
                label="Nombre completo"
                required
                error={registerErrors.name}
              >
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  value={registerForm.name}
                  onChange={(event) =>
                    setRegisterField('name', event.target.value)
                  }
                  placeholder="Tu nombre y apellido"
                  aria-invalid={Boolean(registerErrors.name)}
                  aria-describedby={
                    registerErrors.name ? 'register-name-error' : undefined
                  }
                />
              </FormField>

              <FormField
                id="register-career"
                label="Carrera"
                required
                error={registerErrors.career}
              >
                <input
                  id="register-career"
                  type="text"
                  value={registerForm.career}
                  onChange={(event) =>
                    setRegisterField('career', event.target.value)
                  }
                  placeholder="Ej. Ingeniería de Sistemas"
                  aria-invalid={Boolean(registerErrors.career)}
                  aria-describedby={
                    registerErrors.career ? 'register-career-error' : undefined
                  }
                />
              </FormField>

              <FormField
                id="register-email"
                label="Correo institucional"
                required
                error={registerErrors.email}
              >
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={registerForm.email}
                  onChange={(event) =>
                    setRegisterField('email', event.target.value)
                  }
                  placeholder="nombre@espe.edu.ec"
                  aria-invalid={Boolean(registerErrors.email)}
                  aria-describedby={
                    registerErrors.email ? 'register-email-error' : undefined
                  }
                />
              </FormField>

              <FormField
                id="register-whatsapp"
                label="WhatsApp"
                required
                error={registerErrors.whatsapp}
                hint="Ej: 593991234567"
              >
                <input
                  id="register-whatsapp"
                  type="tel"
                  inputMode="tel"
                  value={registerForm.whatsapp}
                  onChange={(event) =>
                    setRegisterField('whatsapp', event.target.value)
                  }
                  placeholder="593991234567"
                  aria-invalid={Boolean(registerErrors.whatsapp)}
                  aria-describedby={
                    registerErrors.whatsapp
                      ? 'register-whatsapp-error'
                      : undefined
                  }
                />
              </FormField>

              <FormField
                id="register-password"
                label="Contraseña"
                required
                error={registerErrors.password}
                hint="Mínimo 6 caracteres."
              >
                <div className="password-input-wrap">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={registerForm.password}
                    onChange={(event) =>
                      setRegisterField('password', event.target.value)
                    }
                    placeholder="Mínimo 6 caracteres"
                    aria-invalid={Boolean(registerErrors.password)}
                    aria-describedby={
                      registerErrors.password
                        ? 'register-password-error'
                        : undefined
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </FormField>

              <FormField
                id="register-confirm-password"
                label="Confirmar contraseña"
                required
                error={registerErrors.confirmPassword}
              >
                <input
                  id="register-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={registerForm.confirmPassword}
                  onChange={(event) =>
                    setRegisterField('confirmPassword', event.target.value)
                  }
                  placeholder="Repite tu contraseña"
                  aria-invalid={Boolean(registerErrors.confirmPassword)}
                  aria-describedby={
                    registerErrors.confirmPassword
                      ? 'register-confirm-password-error'
                      : undefined
                  }
                />
              </FormField>

              <div className="form-actions">
                <Button type="submit" disabled={isSubmitting}>
                  <UserPlus size={17} aria-hidden="true" /> Crear cuenta
                </Button>
              </div>
            </form>
          )}
        </div>

        <aside
          className="card quick-access-panel"
          aria-labelledby="quick-access-title"
        >
          <div className="quick-access-head">
            <h2 id="quick-access-title">
              <Users size={18} aria-hidden="true" /> Acceso rápido (Cuentas de
              estudiantes)
            </h2>
            <p className="section-subtitle">
              Entra con un clic para probar intercambios desde distintos
              perfiles.
            </p>
          </div>

          <ul className="quick-access-list">
            {students.map((item) => (
              <li key={item.id} className="quick-access-item">
                <div className="quick-access-user">
                  <Avatar name={item.name} color={item.avatarColor} size="sm" />
                  <div className="quick-access-meta">
                    <div className="quick-access-name">
                      <strong>{item.name}</strong>
                      {item.role === 'admin' && (
                        <Badge
                          label="Admin"
                          variant="primary"
                          icon={<ShieldCheck size={12} aria-hidden="true" />}
                        />
                      )}
                      {item.status === 'suspended' && (
                        <Badge label="Suspendido" variant="danger" />
                      )}
                    </div>
                    <span>{item.career}</span>
                    <small>{item.email}</small>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => void handleQuickLogin(item.id, item.name)}
                  aria-label={`Entrar como ${item.name}`}
                >
                  Entrar
                </Button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  )
}
