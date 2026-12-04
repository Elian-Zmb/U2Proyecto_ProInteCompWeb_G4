import type { Category, Level, Skill, SkillType } from '../types'

export interface SkillFilters {
  query: string
  category: Category | 'Todas'
  level: Level | 'Todos'
  type: SkillType | 'Todas'
  /** En Explorar se excluyen siempre las habilidades del estudiante actual. */
  excludeOwnerId?: string
}

export function filterSkills(
  skills: Skill[],
  filters: SkillFilters,
  getOwnerName: (ownerId: string) => string,
): Skill[] {
  const search = filters.query.trim().toLocaleLowerCase('es')

  return skills.filter((skill) => {
    if (filters.excludeOwnerId && skill.ownerId === filters.excludeOwnerId) {
      return false
    }

    const ownerName = getOwnerName(skill.ownerId)
    const matchesSearch =
      !search ||
      [skill.name, skill.description, skill.category, ownerName].some((value) =>
        value.toLocaleLowerCase('es').includes(search),
      )

    return (
      matchesSearch &&
      (filters.category === 'Todas' || skill.category === filters.category) &&
      (filters.level === 'Todos' || skill.level === filters.level) &&
      (filters.type === 'Todas' || skill.type === filters.type)
    )
  })
}
