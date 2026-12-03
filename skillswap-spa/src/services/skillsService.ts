import { CURRENT_STUDENT_ID, initialSkills } from '../data/seed'
import type { Skill, SkillDraft } from '../types'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function makeSkillId(): string {
  return `sk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

/** Devuelve todas las habilidades. Si no hay datos guardados, usa el seed. */
export async function getAll(): Promise<Skill[]> {
  return getItem<Skill[]>(STORAGE_KEYS.skills, clone(initialSkills))
}

/** Crea una habilidad del estudiante actual y la persiste. */
export async function create(draft: SkillDraft): Promise<Skill> {
  const skills = await getAll()
  const skill: Skill = {
    ...draft,
    id: makeSkillId(),
    ownerId: CURRENT_STUDENT_ID,
    createdAt: new Date().toISOString(),
  }

  setItem(STORAGE_KEYS.skills, [skill, ...skills])
  return skill
}

/** Actualiza una habilidad existente. Devuelve null si no existe. */
export async function update(
  id: string,
  draft: SkillDraft,
): Promise<Skill | null> {
  const skills = await getAll()
  const existing = skills.find((skill) => skill.id === id)
  if (!existing) return null

  const updated: Skill = { ...existing, ...draft }
  setItem(
    STORAGE_KEYS.skills,
    skills.map((skill) => (skill.id === id ? updated : skill)),
  )
  return updated
}

/** Elimina una habilidad. Devuelve true si existía. */
export async function remove(id: string): Promise<boolean> {
  const skills = await getAll()
  const nextSkills = skills.filter((skill) => skill.id !== id)

  if (nextSkills.length === skills.length) return false

  setItem(STORAGE_KEYS.skills, nextSkills)
  return true
}

/** Restablece las habilidades iniciales y las devuelve. */
export async function reset(): Promise<Skill[]> {
  removeItem(STORAGE_KEYS.skills)
  return getAll()
}
