import {
  ArrowLeftRight,
  CalendarDays,
  Pencil,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { Skill, Student } from '../types'

interface SkillCardProps {
  skill: Skill
  owner: Student
  mode?: 'explore' | 'manage'
  isOwn?: boolean
  onPropose?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export function SkillCard({
  skill,
  owner,
  mode = 'explore',
  isOwn = false,
  onPropose,
  onEdit,
  onDelete,
}: SkillCardProps) {
  const initials = owner.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <article className="skill-card card" aria-labelledby={`skill-${skill.id}`}>
      <div className="skill-card-top">
        <span
          className={`type-badge type-badge--${skill.type.toLowerCase()}`}
        >
          <ArrowLeftRight size={13} aria-hidden="true" />
          {skill.type}
        </span>
        {isOwn && <span className="own-badge">Tu habilidad</span>}
      </div>

      <h3 id={`skill-${skill.id}`} className="skill-card-title">
        {skill.name}
      </h3>

      <div className="pill-row">
        <span className="pill">{skill.category}</span>
        <span className="pill pill--level">Nivel {skill.level}</span>
      </div>

      <p className="skill-card-description">{skill.description}</p>

      <div className="skill-card-owner">
        <span
          className="avatar avatar--xs"
          style={{ backgroundColor: owner.avatarColor }}
          aria-hidden="true"
        >
          {initials}
        </span>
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
          <button type="button" className="button button--primary button--sm" onClick={onPropose}>
            Proponer intercambio
          </button>
        )}
        {mode === 'manage' && (
          <div className="card-actions">
            <button
              type="button"
              className="button button--ghost button--sm"
              onClick={onEdit}
              aria-label={`Editar ${skill.name}`}
            >
              <Pencil size={15} aria-hidden="true" /> Editar
            </button>
            <button
              type="button"
              className="button button--danger-ghost button--sm"
              onClick={onDelete}
              aria-label={`Eliminar ${skill.name}`}
            >
              <Trash2 size={15} aria-hidden="true" /> Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
