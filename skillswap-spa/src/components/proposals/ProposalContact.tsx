import { CalendarCheck, CalendarPlus, Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSkillSwap } from '../../context/useSkillSwap'
import type { ProposalView } from '../../types'
import { isValidWhatsapp } from '../../utils/validation'
import { buildProposalWhatsappLink } from '../../utils/whatsapp'

interface ProposalContactProps {
  view: ProposalView
}

/**
 * Datos de contacto de la contraparte. Solo se muestran cuando la propuesta
 * fue aceptada; en estados Pendiente o Rechazada el componente no renderiza.
 */
export function ProposalContact({ view }: ProposalContactProps) {
  const { sessions } = useSkillSwap()

  if (view.proposal.status !== 'Aceptada' || !view.counterpart) return null

  const activeSession = sessions.find(
    (session) =>
      session.proposalId === view.proposal.id && session.status !== 'Cancelada',
  )

  const counterpart = view.counterpart
  const offeredSkill =
    view.proposal.offeredSkillName ??
    view.offered?.name ??
    'la habilidad ofrecida'
  const requestedSkill =
    view.proposal.requestedSkillName ??
    view.requested?.name ??
    'la habilidad solicitada'

  const whatsappLink = isValidWhatsapp(counterpart.whatsapp)
    ? buildProposalWhatsappLink(counterpart.whatsapp, {
        recipientName: counterpart.name,
        offeredSkill,
        requestedSkill,
      })
    : null

  return (
    <div className="proposal-contact">
      <p className="proposal-contact-title">
        <MessageCircle size={15} aria-hidden="true" /> Contacto directo con{' '}
        {counterpart.name}
      </p>
      <div className="proposal-contact-links">
        <a className="proposal-contact-mail" href={`mailto:${counterpart.email}`}>
          <Mail size={14} aria-hidden="true" /> {counterpart.email}
        </a>
        {whatsappLink && (
          <a
            className="button button--whatsapp button--sm"
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={15} aria-hidden="true" /> Contactar por WhatsApp
          </a>
        )}
        <Link
          to="/sesiones"
          className="button button--primary button--sm proposal-session-link"
        >
          {activeSession ? (
            <>
              <CalendarCheck size={15} aria-hidden="true" /> Ver sesión
            </>
          ) : (
            <>
              <CalendarPlus size={15} aria-hidden="true" /> Programar sesión
            </>
          )}
        </Link>
      </div>
    </div>
  )
}
