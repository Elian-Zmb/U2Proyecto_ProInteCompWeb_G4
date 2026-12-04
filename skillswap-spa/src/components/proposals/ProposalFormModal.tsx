import { useState, type FormEvent } from 'react'
import { ArrowRight, Info, Send } from 'lucide-react'
import { useSkillSwap } from '../../context/useSkillSwap'
import type { ProposalDraft, Skill, Student } from '../../types'
import {
  validateProposalForm,
  type ProposalFormErrors,
} from '../../utils/validation'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Modal } from '../ui/Modal'

interface ProposalFormModalProps {
  isOpen: boolean
  targetSkill: Skill | null
  targetOwner: Student | undefined
  onClose: () => void
  onSave: (draft: ProposalDraft) => void
}

/**
 * El sentido del intercambio depende del tipo de la habilidad objetivo:
 * - Ofrecida: el otro estudiante enseña; yo ofrezco una de mis habilidades.
 * - Solicitada: el otro estudiante quiere aprender; yo enseño ese tema y
 *   elijo una habilidad suya (o una de mis solicitudes) a cambio.
 */
export function ProposalFormModal({
  isOpen,
  targetSkill,
  targetOwner,
  onClose,
  onSave,
}: ProposalFormModalProps) {
  const { skills, student } = useSkillSwap()

  const isTargetOffered = targetSkill?.type === 'Ofrecida'

  const ownOfferedSkills = skills.filter(
    (skill) => skill.ownerId === student.id && skill.type === 'Ofrecida',
  )
  const targetOwnerOfferedSkills = targetOwner
    ? skills.filter(
        (skill) =>
          skill.ownerId === targetOwner.id && skill.type === 'Ofrecida',
      )
    : []
  const ownRequestedSkills = skills.filter(
    (skill) => skill.ownerId === student.id && skill.type === 'Solicitada',
  )

  const isFallback = !isTargetOffered && targetOwnerOfferedSkills.length === 0
  const selectableSkills = isTargetOffered
    ? ownOfferedSkills
    : isFallback
      ? ownRequestedSkills
      : targetOwnerOfferedSkills

  const [selectedSkillId, setSelectedSkillId] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<ProposalFormErrors>({})

  const selectedSkill = selectableSkills.find(
    (skill) => skill.id === selectedSkillId,
  )

  const selectionLabel = isTargetOffered
    ? 'Habilidad tuya que ofreces'
    : isFallback
      ? 'Habilidad de tu lista de deseos'
      : `Habilidad de ${targetOwner?.name ?? 'el estudiante'} que te interesa`

  const selectionError = isTargetOffered
    ? 'Selecciona una habilidad tuya para ofrecer.'
    : isFallback
      ? 'Selecciona una de tus habilidades solicitadas.'
      : `Selecciona una habilidad de ${targetOwner?.name ?? 'el estudiante'} que te interese aprender.`

  const selectionHint = isTargetOffered
    ? 'Se mostrará como “Tú ofreces” en la propuesta.'
    : isFallback
      ? `${targetOwner?.name ?? 'Este estudiante'} aún no publica habilidades ofrecidas. Puedes indicar una de tus habilidades solicitadas como interés a cambio.`
      : 'Elige qué te gustaría aprender a cambio de enseñar lo que esta persona busca.'

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!targetSkill) return

    const nextErrors = validateProposalForm(
      { skillId: selectedSkillId, message },
      selectionError,
    )
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !selectedSkill) return

    const draft: ProposalDraft = isTargetOffered
      ? {
          offeredSkillId: selectedSkill.id,
          offeredSkillName: selectedSkill.name,
          requestedSkillId: targetSkill.id,
          requestedSkillName: targetSkill.name,
          counterpartId: targetSkill.ownerId,
          message: message.trim(),
        }
      : {
          offeredSkillId: targetSkill.id,
          offeredSkillName: targetSkill.name,
          requestedSkillId: selectedSkill.id,
          requestedSkillName: selectedSkill.name,
          counterpartId: targetSkill.ownerId,
          message: message.trim(),
        }

    onSave(draft)
  }

  const modalTitle = isTargetOffered
    ? 'Proponer intercambio'
    : 'Ofrecer enseñanza'
  const modalDescription = isTargetOffered
    ? 'Elige una de tus habilidades ofrecidas y escribe tu propuesta.'
    : 'Ofrece enseñar el tema que esta persona busca y elige qué te interesa a cambio.'

  return (
    <Modal
      isOpen={isOpen}
      title={modalTitle}
      description={modalDescription}
      onClose={onClose}
    >
      {targetSkill && (
        <>
          <div
            className="exchange-summary"
            aria-label="Resumen del intercambio"
          >
            <div>
              <span className="summary-label">
                {isTargetOffered ? 'Tú ofreces' : 'Tú enseñas / ofreces'}
              </span>
              <strong>
                {isTargetOffered
                  ? selectedSkill?.name ?? 'Por seleccionar'
                  : targetSkill.name}
              </strong>
              {!isTargetOffered && (
                <small>
                  Solicitado por {targetOwner?.name ?? 'el estudiante'}
                </small>
              )}
            </div>
            <ArrowRight size={18} aria-hidden="true" />
            <div>
              <span className="summary-label">
                {isTargetOffered ? 'Te interesa' : 'A cambio te interesa'}
              </span>
              <strong>
                {isTargetOffered
                  ? targetSkill.name
                  : selectedSkill?.name ?? 'Por seleccionar'}
              </strong>
              {isTargetOffered && (
                <small>de {targetOwner?.name ?? 'Estudiante'}</small>
              )}
              {!isTargetOffered && selectedSkill && (
                <small>
                  {isFallback
                    ? 'de tu lista de deseos'
                    : `de ${targetOwner?.name ?? 'el estudiante'}`}
                </small>
              )}
            </div>
          </div>

          {selectableSkills.length === 0 ? (
            <div className="empty-inline" role="status">
              <Info size={22} aria-hidden="true" />
              <p>
                {isTargetOffered
                  ? 'Aún no tienes habilidades ofrecidas. Publica una en “Mis habilidades” para poder proponer un intercambio.'
                  : `${targetOwner?.name ?? 'Este estudiante'} no tiene habilidades ofrecidas y tú no tienes habilidades solicitadas. Publica una habilidad en “Mis habilidades” o elige otra tarjeta.`}
              </p>
            </div>
          ) : (
            <form className="modal-form" onSubmit={handleSubmit} noValidate>
              <FormField
                id="proposal-skill"
                label={selectionLabel}
                required
                error={errors.skillId}
                hint={selectionHint}
              >
                <select
                  id="proposal-skill"
                  data-autofocus
                  value={selectedSkillId}
                  onChange={(event) => {
                    setSelectedSkillId(event.target.value)
                    setErrors((prev) => ({ ...prev, skillId: undefined }))
                  }}
                  aria-invalid={Boolean(errors.skillId)}
                  aria-describedby={
                    errors.skillId ? 'proposal-skill-error' : undefined
                  }
                >
                  <option value="" disabled>
                    Selecciona una habilidad
                  </option>
                  {selectableSkills.map((skill) => (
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
                  aria-describedby={
                    errors.message ? 'proposal-message-error' : undefined
                  }
                />
              </FormField>

              <div className="modal-footer">
                <Button variant="ghost" onClick={onClose}>
                  Cancelar
                </Button>
                <Button type="submit">
                  <Send size={17} aria-hidden="true" /> Enviar propuesta
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </Modal>
  )
}
