import { useState, type FormEvent } from 'react'
import { Send, Star } from 'lucide-react'
import type { LearningSession, ReviewDraft } from '../../types'
import {
  MAX_REVIEW_COMMENT_LENGTH,
  validateReviewForm,
  type ReviewFormErrors,
} from '../../utils/validation'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Modal } from '../ui/Modal'

interface ReviewFormModalProps {
  isOpen: boolean
  session: LearningSession | null
  counterpartName: string
  onClose: () => void
  onSave: (draft: ReviewDraft) => Promise<boolean>
}

export function ReviewFormModal({
  isOpen,
  session,
  counterpartName,
  onClose,
  onSave,
}: ReviewFormModalProps) {
  // La página remonta el modal al abrirlo, por lo que el formulario inicia limpio.
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<ReviewFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateReviewForm({
      rating: rating === 0 ? '' : rating,
      comment,
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (!session) return

    setIsSubmitting(true)
    try {
      const success = await onSave({
        sessionId: session.id,
        rating,
        comment: comment.trim() || undefined,
      })
      if (success) onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title="Evaluar participante"
      description={`Comparte tu experiencia con ${counterpartName} en esta sesión completada.`}
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <span className="review-label" id="review-rating-label">
            Calificación <span className="required-mark">*</span>
          </span>
          <div
            className="review-star-picker"
            role="group"
            aria-labelledby="review-rating-label"
            aria-invalid={Boolean(errors.rating)}
            aria-describedby={
              errors.rating ? 'review-rating-error' : 'review-rating-hint'
            }
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={`review-star-button ${
                  value <= rating ? 'review-star-button--active' : ''
                }`}
                onClick={() => {
                  setRating(value)
                  setErrors((prev) => ({ ...prev, rating: undefined }))
                }}
                aria-label={`${value} de 5 estrellas`}
                aria-pressed={rating === value}
              >
                <Star
                  size={28}
                  fill={value <= rating ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            ))}
            <span className="review-rating-value" aria-live="polite">
              {rating > 0 ? `${rating} de 5` : 'Sin calificación'}
            </span>
          </div>
          {errors.rating ? (
            <p id="review-rating-error" className="field-error" role="alert">
              {errors.rating}
            </p>
          ) : (
            <p id="review-rating-hint" className="field-hint">
              Selecciona de 1 a 5 estrellas (RNF04).
            </p>
          )}
        </div>

        <FormField
          id="review-comment"
          label="Comentario (opcional)"
          error={errors.comment}
          hint={`Máximo ${MAX_REVIEW_COMMENT_LENGTH} caracteres. ${comment.trim().length}/${MAX_REVIEW_COMMENT_LENGTH}`}
        >
          <textarea
            id="review-comment"
            rows={4}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value)
              setErrors((prev) => ({ ...prev, comment: undefined }))
            }}
            maxLength={MAX_REVIEW_COMMENT_LENGTH}
            placeholder="¿Cómo fue la sesión? ¿Qué aprendiste?"
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={
              errors.comment ? 'review-comment-error' : undefined
            }
          />
        </FormField>

        <div className="modal-footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting || !session}>
            <Send size={17} aria-hidden="true" /> Enviar evaluación
          </Button>
        </div>
      </form>
    </Modal>
  )
}
