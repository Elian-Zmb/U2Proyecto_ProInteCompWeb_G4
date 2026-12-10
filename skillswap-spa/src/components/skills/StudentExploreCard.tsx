import { ArrowLeftRight, BookOpen, GraduationCap } from 'lucide-react'
import { useSkillSwap } from '../../context/useSkillSwap'
import type { Skill } from '../../types'
import type { StudentSkillGroup } from '../../utils/groupSkillsByStudent'
import { getStudentRating } from '../../utils/reputation'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { RatingStars } from '../ui/RatingStars'

interface StudentExploreCardProps {
  group: StudentSkillGroup
  onPropose: (skill: Skill) => void
}

interface StudentSkillItemProps {
  skill: Skill
  actionLabel: string
  onPropose: (skill: Skill) => void
}

function StudentSkillItem({
  skill,
  actionLabel,
  onPropose,
}: StudentSkillItemProps) {
  return (
    <li className="student-skill-item">
      <h4 id={`skill-${skill.id}-name`} className="student-skill-name">
        {skill.name}
      </h4>
      <div className="pill-row">
        <Badge label={skill.category} variant="primary" />
        <Badge label={`Nivel ${skill.level}`} variant="neutral" />
      </div>
      <p className="student-skill-description">{skill.description}</p>
      <Button
        size="sm"
        variant={skill.type === 'Ofrecida' ? 'primary' : 'accept'}
        onClick={() => onPropose(skill)}
        aria-describedby={`skill-${skill.id}-name`}
      >
        {actionLabel}
      </Button>
    </li>
  )
}

/**
 * Tarjeta única por estudiante en Explorar: reúne sus habilidades ofrecidas
 * y solicitadas, respetando los filtros aplicados antes de agrupar.
 */
export function StudentExploreCard({
  group,
  onPropose,
}: StudentExploreCardProps) {
  const { reviews } = useSkillSwap()
  const { student, offered, requested } = group
  const rating = getStudentRating(reviews, student.id)

  return (
    <article
      className="student-explore-card card"
      aria-labelledby={`student-${student.id}-name`}
    >
      <header className="student-explore-head">
        <Avatar name={student.name} color={student.avatarColor} />
        <div>
          <h2
            id={`student-${student.id}-name`}
            className="student-explore-name"
          >
            {student.name}
          </h2>
          <p className="student-explore-career">
            <GraduationCap size={14} aria-hidden="true" />
            {student.career}
          </p>
          {rating && (
            <RatingStars
              average={rating.average}
              count={rating.count}
              className="student-explore-rating"
            />
          )}
        </div>
      </header>

      <section
        className="student-explore-section"
        aria-labelledby={`student-${student.id}-offers`}
      >
        <h3
          id={`student-${student.id}-offers`}
          className="student-section-title"
        >
          <ArrowLeftRight size={15} aria-hidden="true" /> Ofrece
        </h3>
        {offered.length > 0 ? (
          <ul className="student-skill-list">
            {offered.map((skill) => (
              <StudentSkillItem
                key={skill.id}
                skill={skill}
                actionLabel="Proponer intercambio"
                onPropose={onPropose}
              />
            ))}
          </ul>
        ) : (
          <p className="student-section-empty">
            Sin habilidades ofrecidas que coincidan con los filtros.
          </p>
        )}
      </section>

      <section
        className="student-explore-section"
        aria-labelledby={`student-${student.id}-requests`}
      >
        <h3
          id={`student-${student.id}-requests`}
          className="student-section-title"
        >
          <BookOpen size={15} aria-hidden="true" /> Necesita / Solicita
        </h3>
        {requested.length > 0 ? (
          <ul className="student-skill-list">
            {requested.map((skill) => (
              <StudentSkillItem
                key={skill.id}
                skill={skill}
                actionLabel="Ofrecer enseñanza"
                onPropose={onPropose}
              />
            ))}
          </ul>
        ) : (
          <p className="student-section-empty">
            Sin habilidades solicitadas que coincidan con los filtros.
          </p>
        )}
      </section>
    </article>
  )
}
