import type { ReactNode } from 'react'

interface PageHeaderProps {
  id: string
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

/** Encabezado común de las cuatro vistas. */
export function PageHeader({
  id,
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <header className="page-header">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1 id={id}>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </header>
  )
}
