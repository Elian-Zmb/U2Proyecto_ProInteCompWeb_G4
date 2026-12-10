import { initialProposals } from '../data/seed'
import type { Proposal, ProposalDraft, ProposalStatus } from '../types'
import * as skillsService from './skillsService'
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function makeProposalId(): string {
  return `pr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

/** Devuelve todas las propuestas. Si no hay datos guardados, usa el seed. */
export async function getAll(): Promise<Proposal[]> {
  return getItem<Proposal[]>(STORAGE_KEYS.proposals, clone(initialProposals))
}

/** Crea una propuesta enviada por el estudiante indicado. */
export async function create(
  draft: ProposalDraft,
  senderId: string,
): Promise<Proposal> {
  const proposals = await getAll()
  const proposal: Proposal = {
    id: makeProposalId(),
    senderId,
    offeredSkillId: draft.offeredSkillId,
    requestedSkillId: draft.requestedSkillId,
    offeredSkillName: draft.offeredSkillName,
    requestedSkillName: draft.requestedSkillName,
    counterpartId: draft.counterpartId,
    message: draft.message,
    status: 'Pendiente',
    createdAt: new Date().toISOString(),
  }

  setItem(STORAGE_KEYS.proposals, [proposal, ...proposals])
  return proposal
}

/** Cambia el estado de una propuesta. Solo puede hacerlo el receptor pendiente. */
export async function updateStatus(
  id: string,
  status: ProposalStatus,
  currentUserId: string,
): Promise<Proposal | null> {
  const proposals = await getAll()
  const existing = proposals.find((proposal) => proposal.id === id)
  if (!existing) return null

  const receiverId = await getReceiverId(existing)
  if (receiverId !== currentUserId) {
    throw new Error('Solo el estudiante receptor puede responder esta propuesta.')
  }
  if (existing.status !== 'Pendiente') {
    throw new Error('Esta propuesta ya fue respondida y no puede cambiar de estado.')
  }

  const updated: Proposal = { ...existing, status }
  setItem(
    STORAGE_KEYS.proposals,
    proposals.map((proposal) => (proposal.id === id ? updated : proposal)),
  )
  return updated
}

/**
 * Resuelve al receptor de una propuesta. Las propuestas nuevas guardan
 * `counterpartId`; las antiguas lo derivan del dueño de la habilidad solicitada.
 */
export async function getReceiverId(
  proposal: Proposal,
): Promise<string | undefined> {
  if (proposal.counterpartId) return proposal.counterpartId
  const skills = await skillsService.getAll()
  return skills.find((skill) => skill.id === proposal.requestedSkillId)?.ownerId
}

/**
 * Elimina las propuestas asociadas a una habilidad.
 * Se usa cuando se borra una habilidad para no dejar referencias huérfanas.
 */
export async function removeBySkill(skillId: string): Promise<number> {
  const proposals = await getAll()
  const nextProposals = proposals.filter(
    (proposal) =>
      proposal.offeredSkillId !== skillId &&
      proposal.requestedSkillId !== skillId,
  )
  const removed = proposals.length - nextProposals.length

  if (removed > 0) setItem(STORAGE_KEYS.proposals, nextProposals)
  return removed
}

/** Restablece las propuestas iniciales y las devuelve. */
export async function reset(): Promise<Proposal[]> {
  removeItem(STORAGE_KEYS.proposals)
  return getAll()
}
