import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  profileService,
  proposalsService,
  skillsService,
  studentsService,
} from '../services'
import type {
  AppState,
  ProfileDraft,
  ProposalDraft,
  ProposalStatus,
  SkillDraft,
  Student,
  ToastKind,
  ToastMessage,
} from '../types'
import {
  SkillSwapContext,
  type SkillSwapContextValue,
} from './skillSwapStore'

/**
 * Estado inicial vacío: solo se usa mientras los servicios responden.
 * La interfaz no se monta hasta que `isLoading` pasa a false.
 */
const EMPTY_STUDENT: Student = {
  id: '',
  name: '',
  email: '',
  career: '',
  interests: [],
  description: '',
  avatarColor: '#4f46e5',
}

const EMPTY_STATE: AppState = {
  student: EMPTY_STUDENT,
  skills: [],
  proposals: [],
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY_STATE)
  const [peers, setPeers] = useState<Student[]>([])
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const notify = useCallback((message: string, kind: ToastKind = 'success') => {
    setToast({ id: Date.now(), kind, message })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  const clearError = useCallback(() => setError(null), [])

  const loadData = useCallback(async () => {
    try {
      const [profile, skills, proposals, studentPeers] = await Promise.all([
        profileService.getProfile(),
        skillsService.getAll(),
        proposalsService.getAll(),
        studentsService.getPeers(),
      ])

      setState({ student: profile, skills, proposals })
      setPeers(studentPeers)
      setError(null)
    } catch (loadError) {
      setError(
        getErrorMessage(
          loadError,
          'No se pudieron cargar los datos. Intenta nuevamente.',
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // La carga inicial consulta los servicios simulados; los setState ocurren
    // después del await, no de forma síncrona durante el render.
    // oxlint-disable-next-line react/set-state-in-effect
    void loadData()
  }, [loadData])

  const reloadData = useCallback(async () => {
    setIsLoading(true)
    await loadData()
  }, [loadData])

  const students = useMemo(
    () => [state.student, ...peers],
    [state.student, peers],
  )

  const getStudent = useCallback(
    (id: string) => students.find((item) => item.id === id),
    [students],
  )

  const getSkill = useCallback(
    (id: string) => state.skills.find((item) => item.id === id),
    [state.skills],
  )

  const handleActionError = useCallback(
    (actionError: unknown, fallback: string) => {
      const message = getErrorMessage(actionError, fallback)
      setError(message)
      notify(message, 'error')
    },
    [notify],
  )

  const addSkill = useCallback(
    async (draft: SkillDraft) => {
      try {
        const skill = await skillsService.create(draft)
        setState((prev) => ({ ...prev, skills: [skill, ...prev.skills] }))
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo publicar la habilidad. Intenta nuevamente.',
        )
        return false
      }
    },
    [handleActionError],
  )

  const updateSkill = useCallback(
    async (id: string, draft: SkillDraft) => {
      try {
        const updated = await skillsService.update(id, draft)
        if (!updated) {
          handleActionError(
            null,
            'La habilidad que intentas editar ya no existe.',
          )
          return false
        }

        setState((prev) => ({
          ...prev,
          skills: prev.skills.map((skill) =>
            skill.id === id ? updated : skill,
          ),
        }))
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar la habilidad. Intenta nuevamente.',
        )
        return false
      }
    },
    [handleActionError],
  )

  const deleteSkill = useCallback(
    async (id: string) => {
      try {
        const removed = await skillsService.remove(id)
        if (!removed) {
          handleActionError(
            null,
            'La habilidad que intentas eliminar ya no existe.',
          )
          return false
        }

        await proposalsService.removeBySkill(id)
        setState((prev) => ({
          ...prev,
          skills: prev.skills.filter((skill) => skill.id !== id),
          proposals: prev.proposals.filter(
            (proposal) =>
              proposal.offeredSkillId !== id &&
              proposal.requestedSkillId !== id,
          ),
        }))
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo eliminar la habilidad. Intenta nuevamente.',
        )
        return false
      }
    },
    [handleActionError],
  )

  const createProposal = useCallback(
    async (requestedSkillId: string, draft: ProposalDraft) => {
      try {
        const proposal = await proposalsService.create(
          requestedSkillId,
          draft,
        )
        setState((prev) => ({
          ...prev,
          proposals: [proposal, ...prev.proposals],
        }))
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo enviar la propuesta. Intenta nuevamente.',
        )
        return false
      }
    },
    [handleActionError],
  )

  const setProposalStatus = useCallback(
    async (id: string, status: ProposalStatus) => {
      try {
        const updated = await proposalsService.updateStatus(id, status)
        if (!updated) {
          handleActionError(
            null,
            'La propuesta que intentas actualizar ya no existe.',
          )
          return false
        }

        setState((prev) => ({
          ...prev,
          proposals: prev.proposals.map((proposal) =>
            proposal.id === id ? updated : proposal,
          ),
        }))
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar la propuesta. Intenta nuevamente.',
        )
        return false
      }
    },
    [handleActionError],
  )

  const updateProfile = useCallback(
    async (draft: ProfileDraft) => {
      try {
        const profile = await profileService.updateProfile(draft)
        setState((prev) => ({ ...prev, student: profile }))
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar el perfil. Intenta nuevamente.',
        )
        return false
      }
    },
    [handleActionError],
  )

  const resetDemoData = useCallback(async () => {
    try {
      const [profile, skills, proposals] = await Promise.all([
        profileService.reset(),
        skillsService.reset(),
        proposalsService.reset(),
      ])

      setState({ student: profile, skills, proposals })
      setError(null)
      return profile
    } catch (actionError) {
      handleActionError(
        actionError,
        'No se pudieron restablecer los datos de ejemplo.',
      )
      return null
    }
  }, [handleActionError])

  const value: SkillSwapContextValue = useMemo(
    () => ({
      student: state.student,
      students,
      skills: state.skills,
      proposals: state.proposals,
      toast,
      isLoading,
      error,
      getStudent,
      getSkill,
      addSkill,
      updateSkill,
      deleteSkill,
      createProposal,
      setProposalStatus,
      updateProfile,
      resetDemoData,
      reloadData,
      clearError,
      notify,
      dismissToast,
    }),
    [
      state,
      students,
      toast,
      isLoading,
      error,
      getStudent,
      getSkill,
      addSkill,
      updateSkill,
      deleteSkill,
      createProposal,
      setProposalStatus,
      updateProfile,
      resetDemoData,
      reloadData,
      clearError,
      notify,
      dismissToast,
    ],
  )

  return (
    <SkillSwapContext.Provider value={value}>
      {isLoading ? (
        <div className="app-loading" role="status" aria-live="polite">
          <span className="app-loading__spinner" aria-hidden="true" />
          <p>Cargando SkillSwap…</p>
        </div>
      ) : (
        children
      )}
    </SkillSwapContext.Provider>
  )
}
