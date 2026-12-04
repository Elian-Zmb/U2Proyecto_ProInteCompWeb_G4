import { describe, expect, it } from 'vitest'
import type { Skill } from '../types'
import { filterSkills } from './filterSkills'

const skills: Skill[] = [
  {
    id: 'sk-1',
    ownerId: 'u1',
    name: 'React con TypeScript',
    category: 'Programación',
    level: 'Intermedio',
    type: 'Ofrecida',
    description: 'Componentes, hooks y tipado para aplicaciones web.',
    createdAt: '2026-10-12T09:00:00',
  },
  {
    id: 'sk-2',
    ownerId: 'u2',
    name: 'Figma para prototipos',
    category: 'Diseño Gráfico',
    level: 'Básico',
    type: 'Ofrecida',
    description: 'Diseño de pantallas y prototipos interactivos.',
    createdAt: '2026-10-13T09:00:00',
  },
  {
    id: 'sk-3',
    ownerId: 'u1',
    name: 'SQL avanzado',
    category: 'Bases de Datos',
    level: 'Avanzado',
    type: 'Solicitada',
    description: 'Busco apoyo con consultas complejas y optimización.',
    createdAt: '2026-10-14T09:00:00',
  },
]

const owners: Record<string, string> = {
  u1: 'Ana Valencia',
  u2: 'Luis Cañizares',
}

const getOwnerName = (ownerId: string) => owners[ownerId] ?? ''

describe('filterSkills', () => {
  it('filtra por texto en nombre, descripción, categoría o estudiante', () => {
    const byName = filterSkills(
      skills,
      { query: 'react', category: 'Todas', level: 'Todos', type: 'Todas' },
      getOwnerName,
    )
    const byOwner = filterSkills(
      skills,
      { query: 'Luis', category: 'Todas', level: 'Todos', type: 'Todas' },
      getOwnerName,
    )

    expect(byName.map((skill) => skill.id)).toEqual(['sk-1'])
    expect(byOwner.map((skill) => skill.id)).toEqual(['sk-2'])
  })

  it('aplica filtros por categoría, nivel y tipo', () => {
    const byCategory = filterSkills(
      skills,
      { query: '', category: 'Diseño Gráfico', level: 'Todos', type: 'Todas' },
      getOwnerName,
    )
    const byLevel = filterSkills(
      skills,
      { query: '', category: 'Todas', level: 'Avanzado', type: 'Todas' },
      getOwnerName,
    )
    const byType = filterSkills(
      skills,
      { query: '', category: 'Todas', level: 'Todos', type: 'Solicitada' },
      getOwnerName,
    )

    expect(byCategory.map((skill) => skill.id)).toEqual(['sk-2'])
    expect(byLevel.map((skill) => skill.id)).toEqual(['sk-3'])
    expect(byType.map((skill) => skill.id)).toEqual(['sk-3'])
  })

  it('combina filtros y devuelve vacío cuando no hay coincidencias', () => {
    const combined = filterSkills(
      skills,
      {
        query: 'Ana',
        category: 'Programación',
        level: 'Intermedio',
        type: 'Ofrecida',
      },
      getOwnerName,
    )
    const empty = filterSkills(
      skills,
      { query: 'Python', category: 'Todas', level: 'Todos', type: 'Todas' },
      getOwnerName,
    )

    expect(combined.map((skill) => skill.id)).toEqual(['sk-1'])
    expect(empty).toEqual([])
  })

  it('excluye siempre las habilidades del estudiante actual', () => {
    const result = filterSkills(
      skills,
      {
        query: '',
        category: 'Todas',
        level: 'Todos',
        type: 'Todas',
        excludeOwnerId: 'u1',
      },
      getOwnerName,
    )

    expect(result.map((skill) => skill.id)).toEqual(['sk-2'])
  })

  it('combina la exclusión con búsqueda y filtros de tipo', () => {
    const otherOffered = filterSkills(
      skills,
      {
        query: 'React',
        category: 'Programación',
        level: 'Intermedio',
        type: 'Ofrecida',
        excludeOwnerId: 'u2',
      },
      getOwnerName,
    )
    const ownRequestedExcluded = filterSkills(
      skills,
      {
        query: '',
        category: 'Bases de Datos',
        level: 'Todos',
        type: 'Solicitada',
        excludeOwnerId: 'u1',
      },
      getOwnerName,
    )

    expect(otherOffered.map((skill) => skill.id)).toEqual(['sk-1'])
    expect(ownRequestedExcluded).toEqual([])
  })
})
