import type {
  Category,
  Level,
  ProfileDraft,
  RegisterDraft,
  SkillDraft,
  SkillType,
} from '../types'

export type SkillFormValues = Omit<SkillDraft, 'category' | 'level'> & {
  category: Category | ''
  level: Level | ''
}

export type SkillFormErrors = Partial<Record<keyof SkillFormValues, string>>

export interface ProposalFormValues {
  skillId: string
  message: string
}

export type ProposalFormErrors = Partial<
  Record<keyof ProposalFormValues, string>
>

export type ProfileFormValues = Omit<ProfileDraft, 'interests'> & {
  interests: string
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>

export interface LoginFormValues {
  email: string
  password: string
}

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>

export type RegisterFormValues = RegisterDraft & {
  confirmPassword: string
}

export type RegisterFormErrors = Partial<
  Record<keyof RegisterFormValues, string>
>

export interface PasswordFormValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type PasswordFormErrors = Partial<Record<keyof PasswordFormValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const WHATSAPP_ALLOWED_PATTERN = /^[\d\s()+-]+$/

/** Valida un WhatsApp de 10 a 15 dígitos permitiendo espacios, `+` y guiones. */
export function isValidWhatsapp(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed || !WHATSAPP_ALLOWED_PATTERN.test(trimmed)) return false

  const digits = trimmed.replace(/[\s()+-]/g, '')
  return /^\d{10,15}$/.test(digits)
}

export function validateSkillForm(values: SkillFormValues): SkillFormErrors {
  const errors: SkillFormErrors = {}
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

export function validateProposalForm(
  values: ProposalFormValues,
  selectionError = 'Selecciona una habilidad para el intercambio.',
): ProposalFormErrors {
  const errors: ProposalFormErrors = {}

  if (!values.skillId) errors.skillId = selectionError
  if (!values.message.trim())
    errors.message = 'Escribe un mensaje o tu disponibilidad.'
  else if (values.message.trim().length < 10)
    errors.message = 'El mensaje debe tener al menos 10 caracteres.'

  return errors
}

export function validateProfileForm(
  values: ProfileFormValues,
): ProfileFormErrors {
  const errors: ProfileFormErrors = {}

  if (!values.name.trim()) errors.name = 'El nombre es obligatorio.'
  if (!values.email.trim())
    errors.email = 'El correo institucional es obligatorio.'
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Ingresa un correo válido, por ejemplo nombre@espe.edu.ec.'
  if (!values.whatsapp.trim())
    errors.whatsapp = 'El número de WhatsApp es obligatorio.'
  else if (!isValidWhatsapp(values.whatsapp))
    errors.whatsapp = 'Ingresa un WhatsApp válido de 10 a 15 dígitos.'
  if (!values.career.trim()) errors.career = 'La carrera es obligatoria.'
  if (!values.description.trim())
    errors.description = 'La descripción es obligatoria.'
  else if (values.description.trim().length < 15)
    errors.description = 'La descripción debe tener al menos 15 caracteres.'

  return errors
}

export function validateRegisterForm(
  values: RegisterFormValues,
  emailExists?: (email: string) => boolean,
): RegisterFormErrors {
  const errors: RegisterFormErrors = {}
  const name = values.name.trim()
  const career = values.career.trim()
  const email = values.email.trim()

  if (!name) errors.name = 'El nombre es obligatorio.'
  else if (name.length < 3)
    errors.name = 'El nombre debe tener al menos 3 caracteres.'

  if (!career) errors.career = 'La carrera es obligatoria.'
  else if (career.length < 3)
    errors.career = 'La carrera debe tener al menos 3 caracteres.'

  if (!email) errors.email = 'El correo institucional es obligatorio.'
  else if (!EMAIL_PATTERN.test(email))
    errors.email = 'Ingresa un correo válido, por ejemplo nombre@espe.edu.ec.'
  else if (emailExists?.(email))
    errors.email = 'Ya existe una cuenta registrada con este correo.'

  if (!values.whatsapp.trim())
    errors.whatsapp = 'El número de WhatsApp es obligatorio.'
  else if (!isValidWhatsapp(values.whatsapp))
    errors.whatsapp = 'Ingresa un WhatsApp válido de 10 a 15 dígitos.'

  if (!values.password.trim())
    errors.password = 'La contraseña es obligatoria.'
  else if (values.password.length < 6)
    errors.password = 'La contraseña debe tener al menos 6 caracteres.'

  if (!values.confirmPassword.trim())
    errors.confirmPassword = 'Confirma tu contraseña.'
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = 'Las contraseñas no coinciden.'

  return errors
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {}
  const email = values.email.trim()

  if (!email) errors.email = 'El correo institucional es obligatorio.'
  else if (!EMAIL_PATTERN.test(email))
    errors.email = 'Ingresa un correo válido, por ejemplo nombre@espe.edu.ec.'

  if (!values.password.trim())
    errors.password = 'La contraseña es obligatoria.'

  return errors
}

export function validatePasswordForm(
  values: PasswordFormValues,
): PasswordFormErrors {
  const errors: PasswordFormErrors = {}

  if (!values.currentPassword.trim())
    errors.currentPassword = 'Ingresa tu contraseña actual.'

  if (!values.newPassword.trim())
    errors.newPassword = 'Ingresa una nueva contraseña.'
  else if (values.newPassword.length < 6)
    errors.newPassword = 'La nueva contraseña debe tener al menos 6 caracteres.'
  else if (
    values.currentPassword &&
    values.newPassword === values.currentPassword
  )
    errors.newPassword = 'La nueva contraseña debe ser distinta a la actual.'

  if (!values.confirmPassword.trim())
    errors.confirmPassword = 'Confirma la nueva contraseña.'
  else if (values.confirmPassword !== values.newPassword)
    errors.confirmPassword = 'Las contraseñas no coinciden.'

  return errors
}

export type { SkillType }
