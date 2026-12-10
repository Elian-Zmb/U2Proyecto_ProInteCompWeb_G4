import { useState, type FormEvent } from 'react'
import { CalendarPlus, Save } from 'lucide-react'
import {
  SESSION_MODALITIES,
  type LearningSession,
  type SessionDraft,
  type SessionModality,
} from '../../types'
import {
  validateSessionForm,
  type SessionFormErrors,
  type SessionFormValues,
} from '../../utils/validation'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Modal } from '../ui/Modal'

export interface SessionProposalOption {
  id: string
  label: string
}

interface SessionFormModalProps {
  isOpen: boolean
  session: LearningSession | null
  proposalOptions: SessionProposalOption[]
  initialProposalId?: string
  onClose: () => void
  onSave: (draft: SessionDraft) => Promise<boolean>
}

function emptyForm(
  proposalOptions: SessionProposalOption[],
  initialProposalId?: string,
): SessionFormValues {
  const preferred = proposalOptions.some(
    (option) => option.id === initialProposalId,
  )
    ? initialProposalId
    : proposalOptions[0]?.id

  return {
    proposalId: preferred ?? '',
    date: '',
    time: '',
    durationMinutes: '60',
    modality: 'Virtual',
    locationOrLink: '',
  }
}

function formFromSession(session: LearningSession): SessionFormValues {
  return {
    proposalId: session.proposalId,
    date: session.date,
    time: session.time,
    durationMinutes: String(session.durationMinutes),
    modality: session.modality,
    locationOrLink: session.locationOrLink ?? '',
  }
}

export function SessionFormModal({
  isOpen,
  session,
  proposalOptions,
  initialProposalId,
  onClose,
  onSave,
}: SessionFormModalProps) {
  // La página remonta el modal al abrirlo; el estado inicial siempre es correcto.
  const [form, setForm] = useState<SessionFormValues>(() =>
    session
      ? formFromSession(session)
      : emptyForm(proposalOptions, initialProposalId),
  )
  const [errors, setErrors] = useState<SessionFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const setField = <K extends keyof SessionFormValues>(
    field: K,
    value: SessionFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateSessionForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const success = await onSave({
        proposalId: form.proposalId,
        date: form.date.trim(),
        time: form.time.trim(),
        durationMinutes: Number(form.durationMinutes),
        modality: form.modality as SessionModality,
        locationOrLink: form.locationOrLink.trim() || undefined,
      })
      if (success) onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={session ? 'Editar sesión' : 'Programar sesión'}
      description={
        session
          ? 'Ajusta la fecha, hora o modalidad de tu intercambio.'
          : 'Elige una propuesta aceptada y define cuándo se realizará el intercambio.'
      }
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        {proposalOptions.length === 0 ? (
          <div className="login-alert" role="alert">
            <CalendarPlus size={18} aria-hidden="true" />
            <p>
              No tienes propuestas aceptadas sin sesión activa. Responde o
              revisa tus propuestas para programar un intercambio.
            </p>
          </div>
        ) : null}

        <FormField
          id="session-proposal"
          label="Propuesta aceptada"
          required
          error={errors.proposalId}
        >
          <select
            id="session-proposal"
            data-autofocus
            value={form.proposalId}
            onChange={(event) => setField('proposalId', event.target.value)}
            disabled={Boolean(session)}
            aria-invalid={Boolean(errors.proposalId)}
            aria-describedby={
              errors.proposalId ? 'session-proposal-error' : undefined
            }
          >
            {proposalOptions.length === 0 && (
              <option value="">Sin propuestas disponibles</option>
            )}
            {proposalOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
        {session && (
          <p className="field-hint">
            La propuesta asociada no se puede cambiar al editar la sesión.
          </p>
        )}

        <div className="form-row">
          <FormField
            id="session-date"
            label="Fecha"
            required
            error={errors.date}
          >
            <input
              id="session-date"
              type="date"
              value={form.date}
              onChange={(event) => setField('date', event.target.value)}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'session-date-error' : undefined}
            />
          </FormField>

          <FormField
            id="session-time"
            label="Hora"
            required
            error={errors.time}
          >
            <input
              id="session-time"
              type="time"
              value={form.time}
              onChange={(event) => setField('time', event.target.value)}
              aria-invalid={Boolean(errors.time)}
              aria-describedby={errors.time ? 'session-time-error' : undefined}
            />
          </FormField>
        </div>

        <div className="form-row">
          <FormField
            id="session-duration"
            label="Duración (minutos)"
            required
            error={errors.durationMinutes}
            hint="Entre 1 y 480 minutos (RNF04)."
          >
            <input
              id="session-duration"
              type="number"
              inputMode="numeric"
              min={1}
              max={480}
              step={1}
              value={form.durationMinutes}
              onChange={(event) =>
                setField('durationMinutes', event.target.value)
              }
              aria-invalid={Boolean(errors.durationMinutes)}
              aria-describedby={
                errors.durationMinutes
                  ? 'session-duration-error'
                  : undefined
              }
            />
          </FormField>

          <FormField
            id="session-modality"
            label="Modalidad"
            required
            error={errors.modality}
          >
            <select
              id="session-modality"
              value={form.modality}
              onChange={(event) =>
                setField('modality', event.target.value as SessionModality | '')
              }
              aria-invalid={Boolean(errors.modality)}
              aria-describedby={
                errors.modality ? 'session-modality-error' : undefined
              }
            >
              {SESSION_MODALITIES.map((modality) => (
                <option key={modality} value={modality}>
                  {modality}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          id="session-location"
          label="Enlace o lugar"
          error={errors.locationOrLink}
          hint="Enlace de videollamada o lugar breve (opcional)."
        >
          <input
            id="session-location"
            type="text"
            value={form.locationOrLink}
            onChange={(event) =>
              setField('locationOrLink', event.target.value)
            }
            placeholder="https://meet.google.com/... o Biblioteca ESPE"
            maxLength={200}
            aria-invalid={Boolean(errors.locationOrLink)}
            aria-describedby={
              errors.locationOrLink ? 'session-location-error' : undefined
            }
          />
        </FormField>

        <div className="modal-footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || proposalOptions.length === 0}
          >
            <Save size={17} aria-hidden="true" />
            {session ? 'Guardar cambios' : 'Programar sesión'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
