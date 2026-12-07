import { describe, expect, it } from 'vitest'
import {
  buildProposalWhatsappLink,
  buildProposalWhatsappMessage,
  buildWhatsappLink,
  normalizeWhatsappNumber,
} from './whatsapp'

describe('normalizeWhatsappNumber', () => {
  it('elimina espacios, guiones y el signo +', () => {
    expect(normalizeWhatsappNumber('+593 99 123 4567')).toBe('593991234567')
    expect(normalizeWhatsappNumber('593-991-234-567')).toBe('593991234567')
  })

  it('convierte números locales ecuatorianos de 10 dígitos', () => {
    expect(normalizeWhatsappNumber('0991234567')).toBe('593991234567')
  })

  it('mantiene los números internacionales sin cambios', () => {
    expect(normalizeWhatsappNumber('593991234567')).toBe('593991234567')
  })
})

describe('buildProposalWhatsappMessage', () => {
  it('menciona a la otra persona y las habilidades acordadas', () => {
    const message = buildProposalWhatsappMessage({
      recipientName: 'Luis Cañizares',
      offeredSkill: 'React con TypeScript',
      requestedSkill: 'Diseño UI en Figma',
    })

    expect(message).toContain('Luis Cañizares')
    expect(message).toContain('React con TypeScript')
    expect(message).toContain('Diseño UI en Figma')
    expect(message).toContain('SkillSwap')
  })
})

describe('buildWhatsappLink', () => {
  it('genera el enlace wa.me con el mensaje codificado', () => {
    const message = 'Hola Luis, ¿coordinamos la sesión?'
    const link = buildWhatsappLink('+593 99 123 4567', message)

    expect(link.startsWith('https://wa.me/593991234567?text=')).toBe(true)
    expect(link).toContain(encodeURIComponent(message))
    expect(decodeURIComponent(link.split('?text=')[1] ?? '')).toBe(message)
  })

  it('construye un enlace completo a partir de una propuesta aceptada', () => {
    const link = buildProposalWhatsappLink('0991234567', {
      recipientName: 'María Fernanda Rojas',
      offeredSkill: 'React con TypeScript',
      requestedSkill: 'Ilustración vectorial',
    })

    expect(link.startsWith('https://wa.me/593991234567?text=')).toBe(true)
    const decoded = decodeURIComponent(link.split('?text=')[1] ?? '')
    expect(decoded).toContain('María Fernanda Rojas')
    expect(decoded).toContain('React con TypeScript')
    expect(decoded).toContain('Ilustración vectorial')
  })
})
