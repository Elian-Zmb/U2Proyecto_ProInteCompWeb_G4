import type { Skill, Student } from '../types'

export interface StudentSkillGroup {
  student: Student
  offered: Skill[]
  requested: Skill[]
}

/**
 * Agrupa las habilidades ya filtradas por estudiante para que Explorar
 * muestre una sola tarjeta por persona, con sus temas ofrecidos y solicitados.
 */
export function groupSkillsByStudent(
  skills: Skill[],
  getStudent: (id: string) => Student | undefined,
): StudentSkillGroup[] {
  const groups = new Map<string, StudentSkillGroup>()

  for (const skill of skills) {
    const student = getStudent(skill.ownerId)
    if (!student) continue

    const group = groups.get(student.id) ?? {
      student,
      offered: [],
      requested: [],
    }

    if (skill.type === 'Ofrecida') group.offered.push(skill)
    else group.requested.push(skill)

    groups.set(student.id, group)
  }

  return [...groups.values()]
}
