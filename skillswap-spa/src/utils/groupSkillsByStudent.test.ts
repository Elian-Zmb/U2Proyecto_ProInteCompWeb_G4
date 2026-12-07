import { describe, expect, it } from 'vitest'
import type { Skill, Student } from '../types'
import { groupSkillsByStudent } from './groupSkillsByStudent'

const ana: Student = {
  id: 'ana',
  name: 'Ana Valencia',
  email: 'ana@espe.edu.ec',
  password: 'espe2026',
  career: 'Ingeniería de Sistemas',
  interests: ['React'],
  description: 'Estudiante de sistemas.',
  avatarColor: '#4f46e5',
  whatsapp: '593991234567',
}

const luis: Student = {
  id: 'luis',
  name: 'Luis Cañizares',
  email: 'luis@espe.edu.ec',
  password: 'espe2026',
  career: 'Ingeniería de Sistemas',
  interests: ['Figma'],
  description: 'Diseñador de interfaces.',
  avatarColor: '#0ea5e9',
  whatsapp: '593987654321',
}

const students = [ana, luis]
const getStudent = (id: string) => students.find((item) => item.id === id)

function makeSkill(
  id: string,
  ownerId: string,
  type: Skill['type'],
): Skill {
  return {
    id,
    ownerId,
    name: `Habilidad ${id}`,
    category: 'Programación',
    level: 'Intermedio',
    type,
    description: 'Descripción de prueba.',
    createdAt: '2026-10-12T09:00:00',
  }
}

describe('groupSkillsByStudent', () => {
  it('agrupa por estudiante y separa ofrecidas y solicitadas', () => {
    const groups = groupSkillsByStudent(
      [
        makeSkill('a1', 'ana', 'Ofrecida'),
        makeSkill('a2', 'ana', 'Solicitada'),
        makeSkill('l1', 'luis', 'Ofrecida'),
      ],
      getStudent,
    )

    expect(groups).toHaveLength(2)

    const anaGroup = groups.find((group) => group.student.id === 'ana')
    const luisGroup = groups.find((group) => group.student.id === 'luis')

    expect(anaGroup?.offered.map((skill) => skill.id)).toEqual(['a1'])
    expect(anaGroup?.requested.map((skill) => skill.id)).toEqual(['a2'])
    expect(luisGroup?.offered.map((skill) => skill.id)).toEqual(['l1'])
    expect(luisGroup?.requested).toEqual([])
  })

  it('descarta habilidades de estudiantes desconocidos', () => {
    const groups = groupSkillsByStudent(
      [
        makeSkill('a1', 'ana', 'Ofrecida'),
        makeSkill('x1', 'desconocido', 'Ofrecida'),
      ],
      getStudent,
    )

    expect(groups).toHaveLength(1)
    expect(groups[0]?.student.id).toBe('ana')
  })
})
