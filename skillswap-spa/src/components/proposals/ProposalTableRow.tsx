import type {
  ProposalDirection,
  ProposalStatus,
  ProposalView,
} from '../../types'
import { ProposalActions } from './ProposalActions'
import { ProposalContact } from './ProposalContact'
import { StatusBadge } from './StatusBadge'
import { formatDate } from './format'

interface ProposalTableRowProps {
  view: ProposalView
  direction: ProposalDirection
  onStatusChange: (id: string, status: ProposalStatus) => void
}

export function ProposalTableRow({
  view,
  direction,
  onStatusChange,
}: ProposalTableRowProps) {
  const offeredName =
    view.proposal.offeredSkillName ??
    view.offered?.name ??
    'Habilidad eliminada'
  const requestedName =
    view.proposal.requestedSkillName ??
    view.requested?.name ??
    'Habilidad eliminada'

  return (
    <>
      <tr>
        <td>
          <strong>{offeredName}</strong>
          {view.offered && <small>{view.offered.category}</small>}
        </td>
        <td>
          <strong>{requestedName}</strong>
          {view.requested && <small>{view.requested.category}</small>}
        </td>
        <td>{view.counterpart?.name ?? 'Estudiante'}</td>
        <td className="message-cell">{view.proposal.message}</td>
        <td>
          <StatusBadge status={view.proposal.status} />
        </td>
        <td className="date-cell">{formatDate(view.proposal.createdAt)}</td>
        <td>
          <ProposalActions
            view={view}
            direction={direction}
            onStatusChange={onStatusChange}
          />
        </td>
      </tr>
      {view.proposal.status === 'Aceptada' && view.counterpart && (
        <tr className="proposal-contact-row">
          <td colSpan={7}>
            <ProposalContact view={view} />
          </td>
        </tr>
      )}
    </>
  )
}
