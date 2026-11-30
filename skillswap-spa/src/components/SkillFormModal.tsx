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
} from '../types'
import { FormField } from './FormField'
import { Modal } from './Modal'

type FormState = Omit<SkillDraft, 'category' | 'level'> & {
  category: Category | ''
  level: Level | ''
}

type FormErrors = Partial<Record<keyof FormState, string>>

interface SkillFormModalProps {
  open: boolean
  skill: Skill | null
  defaultType: SkillType
  onClose: () => void
  onSave: (draft: SkillDraft) => void
}

function emptyForm(defaultType: SkillType): FormState {
  return {
    name: '',
    category: '',
    level: '',
    type: defaultType,
    description: '',
  }
}

function formFromSkill(skill: Skill): FormState {
  return {
    name: skill.name,
    category: skill.category,
    level: skill.level,
    type: skill.type,
    description: skill.description,
  }
}

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {}
  const name = values.name.trim()
  const description = values.description.trim()

  if (!name) errors.name = 'El nombre de la habilidad es obligatorio.'
  else if (name.length < 3)
    errors.name = 'El nombre debe tener al menos 3 caracteres.'

  if (!values.category) errors.category = 'Selecciona una categoría.'
  if (!values.level) errors.level = 'Selecciona un nivel.'
  if (!values.type) errors.type = 'Selecciona el tipo de habilidad.'

  if (!description) errors.description = 'La descripción es obligatoria.'
  else if (description.length < 15)
    errors.description = 'La descripción debe tener al menos 15 caracteres.'

  return errors
}

export function SkillFormModal({
  open,
  skill,
  defaultType,
  onClose,
  onSave,
}: SkillFormModalProps) {
  // El componente se remonta al abrirse (clave en la página), por lo que el
  // estado inicial siempre corresponde a la habilidad que se está editando.
  const [form, setForm] = useState<FormState>(() =>
    skill ? formFromSkill(skill) : emptyForm(defaultType),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleBlur = (field: keyof FormState) => {
    setErrors((prev) => ({ ...prev, [field]: validate(form)[field] }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(form)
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
      open={open}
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
              onChange={(event) => setField('type', event.target.value as SkillType)}
              aria-invalid={Boolean(errors.type)}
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
              onChange={(event) => setField('category', event.target.value as Category | '')}
              onBlur={() => handleBlur('category')}
              aria-invalid={Boolean(errors.category)}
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
          />
        </FormField>

        <div className="modal-footer">
          <button type="button" className="button button--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="button button--primary">
            <Save size={17} aria-hidden="true" />
            {skill ? 'Guardar cambios' : 'Publicar habilidad'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
