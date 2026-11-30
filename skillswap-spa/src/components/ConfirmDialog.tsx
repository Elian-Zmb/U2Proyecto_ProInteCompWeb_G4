import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  onClose: () => void
  onConfirm: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Eliminar',
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onClose} size="md">
      <div className="confirm-body">
        <span className="confirm-icon" aria-hidden="true">
          <AlertTriangle size={24} />
        </span>
        <p>{message}</p>
      </div>
      <div className="modal-footer">
        <button type="button" className="button button--ghost" onClick={onClose}>
          Cancelar
        </button>
        <button
          type="button"
          className="button button--danger"
          data-autofocus
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
