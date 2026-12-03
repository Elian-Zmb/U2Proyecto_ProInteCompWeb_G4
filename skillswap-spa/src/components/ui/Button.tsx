import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'primary'
  | 'ghost'
  | 'danger'
  | 'dangerGhost'
  | 'accept'
  | 'reject'

export type ButtonSize = 'md' | 'sm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  children: ReactNode
}

/** Botón base reutilizado por páginas, tarjetas, formularios y modales. */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const variantClass = variant === 'dangerGhost' ? 'danger-ghost' : variant
  const sizeClass = size === 'sm' ? ' button--sm' : ''

  return (
    <button
      type={type}
      className={`button button--${variantClass}${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
