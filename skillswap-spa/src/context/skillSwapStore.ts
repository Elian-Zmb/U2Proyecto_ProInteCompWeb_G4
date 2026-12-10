import { createContext } from 'react'
import type {
  LearningSession,
  ProfileDraft,
  Proposal,
  ProposalDraft,
  ProposalStatus,
  RegisterDraft,
  ReviewDraft,
  SessionDraft,
  SessionReview,
  SessionStatus,
  Skill,
  SkillDraft,
  Student,
  ToastKind,
  ToastMessage,
} from '../types'

export type RegisterResult =
  | { ok: true; student: Student }
  | { ok: false; message: string }

export interface SkillSwapContextValue {
  currentUser: Student | null
  isAuthenticated: boolean
  student: Student
  students: Student[]
  skills: Skill[]
  proposals: Proposal[]
  sessions: LearningSession[]
  reviews: SessionReview[]
  toast: ToastMessage | null
  isLoading: boolean
  error: string | null
  getStudent: (id: string) => Student | undefined
  getSkill: (id: string) => Skill | undefined
  login: (email: string, password: string) => Promise<boolean>
  register: (draft: RegisterDraft) => Promise<RegisterResult>
  loginWithStudentId: (studentId: string) => Promise<boolean>
  logout: () => Promise<void>
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<boolean>
  addSkill: (draft: SkillDraft) => Promise<boolean>
  updateSkill: (
    id: string,
    draft: SkillDraft,
    currentUserId: string,
  ) => Promise<boolean>
  deleteSkill: (id: string, currentUserId: string) => Promise<boolean>
  createProposal: (draft: ProposalDraft) => Promise<boolean>
  setProposalStatus: (
    id: string,
    status: ProposalStatus,
    currentUserId: string,
  ) => Promise<boolean>
  createSession: (draft: SessionDraft) => Promise<boolean>
  updateSession: (id: string, draft: SessionDraft) => Promise<boolean>
  setSessionStatus: (id: string, status: SessionStatus) => Promise<boolean>
  createReview: (draft: ReviewDraft) => Promise<boolean>
  updateProfile: (draft: ProfileDraft) => Promise<boolean>
  resetDemoData: () => Promise<Student | null>
  reloadData: () => Promise<void>
  clearError: () => void
  notify: (message: string, kind?: ToastKind) => void
  dismissToast: () => void
}

export const SkillSwapContext = createContext<SkillSwapContextValue | null>(null)
