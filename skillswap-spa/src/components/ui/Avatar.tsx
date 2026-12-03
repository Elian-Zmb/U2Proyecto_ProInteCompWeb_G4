interface AvatarProps {
  name: string
  color?: string
  size?: 'xs' | 'sm' | 'xl'
}

/** Iniciales del estudiante; evita repetir el mismo cálculo en cada vista. */
export function Avatar({ name, color, size = 'sm' }: AvatarProps) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <span
      className={`avatar avatar--${size}`}
      style={{ backgroundColor: color ?? '#4f46e5' }}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}
