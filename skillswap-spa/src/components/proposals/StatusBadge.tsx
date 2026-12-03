import { Check, Clock3, X } from 'lucide-react'
import type { BadgeVariant } from '../ui/Badge'
import { Badge } from '../ui/Badge'
import type { ProposalStatus } from '../../types'

const STATUS_CONFIG = {
  Pendiente: { variant: 'warning' as BadgeVariant, icon: Clock3 },
  Aceptada: { variant: 'success' as BadgeVariant, icon: Check },
  Rechazada: { variant: 'danger' as BadgeVariant, icon: X },
} as const

/** Estado de una propuesta usando el Badge base de la UI. */
export function StatusBadge({ status }: { status: ProposalStatus }) {
  const { variant, icon: Icon } = STATUS_CONFIG[status]
  return (
    <Badge
      label={status}
      variant={variant}
      icon={<Icon size={14} aria-hidden="true" />}
    />
  )
}
