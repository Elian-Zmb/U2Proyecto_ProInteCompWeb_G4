import { useState, type FormEvent } from 'react'
import {
  ArrowLeftRight,
  GraduationCap,
  Layers,
  Mail,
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
import { useSkillSwap } from '../context/useSkillSwap'
import type { ProfileDraft } from '../types'

type ProfileForm = Omit<ProfileDraft, 'interests'> & { interests: string }
type ProfileErrors = Partial<Record<keyof ProfileForm, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function toDraft(student: ProfileDraft): ProfileForm {
  return {
    name: student.name,
    email: student.email,
    career: student.career,
    interests: student.interests.join(', '),
    description: student.description,
  }
}

function validate(values: ProfileForm): ProfileErrors {
  const errors: ProfileErrors = {}
  if (!values.name.trim()) errors.name = 'El nombre es obligatorio.'
  if (!values.email.trim()) errors.email = 'El correo institucional es obligatorio.'
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Ingresa un correo válido, por ejemplo nombre@espe.edu.ec.'
  if (!values.career.trim()) errors.career = 'La carrera es obligatoria.'
  if (!values.description.trim()) errors.description = 'La descripción es obligatoria.'
  else if (values.description.trim().length < 15)
    errors.description = 'La descripción debe tener al menos 15 caracteres.'
  return errors
}

export function ProfilePage() {
  const {
    student,
    skills,
    proposals,
    updateProfile,
    notify,
    resetDemoData,
  } = useSkillSwap()
  const [form, setForm] = useState<ProfileForm>(() => toDraft(student))
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [resetOpen, setResetOpen] = useState(false)

  const mySkillsCount = skills.filter(
    (skill) => skill.ownerId === student.id,
  ).length
  const myProposalsCount = proposals.filter(
    (proposal) => proposal.senderId === student.id,
  ).length

  const setField = <K extends keyof ProfileForm>(
    field: K,
    value: ProfileForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const cleaned: ProfileDraft = {
      name: form.name.trim(),
      email: form.email.trim(),
      career: form.career.trim(),
      interests: form.interests
        .split(',')
        .map((interest) => interest.trim())
        .filter(Boolean)
        .slice(0, 8),
      description: form.description.trim(),
    }

    const success = await updateProfile(cleaned)
    if (!success) return

    setForm(toDraft(cleaned))
    notify('Perfil actualizado correctamente.')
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
              onChange={(event) => setField('description', event.target.value)}
              placeholder="Cuéntanos sobre ti y qué te gusta aprender..."
              aria-invalid={Boolean(errors.description)}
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

        <aside className="profile-preview" aria-label="Vista previa del perfil">
          <div className="card profile-hero">
            <Avatar name={student.name} color={student.avatarColor} size="xl" />
            <h2>{student.name}</h2>
            <span className="profile-career">
              <GraduationCap size={15} aria-hidden="true" /> {student.career}
            </span>
            <p className="profile-email">
              <Mail size={14} aria-hidden="true" /> {student.email}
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
          setResetOpen(false)
          notify('Datos de ejemplo restablecidos.', 'info')
        }}
      />
    </section>
  )
}
