import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  authService,
  profileService,
  proposalsService,
  reviewsService,
  sessionsService,
  skillsService,
  studentsService,
} from '../services'
import type {
  AccountStatus,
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
import {
  SkillSwapContext,
  type AuthResult,
  type RegisterResult,
  type SkillSwapContextValue,
} from './skillSwapStore'

/**
 * Estudiante de respaldo mientras no hay sesión activa o durante la carga inicial.
 */
const EMPTY_STUDENT: Student = {
  id: '',
  name: '',
  email: '',
  password: '',
  career: '',
  interests: [],
  description: '',
  avatarColor: '#4f46e5',
  whatsapp: '',
  role: 'student',
  status: 'active',
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [sessions, setSessions] = useState<LearningSession[]>([])
  const [reviews, setReviews] = useState<SessionReview[]>([])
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
      const [
        sessionId,
        allStudents,
        loadedSkills,
        loadedProposals,
        loadedSessions,
        loadedReviews,
      ] = await Promise.all([
        authService.getSessionStudentId(),
        studentsService.getAll(),
        skillsService.getAll(),
        proposalsService.getAll(),
        sessionsService.getAll(),
        reviewsService.getAll(),
      ])

      const hasValidSession =
        sessionId !== null &&
        allStudents.some((item) => item.id === sessionId)

      if (sessionId !== null && !hasValidSession) {
        await authService.logout()
      }

      setStudents(allStudents)
      setCurrentUserId(hasValidSession ? sessionId : null)
      setSkills(loadedSkills)
      setProposals(loadedProposals)
      setSessions(loadedSessions)
      setReviews(loadedReviews)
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

  const currentUser = useMemo(
    () => students.find((item) => item.id === currentUserId) ?? null,
    [students, currentUserId],
  )

  const isAuthenticated = currentUser !== null
  const student = currentUser ?? EMPTY_STUDENT
  const isAdmin = currentUser?.role === 'admin'

  const getStudent = useCallback(
    (id: string) => students.find((item) => item.id === id),
    [students],
  )

  const getSkill = useCallback(
    (id: string) => skills.find((item) => item.id === id),
    [skills],
  )

  const handleActionError = useCallback(
    (actionError: unknown, fallback: string) => {
      const message = getErrorMessage(actionError, fallback)
      setError(message)
      notify(message, 'error')
    },
    [notify],
  )

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      try {
        const loggedUser = await authService.login(email, password)
        setCurrentUserId(loggedUser.id)
        setError(null)
        return { ok: true }
      } catch (actionError) {
        return {
          ok: false,
          message: getErrorMessage(
            actionError,
            'No se pudo iniciar sesión. Intenta nuevamente.',
          ),
        }
      }
    },
    [],
  )

  const register = useCallback(
    async (draft: RegisterDraft): Promise<RegisterResult> => {
      try {
        const newStudent = await authService.register(draft)
        setStudents((prev) => [...prev, newStudent])
        setCurrentUserId(newStudent.id)
        setError(null)
        return { ok: true, student: newStudent }
      } catch (actionError) {
        return {
          ok: false,
          message: getErrorMessage(
            actionError,
            'No se pudo crear la cuenta. Intenta nuevamente.',
          ),
        }
      }
    },
    [],
  )

  const loginWithStudentId = useCallback(
    async (studentId: string): Promise<AuthResult> => {
      try {
        const loggedUser = await authService.loginAsStudent(studentId)
        setCurrentUserId(loggedUser.id)
        setError(null)
        return { ok: true }
      } catch (actionError) {
        const message = getErrorMessage(
          actionError,
          'No se pudo iniciar sesión con la cuenta seleccionada.',
        )
        setError(message)
        notify(message, 'error')
        return { ok: false, message }
      }
    },
    [notify],
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
      setCurrentUserId(null)
      setError(null)
      notify('Sesión cerrada correctamente.', 'info')
    } catch (actionError) {
      handleActionError(
        actionError,
        'No se pudo cerrar la sesión. Intenta nuevamente.',
      )
    }
  }, [handleActionError, notify])

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para cambiar tu contraseña.')
        return false
      }

      try {
        const updated = await studentsService.updatePassword(
          currentUser.id,
          currentPassword,
          newPassword,
        )
        if (!updated) {
          notify('La contraseña actual no es correcta.', 'error')
          return false
        }

        setStudents((prev) =>
          prev.map((item) =>
            item.id === currentUser.id
              ? { ...item, password: newPassword }
              : item,
          ),
        )
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar la contraseña. Intenta nuevamente.',
        )
        return false
      }
    },
    [currentUser, handleActionError, notify],
  )

  const addSkill = useCallback(
    async (draft: SkillDraft) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para publicar habilidades.')
        return false
      }

      try {
        const skill = await skillsService.create(draft, currentUser.id)
        setSkills((prev) => [skill, ...prev])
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
    [currentUser, handleActionError],
  )

  const updateSkill = useCallback(
    async (id: string, draft: SkillDraft, currentUserId: string) => {
      try {
        const updated = await skillsService.update(id, draft, currentUserId)
        if (!updated) {
          handleActionError(
            null,
            'La habilidad que intentas editar ya no existe.',
          )
          return false
        }

        setSkills((prev) =>
          prev.map((skill) => (skill.id === id ? updated : skill)),
        )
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
    async (id: string, currentUserId: string) => {
      try {
        const removed = await skillsService.remove(id, currentUserId)
        if (!removed) {
          handleActionError(
            null,
            'La habilidad que intentas eliminar ya no existe.',
          )
          return false
        }

        await proposalsService.removeBySkill(id)
        setSkills((prev) => prev.filter((skill) => skill.id !== id))
        setProposals((prev) =>
          prev.filter(
            (proposal) =>
              proposal.offeredSkillId !== id &&
              proposal.requestedSkillId !== id,
          ),
        )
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
    async (draft: ProposalDraft) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para enviar propuestas.')
        return false
      }

      try {
        const proposal = await proposalsService.create(draft, currentUser.id)
        setProposals((prev) => [proposal, ...prev])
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
    [currentUser, handleActionError],
  )

  const setProposalStatus = useCallback(
    async (id: string, status: ProposalStatus, currentUserId: string) => {
      try {
        const updated = await proposalsService.updateStatus(
          id,
          status,
          currentUserId,
        )
        if (!updated) {
          handleActionError(
            null,
            'La propuesta que intentas actualizar ya no existe.',
          )
          return false
        }

        setProposals((prev) =>
          prev.map((proposal) => (proposal.id === id ? updated : proposal)),
        )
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

  const createSession = useCallback(
    async (draft: SessionDraft) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para programar sesiones.')
        return false
      }

      try {
        const created = await sessionsService.create(draft, currentUser.id)
        setSessions((prev) => [created, ...prev])
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo programar la sesión. Intenta nuevamente.',
        )
        return false
      }
    },
    [currentUser, handleActionError],
  )

  const updateSession = useCallback(
    async (id: string, draft: SessionDraft) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para editar sesiones.')
        return false
      }

      try {
        const updated = await sessionsService.update(
          id,
          draft,
          currentUser.id,
        )
        if (!updated) {
          handleActionError(null, 'La sesión que intentas editar ya no existe.')
          return false
        }

        setSessions((prev) =>
          prev.map((session) => (session.id === id ? updated : session)),
        )
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar la sesión. Intenta nuevamente.',
        )
        return false
      }
    },
    [currentUser, handleActionError],
  )

  const setSessionStatus = useCallback(
    async (id: string, status: SessionStatus) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para cambiar una sesión.')
        return false
      }

      try {
        const updated = await sessionsService.updateStatus(
          id,
          status,
          currentUser.id,
        )
        if (!updated) {
          handleActionError(
            null,
            'La sesión que intentas actualizar ya no existe.',
          )
          return false
        }

        setSessions((prev) =>
          prev.map((session) => (session.id === id ? updated : session)),
        )
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar el estado de la sesión.',
        )
        return false
      }
    },
    [currentUser, handleActionError],
  )

  const createReview = useCallback(
    async (draft: ReviewDraft) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para evaluar a tu contraparte.')
        return false
      }

      try {
        const created = await reviewsService.create(draft, currentUser.id)
        setReviews((prev) => [created, ...prev])
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo registrar la evaluación. Intenta nuevamente.',
        )
        return false
      }
    },
    [currentUser, handleActionError],
  )

  const setUserStatus = useCallback(
    async (studentId: string, status: AccountStatus) => {
      if (!currentUser) {
        handleActionError(
          null,
          'Debes iniciar sesión para administrar las cuentas.',
        )
        return false
      }

      try {
        const updated = await studentsService.setAccountStatus(
          studentId,
          status,
          currentUser.id,
        )
        if (!updated) {
          handleActionError(null, 'La cuenta que intentas actualizar no existe.')
          return false
        }

        setStudents((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        )
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo actualizar el estado de la cuenta.',
        )
        return false
      }
    },
    [currentUser, handleActionError],
  )

  const moderateDeleteSkill = useCallback(
    async (skillId: string) => {
      if (!currentUser) {
        handleActionError(
          null,
          'Debes iniciar sesión para moderar publicaciones.',
        )
        return false
      }

      try {
        const removed = await skillsService.moderateRemove(
          skillId,
          currentUser.id,
        )
        if (!removed) {
          handleActionError(
            null,
            'La publicación que intentas eliminar ya no existe.',
          )
          return false
        }

        setSkills((prev) => prev.filter((skill) => skill.id !== skillId))
        setProposals((prev) =>
          prev.filter(
            (proposal) =>
              proposal.offeredSkillId !== skillId &&
              proposal.requestedSkillId !== skillId,
          ),
        )
        setError(null)
        return true
      } catch (actionError) {
        handleActionError(
          actionError,
          'No se pudo moderar la publicación. Intenta nuevamente.',
        )
        return false
      }
    },
    [currentUser, handleActionError],
  )

  const updateProfile = useCallback(
    async (draft: ProfileDraft) => {
      if (!currentUser) {
        handleActionError(null, 'Debes iniciar sesión para editar tu perfil.')
        return false
      }

      try {
        const updated = await profileService.updateProfile(
          currentUser.id,
          draft,
        )
        if (!updated) {
          handleActionError(null, 'No se encontró el perfil del estudiante.')
          return false
        }

        setStudents((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        )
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
    [currentUser, handleActionError],
  )

  const resetDemoData = useCallback(async () => {
    try {
      const [
        freshStudents,
        freshSkills,
        freshProposals,
        freshSessions,
        freshReviews,
      ] = await Promise.all([
        profileService.reset(),
        skillsService.reset(),
        proposalsService.reset(),
        sessionsService.reset(),
        reviewsService.reset(),
      ])

      setStudents(freshStudents)
      setSkills(freshSkills)
      setProposals(freshProposals)
      setSessions(freshSessions)
      setReviews(freshReviews)
      setError(null)

      if (!currentUserId) return null
      return freshStudents.find((item) => item.id === currentUserId) ?? null
    } catch (actionError) {
      handleActionError(
        actionError,
        'No se pudieron restablecer los datos de ejemplo.',
      )
      return null
    }
  }, [currentUserId, handleActionError])

  const value: SkillSwapContextValue = useMemo(
    () => ({
      currentUser,
      isAuthenticated,
      isAdmin,
      student,
      students,
      skills,
      proposals,
      sessions,
      reviews,
      toast,
      isLoading,
      error,
      getStudent,
      getSkill,
      login,
      register,
      loginWithStudentId,
      logout,
      changePassword,
      addSkill,
      updateSkill,
      deleteSkill,
      createProposal,
      setProposalStatus,
      createSession,
      updateSession,
      setSessionStatus,
      createReview,
      setUserStatus,
      moderateDeleteSkill,
      updateProfile,
      resetDemoData,
      reloadData,
      clearError,
      notify,
      dismissToast,
    }),
    [
      currentUser,
      isAuthenticated,
      isAdmin,
      student,
      students,
      skills,
      proposals,
      sessions,
      reviews,
      toast,
      isLoading,
      error,
      getStudent,
      getSkill,
      login,
      register,
      loginWithStudentId,
      logout,
      changePassword,
      addSkill,
      updateSkill,
      deleteSkill,
      createProposal,
      setProposalStatus,
      createSession,
      updateSession,
      setSessionStatus,
      createReview,
      setUserStatus,
      moderateDeleteSkill,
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
