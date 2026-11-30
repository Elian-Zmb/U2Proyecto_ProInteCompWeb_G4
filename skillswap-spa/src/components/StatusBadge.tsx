import { Check, Clock3, X } from 'lucide-react'
import type { ProposalStatus } from '../types'

const STATUS_ICONS = {
  Pendiente: Clock3,
  Aceptada: Check,
  Rechazada: X,
} as const

export function StatusBadge({ status }: { status: ProposalStatus }) {
  const Icon = STATUS_ICONS[status]
  return (
    <span className={`status-badge status-badge--${status.toLowerCase()}`}>
      <Icon size={14} aria-hidden="true" />
      {status}
    </span>
  )
}
