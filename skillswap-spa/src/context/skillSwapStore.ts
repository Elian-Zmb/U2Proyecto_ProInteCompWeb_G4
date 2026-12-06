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
  currentUser: Student | null
  isAuthenticated: boolean
  student: Student
  students: Student[]
  skills: Skill[]
  proposals: Proposal[]
  toast: ToastMessage | null
  isLoading: boolean
  error: string | null
  getStudent: (id: string) => Student | undefined
  getSkill: (id: string) => Skill | undefined
  login: (email: string, password: string) => Promise<boolean>
  loginWithStudentId: (studentId: string) => Promise<boolean>
  logout: () => Promise<void>
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<boolean>
  addSkill: (draft: SkillDraft) => Promise<boolean>
  updateSkill: (id: string, draft: SkillDraft) => Promise<boolean>
  deleteSkill: (id: string) => Promise<boolean>
  createProposal: (draft: ProposalDraft) => Promise<boolean>
  setProposalStatus: (id: string, status: ProposalStatus) => Promise<boolean>
  updateProfile: (draft: ProfileDraft) => Promise<boolean>
  resetDemoData: () => Promise<Student | null>
  reloadData: () => Promise<void>
  clearError: () => void
  notify: (message: string, kind?: ToastKind) => void
  dismissToast: () => void
}

export const SkillSwapContext = createContext<SkillSwapContextValue | null>(null)
