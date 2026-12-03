import {
  ArrowLeftRight,
  CalendarDays,
  Pencil,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { Skill, Student } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

interface SkillCardProps {
  skill: Skill
  owner: Student
  mode?: 'explore' | 'manage'
  isOwn?: boolean
  onPropose?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

/** Misma tarjeta en dos contextos: explorar (proponer) y gestión (editar/borrar). */
export function SkillCard({
  skill,
  owner,
  mode = 'explore',
  isOwn = false,
  onPropose,
  onEdit,
  onDelete,
}: SkillCardProps) {
  return (
    <article className="skill-card card" aria-labelledby={`skill-${skill.id}`}>
      <div className="skill-card-top">
        <Badge
          label={skill.type}
          variant={skill.type === 'Ofrecida' ? 'success' : 'primary'}
          icon={<ArrowLeftRight size={13} aria-hidden="true" />}
        />
        {isOwn && <Badge label="Tu habilidad" variant="neutral" />}
      </div>

      <h3 id={`skill-${skill.id}`} className="skill-card-title">
        {skill.name}
      </h3>

      <div className="pill-row">
        <Badge label={skill.category} variant="primary" />
        <Badge label={`Nivel ${skill.level}`} variant="neutral" />
      </div>

      <p className="skill-card-description">{skill.description}</p>

      <div className="skill-card-owner">
        <Avatar name={owner.name} color={owner.avatarColor} size="xs" />
        <span className="owner-info">
          <strong>{owner.name}</strong>
          <small>
            <UserRound size={12} aria-hidden="true" /> {owner.career}
          </small>
        </span>
      </div>

      <div className="skill-card-footer">
        <span className="card-date">
          <CalendarDays size={14} aria-hidden="true" />
          {new Date(skill.createdAt).toLocaleDateString('es-EC', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </span>
        {mode === 'explore' && !isOwn && (
          <Button size="sm" onClick={onPropose}>
            Proponer intercambio
          </Button>
        )}
        {mode === 'manage' && (
          <div className="card-actions">
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              aria-label={`Editar ${skill.name}`}
            >
              <Pencil size={15} aria-hidden="true" /> Editar
            </Button>
            <Button
              variant="dangerGhost"
              size="sm"
              onClick={onDelete}
              aria-label={`Eliminar ${skill.name}`}
            >
              <Trash2 size={15} aria-hidden="true" /> Eliminar
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}
