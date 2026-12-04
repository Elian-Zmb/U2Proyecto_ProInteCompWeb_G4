import { useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import {
  CATEGORIES,
  LEVELS,
  SKILL_TYPES,
  type Category,
  type Level,
  type Skill,
  type SkillDraft,
  type SkillType,
} from '../../types'
import {
  validateSkillForm,
  type SkillFormErrors,
  type SkillFormValues,
} from '../../utils/validation'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Modal } from '../ui/Modal'

interface SkillFormModalProps {
  isOpen: boolean
  skill: Skill | null
  defaultType: SkillType
  onClose: () => void
  onSave: (draft: SkillDraft) => void
}

function emptyForm(defaultType: SkillType): SkillFormValues {
  return {
    name: '',
    category: '',
    level: '',
    type: defaultType,
    description: '',
  }
}

function formFromSkill(skill: Skill): SkillFormValues {
  return {
    name: skill.name,
    category: skill.category,
    level: skill.level,
    type: skill.type,
    description: skill.description,
  }
}

export function SkillFormModal({
  isOpen,
  skill,
  defaultType,
  onClose,
  onSave,
}: SkillFormModalProps) {
  // La página remonta el modal al abrirlo, así el estado inicial es siempre el correcto.
  const [form, setForm] = useState<SkillFormValues>(() =>
    skill ? formFromSkill(skill) : emptyForm(defaultType),
  )
  const [errors, setErrors] = useState<SkillFormErrors>({})

  const setField = <K extends keyof SkillFormValues>(
    field: K,
    value: SkillFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleBlur = (field: keyof SkillFormValues) => {
    setErrors((prev) => ({
      ...prev,
      [field]: validateSkillForm(form)[field],
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateSkillForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({
      name: form.name.trim(),
      category: form.category as Category,
      level: form.level as Level,
      type: form.type,
      description: form.description.trim(),
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      title={skill ? 'Editar habilidad' : 'Nueva habilidad'}
      description="Completa los datos para publicar tu habilidad en la comunidad."
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <FormField id="skill-name" label="Nombre de la habilidad" required error={errors.name}>
          <input
            id="skill-name"
            data-autofocus
            type="text"
            value={form.name}
            onChange={(event) => setField('name', event.target.value)}
            onBlur={() => handleBlur('name')}
            placeholder="Ej. Diseño de interfaces en Figma"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'skill-name-error' : undefined}
          />
        </FormField>

        <div className="form-row">
          <FormField id="skill-type" label="Tipo" required error={errors.type}>
            <select
              id="skill-type"
              value={form.type}
              onChange={(event) =>
                setField('type', event.target.value as SkillType)
              }
              aria-invalid={Boolean(errors.type)}
              aria-describedby={errors.type ? 'skill-type-error' : undefined}
            >
              {SKILL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="skill-category" label="Categoría" required error={errors.category}>
            <select
              id="skill-category"
              value={form.category}
              onChange={(event) =>
                setField('category', event.target.value as Category | '')
              }
              onBlur={() => handleBlur('category')}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={
                errors.category ? 'skill-category-error' : undefined
              }
            >
              <option value="" disabled>
                Selecciona una categoría
              </option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField id="skill-level" label="Nivel" required error={errors.level}>
          <div
            id="skill-level"
            className="level-options"
            role="radiogroup"
            aria-label="Nivel de la habilidad"
            aria-invalid={Boolean(errors.level)}
            aria-describedby={errors.level ? 'skill-level-error' : undefined}
          >
            {LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={form.level === level}
                className={`level-option ${form.level === level ? 'level-option--active' : ''}`}
                onClick={() => setField('level', level)}
              >
                {level}
              </button>
            ))}
          </div>
        </FormField>

        <FormField
          id="skill-description"
          label="Descripción"
          required
          error={errors.description}
          hint="Explica qué puedes enseñar o qué te gustaría aprender."
        >
          <textarea
            id="skill-description"
            rows={4}
            value={form.description}
            onChange={(event) => setField('description', event.target.value)}
            onBlur={() => handleBlur('description')}
            placeholder="Cuéntanos los detalles de esta habilidad..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'skill-description-error' : undefined
            }
          />
        </FormField>

        <div className="modal-footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">
            <Save size={17} aria-hidden="true" />
            {skill ? 'Guardar cambios' : 'Publicar habilidad'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
