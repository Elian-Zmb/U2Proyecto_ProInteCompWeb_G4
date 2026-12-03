import type { ReactNode } from 'react'

export type BadgeVariant =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'

interface BadgeProps {
  label: string
  variant?: BadgeVariant
  icon?: ReactNode
  className?: string
}

/** Etiqueta semántica reutilizada en habilidades, estados e intereses. */
export function Badge({
  label,
  variant = 'neutral',
  icon,
  className = '',
}: BadgeProps) {
  return (
    <span className={`badge badge--${variant} ${className}`.trim()}>
      {icon}
      {label}
    </span>
  )
}
