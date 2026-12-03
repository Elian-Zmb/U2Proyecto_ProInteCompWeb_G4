import type {
  ProposalDirection,
  ProposalStatus,
  ProposalView,
} from '../../types'
import { ProposalActions } from './ProposalActions'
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
          <span className="summary-label">Ofreces</span>
          <strong>{view.offered?.name ?? 'Habilidad eliminada'}</strong>
        </div>
        <span aria-hidden="true">⇄</span>
        <div>
          <span className="summary-label">Solicitas</span>
          <strong>{view.requested?.name ?? 'Habilidad eliminada'}</strong>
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
