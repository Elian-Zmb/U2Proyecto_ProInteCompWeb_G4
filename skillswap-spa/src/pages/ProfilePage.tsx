import { useState, type FormEvent } from 'react'
import {
  ArrowLeftRight,
  GraduationCap,
  KeyRound,
  Layers,
  Mail,
  MessageCircle,
  RotateCcw,
  Save,
  UserRound,
} from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { FormField } from '../components/ui/FormField'
import { RatingStars } from '../components/ui/RatingStars'
import { useSkillSwap } from '../context/useSkillSwap'
import type { ProfileDraft } from '../types'
import { getStudentRating } from '../utils/reputation'
import {
  validatePasswordForm,
  validateProfileForm,
  type PasswordFormErrors,
  type PasswordFormValues,
  type ProfileFormErrors,
  type ProfileFormValues,
} from '../utils/validation'

function toDraft(student: ProfileDraft): ProfileFormValues {
  return {
    name: student.name,
    email: student.email,
    career: student.career,
    whatsapp: student.whatsapp,
    interests: student.interests.join(', '),
    description: student.description,
  }
}

const EMPTY_PASSWORD_FORM: PasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export function ProfilePage() {
  const {
    student,
    students,
    skills,
    proposals,
    reviews,
    updateProfile,
    changePassword,
    notify,
    resetDemoData,
  } = useSkillSwap()
  const [form, setForm] = useState<ProfileFormValues>(() => toDraft(student))
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const [passwordForm, setPasswordForm] =
    useState<PasswordFormValues>(EMPTY_PASSWORD_FORM)
  const [passwordErrors, setPasswordErrors] = useState<PasswordFormErrors>({})
  const [resetOpen, setResetOpen] = useState(false)

  const mySkillsCount = skills.filter(
    (skill) => skill.ownerId === student.id,
  ).length
  const myProposalsCount = proposals.filter(
    (proposal) => proposal.senderId === student.id,
  ).length
  const myRating = getStudentRating(reviews, student.id)

  const setField = <K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const setPasswordField = <K extends keyof PasswordFormValues>(
    field: K,
    value: PasswordFormValues[K],
  ) => {
    setPasswordForm((prev) => ({ ...prev, [field]: value }))
    setPasswordErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateProfileForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const cleaned: ProfileDraft = {
      name: form.name.trim(),
      email: form.email.trim(),
      career: form.career.trim(),
      whatsapp: form.whatsapp.trim(),
      interests: form.interests
        .split(',')
        .map((interest) => interest.trim())
        .filter(Boolean)
        .slice(0, 8),
      description: form.description.trim(),
    }

    const email = cleaned.email.toLowerCase()
    const duplicate = students.some(
      (item) =>
        item.id !== student.id && item.email.trim().toLowerCase() === email,
    )
    if (duplicate) {
      setErrors((prev) => ({
        ...prev,
        email: 'Ese correo ya está registrado por otro estudiante.',
      }))
      return
    }

    const success = await updateProfile(cleaned)
    if (!success) return

    setForm(toDraft(cleaned))
    notify('Perfil actualizado correctamente.')
  }

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validatePasswordForm(passwordForm)
    setPasswordErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const success = await changePassword(
      passwordForm.currentPassword,
      passwordForm.newPassword,
    )
    if (!success) {
      setPasswordErrors({
        currentPassword: 'La contraseña actual es incorrecta.',
      })
      return
    }

    setPasswordForm(EMPTY_PASSWORD_FORM)
    setPasswordErrors({})
    notify('Contraseña actualizada correctamente.')
  }

  const discardChanges = () => {
    setForm(toDraft(student))
    setErrors({})
  }

  return (
    <section className="page" aria-labelledby="profile-title">
      <PageHeader
        id="profile-title"
        eyebrow="Mi cuenta"
        title="Mi perfil"
        description="Mantén tus datos actualizados para que tus compañeros puedan conocerte mejor."
        action={
          <Button variant="ghost" onClick={() => setResetOpen(true)}>
            <RotateCcw size={16} aria-hidden="true" /> Restablecer demo
          </Button>
        }
      />

      <div className="profile-layout">
        <div className="profile-forms-col">
          <form className="card profile-form" onSubmit={handleSubmit} noValidate>
            <h2>Datos personales</h2>
            <p className="section-subtitle">
              Los cambios se aplican en toda la aplicación al guardar.
            </p>

            <FormField
              id="profile-name"
              label="Nombre completo"
              required
              error={errors.name}
            >
              <input
                id="profile-name"
                data-autofocus
                type="text"
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                placeholder="Tu nombre y apellido"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'profile-name-error' : undefined}
              />
            </FormField>

            <FormField
              id="profile-email"
              label="Correo institucional"
              required
              error={errors.email}
            >
              <input
                id="profile-email"
                type="email"
                value={form.email}
                onChange={(event) => setField('email', event.target.value)}
                placeholder="nombre@espe.edu.ec"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'profile-email-error' : undefined
                }
              />
            </FormField>

            <FormField
              id="profile-whatsapp"
              label="WhatsApp"
              required
              error={errors.whatsapp}
              hint="Ej: 593991234567"
            >
              <input
                id="profile-whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.whatsapp}
                onChange={(event) =>
                  setField('whatsapp', event.target.value)
                }
                placeholder="593991234567"
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={
                  errors.whatsapp ? 'profile-whatsapp-error' : undefined
                }
              />
            </FormField>

            <FormField
              id="profile-career"
              label="Carrera"
              required
              error={errors.career}
            >
              <input
                id="profile-career"
                type="text"
                value={form.career}
                onChange={(event) => setField('career', event.target.value)}
                placeholder="Ej. Ingeniería de Sistemas"
                aria-invalid={Boolean(errors.career)}
                aria-describedby={
                  errors.career ? 'profile-career-error' : undefined
                }
              />
            </FormField>

            <FormField
              id="profile-interests"
              label="Intereses"
              hint="Separa cada interés con una coma. Máximo 8."
            >
              <input
                id="profile-interests"
                type="text"
                value={form.interests}
                onChange={(event) => setField('interests', event.target.value)}
                placeholder="React, Fotografía, Inglés"
              />
            </FormField>

            <FormField
              id="profile-description"
              label="Descripción personal"
              required
              error={errors.description}
              hint={`Mínimo 15 caracteres · ${form.description.trim().length}/15`}
            >
              <textarea
                id="profile-description"
                rows={5}
                value={form.description}
                onChange={(event) =>
                  setField('description', event.target.value)
                }
                placeholder="Cuéntanos sobre ti y qué te gusta aprender..."
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? 'profile-description-error' : undefined
                }
              />
            </FormField>

            <div className="form-actions">
              <Button type="submit">
                <Save size={17} aria-hidden="true" /> Guardar cambios
              </Button>
              <Button variant="ghost" onClick={discardChanges}>
                Descartar cambios
              </Button>
            </div>
          </form>

          <form
            className="card profile-form"
            onSubmit={handlePasswordSubmit}
            noValidate
          >
            <h2>Seguridad y contraseña</h2>
            <p className="section-subtitle">
              Actualiza la contraseña con la que inicias sesión en SkillSwap.
            </p>

            <FormField
              id="current-password"
              label="Contraseña actual"
              required
              error={passwordErrors.currentPassword}
            >
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(event) =>
                  setPasswordField('currentPassword', event.target.value)
                }
                placeholder="Tu contraseña actual"
                aria-invalid={Boolean(passwordErrors.currentPassword)}
                aria-describedby={
                  passwordErrors.currentPassword
                    ? 'current-password-error'
                    : undefined
                }
              />
            </FormField>

            <FormField
              id="new-password"
              label="Nueva contraseña"
              required
              error={passwordErrors.newPassword}
              hint="Mínimo 6 caracteres y distinta a la actual."
            >
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(event) =>
                  setPasswordField('newPassword', event.target.value)
                }
                placeholder="Mínimo 6 caracteres"
                aria-invalid={Boolean(passwordErrors.newPassword)}
                aria-describedby={
                  passwordErrors.newPassword ? 'new-password-error' : undefined
                }
              />
            </FormField>

            <FormField
              id="confirm-password"
              label="Confirmar nueva contraseña"
              required
              error={passwordErrors.confirmPassword}
            >
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(event) =>
                  setPasswordField('confirmPassword', event.target.value)
                }
                placeholder="Repite la nueva contraseña"
                aria-invalid={Boolean(passwordErrors.confirmPassword)}
                aria-describedby={
                  passwordErrors.confirmPassword
                    ? 'confirm-password-error'
                    : undefined
                }
              />
            </FormField>

            <div className="form-actions">
              <Button type="submit">
                <KeyRound size={17} aria-hidden="true" /> Actualizar contraseña
              </Button>
            </div>
          </form>
        </div>

        <aside className="profile-preview" aria-label="Vista previa del perfil">
          <div className="card profile-hero">
            <Avatar name={student.name} color={student.avatarColor} size="xl" />
            <h2>{student.name}</h2>
            <span className="profile-career">
              <GraduationCap size={15} aria-hidden="true" /> {student.career}
            </span>
            {myRating && (
              <RatingStars
                average={myRating.average}
                count={myRating.count}
                className="profile-rating"
              />
            )}
            <p className="profile-email">
              <Mail size={14} aria-hidden="true" /> {student.email}
            </p>
            <p className="profile-email">
              <MessageCircle size={14} aria-hidden="true" /> {student.whatsapp}
            </p>
            <p className="profile-description">{student.description}</p>
            <div className="interest-chips">
              {student.interests.length > 0 ? (
                student.interests.map((interest) => (
                  <Badge key={interest} label={interest} variant="primary" />
                ))
              ) : (
                <span className="table-muted">Sin intereses registrados</span>
              )}
            </div>
          </div>

          <div className="card profile-stats">
            <h3>
              <UserRound size={17} aria-hidden="true" /> Actividad
            </h3>
            <div className="profile-stat-row">
              <Layers size={18} aria-hidden="true" />
              <span>Mis habilidades</span>
              <strong>{mySkillsCount}</strong>
            </div>
            <div className="profile-stat-row">
              <ArrowLeftRight size={18} aria-hidden="true" />
              <span>Propuestas enviadas</span>
              <strong>{myProposalsCount}</strong>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={resetOpen}
        title="Restablecer datos de ejemplo"
        message="Se descartarán tus cambios y volverán los datos iniciales de SkillSwap. ¿Deseas continuar?"
        confirmLabel="Restablecer"
        onClose={() => setResetOpen(false)}
        onConfirm={async () => {
          const freshProfile = await resetDemoData()
          if (!freshProfile) return

          setForm(toDraft(freshProfile))
          setErrors({})
          setPasswordForm(EMPTY_PASSWORD_FORM)
          setPasswordErrors({})
          setResetOpen(false)
          notify('Datos de ejemplo restablecidos.', 'info')
        }}
      />
    </section>
  )
}
