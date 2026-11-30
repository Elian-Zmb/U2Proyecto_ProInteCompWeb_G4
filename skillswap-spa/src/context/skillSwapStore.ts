import { createContext } from 'react'
import type {
  ProfileDraft,
  Proposal,
  ProposalDraft,
  ProposalStatus,
  Skill,
  SkillDraft,
  Student,
  ToastKind,
  ToastMessage,
} from '../types'

export interface SkillSwapContextValue {
  student: Student
  students: Student[]
  skills: Skill[]
  proposals: Proposal[]
  toast: ToastMessage | null
  getStudent: (id: string) => Student | undefined
  getSkill: (id: string) => Skill | undefined
  addSkill: (draft: SkillDraft) => void
  updateSkill: (id: string, draft: SkillDraft) => void
  deleteSkill: (id: string) => void
  createProposal: (requestedSkillId: string, draft: ProposalDraft) => void
  setProposalStatus: (id: string, status: ProposalStatus) => void
  updateProfile: (draft: ProfileDraft) => void
  notify: (message: string, kind?: ToastKind) => void
  dismissToast: () => void
  resetDemoData: () => void
}

export const SkillSwapContext = createContext<SkillSwapContextValue | null>(null)
