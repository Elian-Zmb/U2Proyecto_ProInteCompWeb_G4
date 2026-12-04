import { CURRENT_STUDENT_ID, initialProposals } from '../data/seed'
import type { Proposal, ProposalDraft, ProposalStatus } from '../types'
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

/** Crea una propuesta enviada por el estudiante actual. */
export async function create(draft: ProposalDraft): Promise<Proposal> {
  const proposals = await getAll()
  const proposal: Proposal = {
    id: makeProposalId(),
    senderId: CURRENT_STUDENT_ID,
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

/** Cambia el estado de una propuesta. Devuelve null si no existe. */
export async function updateStatus(
  id: string,
  status: ProposalStatus,
): Promise<Proposal | null> {
  const proposals = await getAll()
  const existing = proposals.find((proposal) => proposal.id === id)
  if (!existing) return null

  const updated: Proposal = { ...existing, status }
  setItem(
    STORAGE_KEYS.proposals,
    proposals.map((proposal) => (proposal.id === id ? updated : proposal)),
  )
  return updated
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
