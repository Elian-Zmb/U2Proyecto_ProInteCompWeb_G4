import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  CURRENT_STUDENT_ID,
  OTHER_STUDENTS,
  initialState,
} from '../data/seed'
import type {
  AppState,
  ProfileDraft,
  Proposal,
  ProposalDraft,
  ProposalStatus,
  Skill,
  SkillDraft,
  ToastKind,
  ToastMessage,
} from '../types'
import {
  SkillSwapContext,
  type SkillSwapContextValue,
} from './skillSwapStore'

const STORAGE_KEY = 'skillswap:state:v1'

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (
      !parsed.student ||
      !Array.isArray(parsed.skills) ||
      !Array.isArray(parsed.proposals)
    ) {
      return initialState
    }
    return {
      student: { ...parsed.student },
      skills: parsed.skills,
      proposals: parsed.proposals,
    }
  } catch {
    return initialState
  }
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const notify = useCallback((message: string, kind: ToastKind = 'success') => {
    setToast({ id: Date.now(), kind, message })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  const students = useMemo(
    () => [state.student, ...OTHER_STUDENTS],
    [state.student],
  )

  const getStudent = useCallback(
    (id: string) => students.find((item) => item.id === id),
    [students],
  )

  const getSkill = useCallback(
    (id: string) => state.skills.find((item) => item.id === id),
    [state.skills],
  )

  const addSkill = useCallback((draft: SkillDraft) => {
    const newSkill: Skill = {
      ...draft,
      id: makeId('sk'),
      ownerId: CURRENT_STUDENT_ID,
      createdAt: new Date().toISOString(),
    }
    setState((prev) => ({ ...prev, skills: [newSkill, ...prev.skills] }))
  }, [])

  const updateSkill = useCallback((id: string, draft: SkillDraft) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) =>
        skill.id === id ? { ...skill, ...draft } : skill,
      ),
    }))
  }, [])

  const deleteSkill = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill.id !== id),
      proposals: prev.proposals.filter(
        (proposal) =>
          proposal.offeredSkillId !== id && proposal.requestedSkillId !== id,
      ),
    }))
  }, [])

  const createProposal = useCallback(
    (requestedSkillId: string, draft: ProposalDraft) => {
      const proposal: Proposal = {
        id: makeId('pr'),
        senderId: CURRENT_STUDENT_ID,
        offeredSkillId: draft.offeredSkillId,
        requestedSkillId,
        message: draft.message,
        status: 'Pendiente',
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({ ...prev, proposals: [proposal, ...prev.proposals] }))
    },
    [],
  )

  const setProposalStatus = useCallback((id: string, status: ProposalStatus) => {
    setState((prev) => ({
      ...prev,
      proposals: prev.proposals.map((proposal) =>
        proposal.id === id ? { ...proposal, status } : proposal,
      ),
    }))
  }, [])

  const updateProfile = useCallback((draft: ProfileDraft) => {
    setState((prev) => ({ ...prev, student: { ...prev.student, ...draft } }))
  }, [])

  const resetDemoData = useCallback(() => {
    setState(initialState)
  }, [])

  const value: SkillSwapContextValue = useMemo(
    () => ({
      student: state.student,
      students,
      skills: state.skills,
      proposals: state.proposals,
      toast,
      getStudent,
      getSkill,
      addSkill,
      updateSkill,
      deleteSkill,
      createProposal,
      setProposalStatus,
      updateProfile,
      notify,
      dismissToast,
      resetDemoData,
    }),
    [
      state,
      students,
      toast,
      getStudent,
      getSkill,
      addSkill,
      updateSkill,
      deleteSkill,
      createProposal,
      setProposalStatus,
      updateProfile,
      notify,
      dismissToast,
      resetDemoData,
    ],
  )

  return (
    <SkillSwapContext.Provider value={value}>
      {children}
    </SkillSwapContext.Provider>
  )
}
