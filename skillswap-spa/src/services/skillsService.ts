import { initialSkills } from '../data/seed'
import type { Skill, SkillDraft } from '../types'
import * as studentsService from './studentsService'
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

/** Crea una habilidad para el estudiante indicado y la persiste. */
export async function create(
  draft: SkillDraft,
  ownerId: string,
): Promise<Skill> {
  const skills = await getAll()
  const skill: Skill = {
    ...draft,
    id: makeSkillId(),
    ownerId,
    createdAt: new Date().toISOString(),
  }

  setItem(STORAGE_KEYS.skills, [skill, ...skills])
  return skill
}

/** Actualiza una habilidad existente. Devuelve null si no existe. */
export async function update(
  id: string,
  draft: SkillDraft,
  currentUserId: string,
): Promise<Skill | null> {
  const skills = await getAll()
  const existing = skills.find((skill) => skill.id === id)
  if (!existing) return null
  if (existing.ownerId !== currentUserId) {
    throw new Error('No puedes editar una habilidad que no te pertenece.')
  }

  const updated: Skill = { ...existing, ...draft }
  setItem(
    STORAGE_KEYS.skills,
    skills.map((skill) => (skill.id === id ? updated : skill)),
  )
  return updated
}

/** Elimina una habilidad. Devuelve true si existía. */
export async function remove(
  id: string,
  currentUserId: string,
): Promise<boolean> {
  const skills = await getAll()
  const existing = skills.find((skill) => skill.id === id)
  if (!existing) return false
  if (existing.ownerId !== currentUserId) {
    throw new Error('No puedes eliminar una habilidad que no te pertenece.')
  }

  const nextSkills = skills.filter((skill) => skill.id !== id)
  setItem(STORAGE_KEYS.skills, nextSkills)
  return true
}

/**
 * Elimina una publicación por moderación (RF12). Solo un administrador puede
 * hacerlo. También elimina las propuestas asociadas para no dejar referencias
 * huérfanas.
 */
export async function moderateRemove(
  id: string,
  currentUserId: string,
): Promise<boolean> {
  const students = await studentsService.getAll()
  const actor = students.find((student) => student.id === currentUserId)
  if (!actor || actor.role !== 'admin') {
    throw new Error('Solo un administrador puede moderar publicaciones.')
  }

  const skills = await getAll()
  const existing = skills.find((skill) => skill.id === id)
  if (!existing) return false

  setItem(
    STORAGE_KEYS.skills,
    skills.filter((skill) => skill.id !== id),
  )

  // Importación dinámica para evitar un ciclo estático entre servicios.
  const proposalsService = await import('./proposalsService')
  await proposalsService.removeBySkill(id)
  return true
}

/** Restablece las habilidades iniciales y las devuelve. */
export async function reset(): Promise<Skill[]> {
  removeItem(STORAGE_KEYS.skills)
  return getAll()
}
