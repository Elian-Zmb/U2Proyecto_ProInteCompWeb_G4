import { useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Info,
  LogIn,
  Users,
} from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { useSkillSwap } from '../context/useSkillSwap'
import { DEFAULT_DEMO_PASSWORD } from '../data/seed'
import {
  validateLoginForm,
  type LoginFormErrors,
  type LoginFormValues,
} from '../utils/validation'

const INITIAL_VALUES: LoginFormValues = {
  email: '',
  password: '',
}

export function LoginPage() {
  const { students, login, loginWithStudentId, notify } = useSkillSwap()
  const [form, setForm] = useState<LoginFormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<LoginFormErrors>({})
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateLoginForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    setAuthError(null)
    try {
      const success = await login(form.email.trim(), form.password)
      if (!success) {
        setAuthError(
          'Correo o contraseña incorrectos. Verifica tus datos o usa una cuenta de acceso rápido.',
        )
        return
      }
      notify('Sesión iniciada correctamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleQuickLogin = async (studentId: string, studentName: string) => {
    setAuthError(null)
    setIsSubmitting(true)
    try {
      const success = await loginWithStudentId(studentId)
      if (success) {
        notify(`Bienvenido/a, ${studentName}.`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="page login-page" aria-labelledby="login-title">
      <PageHeader
        id="login-title"
        eyebrow="Acceso a la comunidad"
        title="Iniciar sesión en SkillSwap"
        description="Ingresa con tu correo institucional para publicar habilidades, proponer intercambios y gestionar tu perfil."
      />

      <div className="login-layout">
        <form
          className="card login-form"
          onSubmit={handleSubmit}
          noValidate
          aria-label="Formulario de inicio de sesión"
        >
          <h2>Credenciales de estudiante</h2>
          <p className="section-subtitle">
            Accede con cualquiera de las cuentas registradas en la plataforma.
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
                    <strong>{item.name}</strong>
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
