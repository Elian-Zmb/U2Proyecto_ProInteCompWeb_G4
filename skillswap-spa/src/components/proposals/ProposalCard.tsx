import type {
  ProposalDirection,
  ProposalStatus,
  ProposalView,
} from '../../types'
import { ProposalActions } from './ProposalActions'
import { ProposalContact } from './ProposalContact'
import { StatusBadge } from './StatusBadge'
import { formatDate } from './format'

interface ProposalCardProps {
  view: ProposalView
  direction: ProposalDirection
  onStatusChange: (id: string, status: ProposalStatus) => void
}

/** Versión móvil de una propuesta: misma información y mismos callbacks. */
export function ProposalCard({
  view,
  direction,
  onStatusChange,
}: ProposalCardProps) {
  const offeredName =
    view.proposal.offeredSkillName ??
    view.offered?.name ??
    'Habilidad eliminada'
  const requestedName =
    view.proposal.requestedSkillName ??
    view.requested?.name ??
    'Habilidad eliminada'

  return (
    <article className="proposal-card card">
      <div className="proposal-card-head">
        <span className="eyebrow">
          {direction === 'Enviadas' ? 'Enviada' : 'Recibida'}
        </span>
        <StatusBadge status={view.proposal.status} />
      </div>
      <div className="exchange-line">
        <div>
          <span className="summary-label">
            {direction === 'Enviadas' ? 'Ofreces' : 'Ofrece'}
          </span>
          <strong>{offeredName}</strong>
        </div>
        <span aria-hidden="true">⇄</span>
        <div>
          <span className="summary-label">
            {direction === 'Enviadas' ? 'Solicitas' : 'Solicita'}
          </span>
          <strong>{requestedName}</strong>
        </div>
      </div>
      <p className="proposal-card-message">{view.proposal.message}</p>
      <div className="proposal-card-meta">
        <span>
          <strong>Estudiante:</strong> {view.counterpart?.name ?? 'Estudiante'}
        </span>
        <span>
          <strong>Fecha:</strong> {formatDate(view.proposal.createdAt)}
        </span>
      </div>
      <ProposalContact view={view} />
      <div className="proposal-card-footer">
        <ProposalActions
          view={view}
          direction={direction}
          onStatusChange={onStatusChange}
        />
      </div>
    </article>
  )
}
