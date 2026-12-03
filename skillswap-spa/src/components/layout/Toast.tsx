import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useSkillSwap } from '../../context/useSkillSwap'

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
} as const

export function Toast() {
  const { toast, dismissToast } = useSkillSwap()

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(dismissToast, 4000)
    return () => window.clearTimeout(timer)
  }, [toast, dismissToast])

  if (!toast) return null

  const Icon = TOAST_ICONS[toast.kind]

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      <div className={`toast toast--${toast.kind}`} role="status">
        <Icon size={20} aria-hidden="true" />
        <span>{toast.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={dismissToast}
          aria-label="Cerrar notificación"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
