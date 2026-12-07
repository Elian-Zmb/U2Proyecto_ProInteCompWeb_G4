/**
 * Utilidades puras para construir enlaces de WhatsApp.
 *
 * El número se normaliza a dígitos (sin `+`, espacios ni guiones) y los
 * teléfonos locales ecuatorianos de 10 dígitos que empiezan en `0` se
 * convierten al formato internacional `593...`.
 */

export interface ProposalWhatsappMessageParams {
  recipientName: string
  offeredSkill: string
  requestedSkill: string
}

export function normalizeWhatsappNumber(phone: string): string {
  const digits = phone.replace(/[\s()+-]/g, '')
  if (digits.length === 10 && digits.startsWith('0')) {
    return `593${digits.slice(1)}`
  }
  return digits
}

export function buildProposalWhatsappMessage({
  recipientName,
  offeredSkill,
  requestedSkill,
}: ProposalWhatsappMessageParams): string {
  return `Hola ${recipientName}, nuestra propuesta en SkillSwap fue aceptada: ${offeredSkill} por ${requestedSkill}. ¿Cuándo coordinamos la sesión?`
}

export function buildWhatsappLink(phone: string, message: string): string {
  const number = normalizeWhatsappNumber(phone)
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function buildProposalWhatsappLink(
  phone: string,
  params: ProposalWhatsappMessageParams,
): string {
  return buildWhatsappLink(phone, buildProposalWhatsappMessage(params))
}
