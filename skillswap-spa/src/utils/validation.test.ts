import { describe, expect, it } from 'vitest'
import {
  validateLoginForm,
  validatePasswordForm,
  validateProfileForm,
  validateProposalForm,
  validateSkillForm,
} from './validation'

describe('validateSkillForm', () => {
  it('reporta campos obligatorios vacíos', () => {
    const errors = validateSkillForm({
      name: '',
      category: '',
      level: '',
      type: 'Ofrecida',
      description: '',
    })

    expect(errors.name).toBe('El nombre de la habilidad es obligatorio.')
    expect(errors.category).toBe('Selecciona una categoría.')
    expect(errors.level).toBe('Selecciona un nivel.')
    expect(errors.description).toBe('La descripción es obligatoria.')
  })

  it('reporta nombre y descripción demasiado cortos', () => {
    const errors = validateSkillForm({
      name: 'UI',
      category: 'Diseño Gráfico',
      level: 'Básico',
      type: 'Ofrecida',
      description: 'Muy corta',
    })

    expect(errors.name).toBe('El nombre debe tener al menos 3 caracteres.')
    expect(errors.description).toBe(
      'La descripción debe tener al menos 15 caracteres.',
    )
  })

  it('acepta un formulario de habilidad válido', () => {
    const errors = validateSkillForm({
      name: 'React con TypeScript',
      category: 'Programación',
      level: 'Intermedio',
      type: 'Ofrecida',
      description: 'Puedo enseñar componentes, hooks y tipado básico.',
    })

    expect(errors).toEqual({})
  })
})

describe('validateProposalForm', () => {
  it('reporta habilidad sin seleccionar y mensaje vacío', () => {
    const errors = validateProposalForm({
      skillId: '',
      message: '',
    })

    expect(errors.skillId).toBe(
      'Selecciona una habilidad para el intercambio.',
    )
    expect(errors.message).toBe('Escribe un mensaje o tu disponibilidad.')
  })

  it('permite personalizar el mensaje de selección según la dirección', () => {
    const errors = validateProposalForm(
      { skillId: '', message: 'Mensaje suficientemente largo.' },
      'Selecciona una habilidad tuya para ofrecer.',
    )

    expect(errors.skillId).toBe(
      'Selecciona una habilidad tuya para ofrecer.',
    )
  })

  it('reporta mensaje demasiado corto', () => {
    const errors = validateProposalForm({
      skillId: 'sk-1',
      message: 'Hola',
    })

    expect(errors.message).toBe('El mensaje debe tener al menos 10 caracteres.')
  })

  it('acepta una propuesta válida', () => {
    const errors = validateProposalForm({
      skillId: 'sk-1',
      message: 'Puedo ayudarte el martes por la tarde.',
    })

    expect(errors).toEqual({})
  })
})

describe('validateProfileForm', () => {
  it('reporta campos obligatorios y correo inválido', () => {
    const errors = validateProfileForm({
      name: '',
      email: 'correo-invalido',
      career: '',
      interests: '',
      description: '',
    })

    expect(errors.name).toBe('El nombre es obligatorio.')
    expect(errors.email).toBe(
      'Ingresa un correo válido, por ejemplo nombre@espe.edu.ec.',
    )
    expect(errors.career).toBe('La carrera es obligatoria.')
    expect(errors.description).toBe('La descripción es obligatoria.')
  })

  it('reporta descripción demasiado corta', () => {
    const errors = validateProfileForm({
      name: 'Ana Valencia',
      email: 'ana@espe.edu.ec',
      career: 'Ingeniería de Sistemas',
      interests: 'React',
      description: 'Muy corta',
    })

    expect(errors.description).toBe(
      'La descripción debe tener al menos 15 caracteres.',
    )
  })

  it('acepta un perfil válido', () => {
    const errors = validateProfileForm({
      name: 'Ana Valencia',
      email: 'ana.valencia@espe.edu.ec',
      career: 'Ingeniería de Sistemas',
      interests: 'React, PostgreSQL',
      description: 'Me gusta aprender y compartir conocimientos con otros.',
    })

    expect(errors).toEqual({})
  })
})

describe('validateLoginForm', () => {
  it('reporta correo y contraseña obligatorios o correo inválido', () => {
    const emptyErrors = validateLoginForm({
      email: '',
      password: '',
    })
    expect(emptyErrors.email).toBe('El correo institucional es obligatorio.')
    expect(emptyErrors.password).toBe('La contraseña es obligatoria.')

    const invalidEmailErrors = validateLoginForm({
      email: 'sin-arroba',
      password: 'espe2026',
    })
    expect(invalidEmailErrors.email).toBe(
      'Ingresa un correo válido, por ejemplo nombre@espe.edu.ec.',
    )
    expect(invalidEmailErrors.password).toBeUndefined()
  })

  it('acepta credenciales con formato válido', () => {
    const errors = validateLoginForm({
      email: 'ana.valencia@espe.edu.ec',
      password: 'espe2026',
    })

    expect(errors).toEqual({})
  })
})

describe('validatePasswordForm', () => {
  it('reporta campos vacíos, contraseña corta, repetida y no coincidente', () => {
    const emptyErrors = validatePasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    expect(emptyErrors.currentPassword).toBe('Ingresa tu contraseña actual.')
    expect(emptyErrors.newPassword).toBe('Ingresa una nueva contraseña.')
    expect(emptyErrors.confirmPassword).toBe('Confirma la nueva contraseña.')

    const shortAndMismatch = validatePasswordForm({
      currentPassword: 'espe2026',
      newPassword: '123',
      confirmPassword: '456',
    })
    expect(shortAndMismatch.newPassword).toBe(
      'La nueva contraseña debe tener al menos 6 caracteres.',
    )
    expect(shortAndMismatch.confirmPassword).toBe(
      'Las contraseñas no coinciden.',
    )

    const samePassword = validatePasswordForm({
      currentPassword: 'espe2026',
      newPassword: 'espe2026',
      confirmPassword: 'espe2026',
    })
    expect(samePassword.newPassword).toBe(
      'La nueva contraseña debe ser distinta a la actual.',
    )
  })

  it('acepta un cambio de contraseña válido', () => {
    const errors = validatePasswordForm({
      currentPassword: 'espe2026',
      newPassword: 'nuevaClave2026',
      confirmPassword: 'nuevaClave2026',
    })

    expect(errors).toEqual({})
  })
})
