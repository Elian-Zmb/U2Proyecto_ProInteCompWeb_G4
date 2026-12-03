import { Check, X } from 'lucide-react'
import type { ProposalDirection, ProposalStatus, ProposalView } from '../../types'
import { Button } from '../ui/Button'

interface ProposalActionsProps {
  view: ProposalView
  direction: ProposalDirection
  onStatusChange: (id: string, status: ProposalStatus) => void
}

/** Solo las propuestas recibidas y pendientes pueden cambiar de estado. */
export function ProposalActions({
  view,
  direction,
  onStatusChange,
}: ProposalActionsProps) {
  if (direction !== 'Recibidas' || view.proposal.status !== 'Pendiente') {
    return <span className="table-muted">—</span>
  }

  return (
    <div className="proposal-actions">
      <Button
        variant="accept"
        size="sm"
        onClick={() => onStatusChange(view.proposal.id, 'Aceptada')}
        aria-label={`Aceptar propuesta de ${view.counterpart?.name ?? 'estudiante'}`}
      >
        <Check size={15} aria-hidden="true" /> Aceptar
      </Button>
      <Button
        variant="reject"
        size="sm"
        onClick={() => onStatusChange(view.proposal.id, 'Rechazada')}
        aria-label={`Rechazar propuesta de ${view.counterpart?.name ?? 'estudiante'}`}
      >
        <X size={15} aria-hidden="true" /> Rechazar
      </Button>
    </div>
  )
}
