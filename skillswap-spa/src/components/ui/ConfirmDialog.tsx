import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  onClose: () => void
  onConfirm: () => void
  confirmLabel?: string
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  onClose,
  onConfirm,
  confirmLabel = 'Eliminar',
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onClose}>
      <div className="confirm-body">
        <span className="confirm-icon" aria-hidden="true">
          <AlertTriangle size={24} />
        </span>
        <p>{message}</p>
      </div>
      <div className="modal-footer">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="danger" data-autofocus onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
