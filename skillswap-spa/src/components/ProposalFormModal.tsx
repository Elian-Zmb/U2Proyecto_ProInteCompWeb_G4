import { useState, type FormEvent } from 'react'
import { ArrowRight, Info, Send } from 'lucide-react'
import { useSkillSwap } from '../context/useSkillSwap'
import type { ProposalDraft, Skill, Student } from '../types'
import { FormField } from './FormField'
import { Modal } from './Modal'

interface ProposalFormModalProps {
  open: boolean
  targetSkill: Skill | null
  targetOwner: Student | undefined
  onClose: () => void
  onSave: (draft: ProposalDraft) => void
}

interface FormErrors {
  offeredSkillId?: string
  message?: string
}

export function ProposalFormModal({
  open,
  targetSkill,
  targetOwner,
  onClose,
  onSave,
}: ProposalFormModalProps) {
  const { skills, student } = useSkillSwap()
  const offeredSkills = skills.filter(
    (skill) => skill.ownerId === student.id && skill.type === 'Ofrecida',
  )
  // La página remonta este modal con una clave distinta cada vez que se abre,
  // así el formulario siempre parte limpio y con la primera opción válida.
  const [offeredSkillId, setOfferedSkillId] = useState(offeredSkills[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (!offeredSkillId)
      nextErrors.offeredSkillId = 'Selecciona una habilidad tuya para ofrecer.'
    if (!message.trim())
      nextErrors.message = 'Escribe un mensaje o tu disponibilidad.'
    else if (message.trim().length < 10)
      nextErrors.message = 'El mensaje debe tener al menos 10 caracteres.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({ offeredSkillId, message: message.trim() })
  }

  return (
    <Modal
      open={open}
      title="Proponer intercambio"
      description="Elige qué habilidad tuya ofreces y escribe tu propuesta."
      onClose={onClose}
    >
      {targetSkill && (
        <div className="exchange-summary" aria-label="Resumen del intercambio">
          <div>
            <span className="summary-label">Tú ofreces</span>
            <strong>{offeredSkills.find((s) => s.id === offeredSkillId)?.name ?? 'Por seleccionar'}</strong>
          </div>
          <ArrowRight size={18} aria-hidden="true" />
          <div>
            <span className="summary-label">Te interesa</span>
            <strong>{targetSkill.name}</strong>
            <small>de {targetOwner?.name ?? 'Estudiante'}</small>
          </div>
        </div>
      )}

      {offeredSkills.length === 0 ? (
        <div className="empty-inline" role="status">
          <Info size={22} aria-hidden="true" />
          <p>
            Aún no tienes habilidades ofrecidas. Publica una en “Mis habilidades”
            para poder proponer un intercambio.
          </p>
        </div>
      ) : (
        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="proposal-skill"
            label="Habilidad ofrecida (tuya)"
            required
            error={errors.offeredSkillId}
          >
            <select
              id="proposal-skill"
              data-autofocus
              value={offeredSkillId}
              onChange={(event) => {
                setOfferedSkillId(event.target.value)
                setErrors((prev) => ({ ...prev, offeredSkillId: undefined }))
              }}
              aria-invalid={Boolean(errors.offeredSkillId)}
            >
              <option value="" disabled>
                Selecciona una habilidad
              </option>
              {offeredSkills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name} · {skill.category}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="proposal-message"
            label="Mensaje y disponibilidad"
            required
            error={errors.message}
            hint={`Mínimo 10 caracteres · ${message.trim().length}/10`}
          >
            <textarea
              id="proposal-message"
              rows={5}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                setErrors((prev) => ({ ...prev, message: undefined }))
              }}
              placeholder="Hola, me gustaría intercambiar... Estoy disponible el martes por la tarde."
              aria-invalid={Boolean(errors.message)}
            />
          </FormField>

          <div className="modal-footer">
            <button type="button" className="button button--ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="button button--primary">
              <Send size={17} aria-hidden="true" />
              Enviar propuesta
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
