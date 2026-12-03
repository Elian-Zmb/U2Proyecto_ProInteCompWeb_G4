import type { ReactNode } from 'react'

interface FormFieldProps {
  id: string
  label: string
  children: ReactNode
  error?: string
  hint?: string
  required?: boolean
  className?: string
}

export function FormField({
  id,
  label,
  children,
  error,
  hint,
  required,
  className = '',
}: FormFieldProps) {
  return (
    <div className={`form-field ${className}`.trim()}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="required-mark" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
