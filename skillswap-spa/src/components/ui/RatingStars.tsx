import { Star } from 'lucide-react'

interface RatingStarsProps {
  average: number
  count: number
  size?: number
  showValue?: boolean
  className?: string
}

/**
 * Representación visual y accesible de la reputación de un estudiante.
 * Las estrellas se rellenan según el promedio redondeado y el texto anuncia
 * el valor exacto y la cantidad de evaluaciones.
 */
export function RatingStars({
  average,
  count,
  size = 15,
  showValue = true,
  className = '',
}: RatingStarsProps) {
  const rounded = Math.round(average)
  const label = `Calificación promedio ${average.toFixed(1)} de 5 con ${count} ${
    count === 1 ? 'evaluación' : 'evaluaciones'
  }`

  return (
    <span
      className={`rating-summary ${className}`.trim()}
      role="img"
      aria-label={label}
      title={label}
    >
      <span className="rating-stars-icons" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((position) => (
          <Star
            key={position}
            size={size}
            className={
              position <= rounded ? 'rating-star rating-star--filled' : 'rating-star'
            }
            fill={position <= rounded ? 'currentColor' : 'none'}
            strokeWidth={1.8}
          />
        ))}
      </span>
      {showValue && (
        <span className="rating-value">
          {average.toFixed(1)}
          <span className="rating-count">
            {' '}
            ({count} {count === 1 ? 'evaluación' : 'evaluaciones'})
          </span>
        </span>
      )}
    </span>
  )
}
