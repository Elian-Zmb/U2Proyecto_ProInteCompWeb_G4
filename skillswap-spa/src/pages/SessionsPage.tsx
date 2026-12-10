import { useMemo, useState } from 'react'
import {
  Archive,
  CalendarDays,
  CalendarPlus,
  CalendarX,
  Check,
  Clock3,
  MapPin,
  Pencil,
  Star,
} from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import {
  ReviewFormModal,
} from '../components/sessions/ReviewFormModal'
import {
  SessionFormModal,
  type SessionProposalOption,
} from '../components/sessions/SessionFormModal'
import { Avatar } from '../components/ui/Avatar'
import { Badge, type BadgeVariant } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { useSkillSwap } from '../context/useSkillSwap'
import {
  SESSION_STATUSES,
  type LearningSession,
  type ReviewDraft,
  type SessionDraft,
  type SessionReview,
  type SessionStatus,
  type Student,
} from '../types'

type StatusFilter = SessionStatus | 'Todas'

interface SessionEntry {
  session: LearningSession
  counterpart: Student | undefined
  offeredName: string
  requestedName: string
  myReview: SessionReview | undefined
}

const STATUS_CONFIG: Record<
  SessionStatus,
  { variant: BadgeVariant; icon: typeof Clock3 }
> = {
  Programada: { variant: 'warning', icon: Clock3 },
  Completada: { variant: 'success', icon: Check },
  Cancelada: { variant: 'danger', icon: CalendarX },
}

const STATUS_ORDER: Record<SessionStatus, number> = {
  Programada: 0,
  Completada: 1,
  Cancelada: 2,
}

function formatSessionDate(value: string): string {
  const parsed = new Date(`${value}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('es-EC', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function isHttpLink(value: string): boolean {
  return /^https?:\/\//i.test(value)
}

function SessionStatusBadge({ status }: { status: SessionStatus }) {
  const { variant, icon: Icon } = STATUS_CONFIG[status]
  return (
    <Badge
      label={status}
      variant={variant}
      icon={<Icon size={14} aria-hidden="true" />}
    />
  )
}

function RatingDisplay({ rating }: { rating: number }) {
  return (
    <span
      className="session-rating"
      role="img"
      aria-label={`Tu calificación: ${rating} de 5 estrellas`}
    >
      <span className="rating-stars-icons" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((position) => (
          <Star
            key={position}
            size={16}
            className={
              position <= rating
                ? 'rating-star rating-star--filled'
                : 'rating-star'
            }
            fill={position <= rating ? 'currentColor' : 'none'}
            strokeWidth={1.8}
          />
        ))}
      </span>
      <span className="session-rating-text">
        Tu calificación: {rating}/5
      </span>
    </span>
  )
}

export function SessionsPage() {
  const {
    student,
    skills,
    proposals,
    sessions,
    reviews,
    getSkill,
    getStudent,
    createSession,
    updateSession,
    setSessionStatus,
    createReview,
    notify,
  } = useSkillSwap()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todas')
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [editingSession, setEditingSession] = useState<LearningSession | null>(
    null,
  )
  const [reviewingEntry, setReviewingEntry] = useState<SessionEntry | null>(
    null,
  )
  const [cancelEntry, setCancelEntry] = useState<SessionEntry | null>(null)

  const entries = useMemo<SessionEntry[]>(() => {
    const list: SessionEntry[] = []

    for (const session of sessions) {
      const proposal = proposals.find((item) => item.id === session.proposalId)
      if (!proposal) continue

      const receiverId =
        proposal.counterpartId ??
        skills.find((skill) => skill.id === proposal.requestedSkillId)?.ownerId
      const isParticipant =
        proposal.senderId === student.id || receiverId === student.id
      if (!isParticipant) continue

      const counterpartId =
        proposal.senderId === student.id ? receiverId : proposal.senderId

      list.push({
        session,
        counterpart: counterpartId ? getStudent(counterpartId) : undefined,
        offeredName:
          proposal.offeredSkillName ??
          getSkill(proposal.offeredSkillId)?.name ??
          'Habilidad eliminada',
        requestedName:
          proposal.requestedSkillName ??
          getSkill(proposal.requestedSkillId)?.name ??
          'Habilidad eliminada',
        myReview: reviews.find(
          (review) =>
            review.sessionId === session.id &&
            review.reviewerId === student.id,
        ),
      })
    }

    return list.sort((a, b) => {
      const byStatus =
        STATUS_ORDER[a.session.status] - STATUS_ORDER[b.session.status]
      if (byStatus !== 0) return byStatus

      const dateA = `${a.session.date} ${a.session.time}`
      const dateB = `${b.session.date} ${b.session.time}`
      return a.session.status === 'Programada'
        ? dateA.localeCompare(dateB)
        : dateB.localeCompare(dateA)
    })
  }, [
    sessions,
    proposals,
    reviews,
    skills,
    student.id,
    getSkill,
    getStudent,
  ])

  const availableProposalOptions = useMemo<SessionProposalOption[]>(() => {
    return proposals
      .filter((proposal) => {
        if (proposal.status !== 'Aceptada') return false

        const receiverId =
          proposal.counterpartId ??
          skills.find((skill) => skill.id === proposal.requestedSkillId)
            ?.ownerId
        const isParticipant =
          proposal.senderId === student.id || receiverId === student.id
        if (!isParticipant) return false

        const hasActiveSession = sessions.some(
          (session) =>
            session.proposalId === proposal.id &&
            session.status !== 'Cancelada',
        )
        return !hasActiveSession
      })
      .map((proposal) => {
        const receiverId =
          proposal.counterpartId ??
          skills.find((skill) => skill.id === proposal.requestedSkillId)
            ?.ownerId
        const counterpartId =
          proposal.senderId === student.id ? receiverId : proposal.senderId
        const counterpartName = counterpartId
          ? (getStudent(counterpartId)?.name ?? 'Estudiante')
          : 'Estudiante'
        const offeredName =
          proposal.offeredSkillName ??
          getSkill(proposal.offeredSkillId)?.name ??
          'Habilidad eliminada'
        const requestedName =
          proposal.requestedSkillName ??
          getSkill(proposal.requestedSkillId)?.name ??
          'Habilidad eliminada'

        return {
          id: proposal.id,
          label: `${offeredName} ⇄ ${requestedName} · ${counterpartName}`,
        }
      })
  }, [
    proposals,
    sessions,
    skills,
    student.id,
    getSkill,
    getStudent,
  ])

  const counts = useMemo(() => {
    const result: Record<SessionStatus, number> = {
      Programada: 0,
      Completada: 0,
      Cancelada: 0,
    }
    for (const entry of entries) result[entry.session.status] += 1
    return result
  }, [entries])

  const visibleEntries =
    statusFilter === 'Todas'
      ? entries
      : entries.filter((entry) => entry.session.status === statusFilter)

  const editingProposalOption = useMemo<SessionProposalOption[]>(() => {
    if (!editingSession) return availableProposalOptions

    const proposal = proposals.find(
      (item) => item.id === editingSession.proposalId,
    )
    if (!proposal) return availableProposalOptions

    const receiverId =
      proposal.counterpartId ??
      skills.find((skill) => skill.id === proposal.requestedSkillId)?.ownerId
    const counterpartId =
      proposal.senderId === student.id ? receiverId : proposal.senderId
    const counterpartName = counterpartId
      ? (getStudent(counterpartId)?.name ?? 'Estudiante')
      : 'Estudiante'
    const offeredName =
      proposal.offeredSkillName ??
      getSkill(proposal.offeredSkillId)?.name ??
      'Habilidad eliminada'
    const requestedName =
      proposal.requestedSkillName ??
      getSkill(proposal.requestedSkillId)?.name ??
      'Habilidad eliminada'

    return [
      {
        id: proposal.id,
        label: `${offeredName} ⇄ ${requestedName} · ${counterpartName}`,
      },
    ]
  }, [
    editingSession,
    availableProposalOptions,
    proposals,
    skills,
    student.id,
    getSkill,
    getStudent,
  ])

  const openCreate = () => {
    setEditingSession(null)
    setSessionModalOpen(true)
  }

  const openEdit = (session: LearningSession) => {
    setEditingSession(session)
    setSessionModalOpen(true)
  }

  const closeSessionModal = () => {
    setSessionModalOpen(false)
    setEditingSession(null)
  }

  const handleSaveSession = async (draft: SessionDraft): Promise<boolean> => {
    if (editingSession) {
      const success = await updateSession(editingSession.id, draft)
      if (success) notify('Sesión actualizada correctamente.')
      return success
    }

    const success = await createSession(draft)
    if (success) notify('Sesión programada correctamente.')
    return success
  }

  const handleComplete = async (entry: SessionEntry) => {
    const success = await setSessionStatus(entry.session.id, 'Completada')
    if (success) {
      notify(
        `Sesión con ${entry.counterpart?.name ?? 'tu contraparte'} marcada como completada.`,
      )
    }
  }

  const handleCancel = async () => {
    if (!cancelEntry) return
    const entry = cancelEntry
    setCancelEntry(null)
    const success = await setSessionStatus(entry.session.id, 'Cancelada')
    if (success) {
      notify(
        `Sesión con ${entry.counterpart?.name ?? 'tu contraparte'} cancelada.`,
        'info',
      )
    }
  }

  const handleReviewSave = async (draft: ReviewDraft): Promise<boolean> => {
    const success = await createReview(draft)
    if (success) notify('Evaluación registrada. ¡Gracias por tu opinión!')
    return success
  }

  const emptyDescription =
    entries.length === 0
      ? 'Cuando una propuesta sea aceptada podrás programar aquí el intercambio.'
      : `No tienes sesiones con estado “${statusFilter}”.`

  return (
    <section className="page" aria-labelledby="sessions-title">
      <PageHeader
        id="sessions-title"
        eyebrow="Agenda"
        title="Sesiones de intercambio"
        description="Organiza tus encuentros, marca las sesiones completadas y evalúa a tus compañeros."
        action={
          <Button onClick={openCreate}>
            <CalendarPlus size={17} aria-hidden="true" /> Programar sesión
          </Button>
        }
      />

      <div className="proposal-controls">
        <div className="session-summary" aria-label="Resumen de sesiones">
          <span>
            <CalendarDays size={16} aria-hidden="true" /> {entries.length}{' '}
            {entries.length === 1 ? 'sesión' : 'sesiones'}
          </span>
          <span>
            <Clock3 size={16} aria-hidden="true" /> {counts.Programada}{' '}
            programadas
          </span>
          <span>
            <Archive size={16} aria-hidden="true" /> {counts.Completada}{' '}
            completadas
          </span>
        </div>

        <div className="status-filters" aria-label="Filtrar sesiones por estado">
          {(['Todas', ...SESSION_STATUSES] as StatusFilter[]).map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'primary' : 'ghost'}
              size="sm"
              className={`filter-chip ${statusFilter === status ? 'filter-chip--active' : ''}`}
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status}
              {status === 'Todas'
                ? ` (${entries.length})`
                : ` (${counts[status]})`}
            </Button>
          ))}
        </div>
      </div>

      {visibleEntries.length > 0 ? (
        <div className="session-grid">
          {visibleEntries.map((entry) => {
            const { session, counterpart } = entry
            const location = session.locationOrLink

            return (
              <article
                key={session.id}
                className="session-card card"
                aria-labelledby={`session-${session.id}-title`}
              >
                <header className="session-head">
                  <div className="session-person">
                    <Avatar
                      name={counterpart?.name ?? 'Estudiante'}
                      color={counterpart?.avatarColor ?? '#4f46e5'}
                    />
                    <div>
                      <span className="eyebrow">Sesión de intercambio</span>
                      <h2
                        id={`session-${session.id}-title`}
                        className="session-person-name"
                      >
                        {counterpart?.name ?? 'Estudiante'}
                      </h2>
                      {counterpart?.career && (
                        <p className="session-person-career">
                          {counterpart.career}
                        </p>
                      )}
                    </div>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </header>

                <div className="session-exchange">
                  <div>
                    <span className="summary-label">Habilidad ofrecida</span>
                    <strong>{entry.offeredName}</strong>
                  </div>
                  <span aria-hidden="true">⇄</span>
                  <div>
                    <span className="summary-label">Habilidad solicitada</span>
                    <strong>{entry.requestedName}</strong>
                  </div>
                </div>

                <dl className="session-meta">
                  <div>
                    <dt>
                      <CalendarDays size={15} aria-hidden="true" /> Fecha
                    </dt>
                    <dd>{formatSessionDate(session.date)}</dd>
                  </div>
                  <div>
                    <dt>
                      <Clock3 size={15} aria-hidden="true" /> Hora y duración
                    </dt>
                    <dd>
                      {session.time} · {session.durationMinutes} min
                    </dd>
                  </div>
                  <div>
                    <dt>
                      <MapPin size={15} aria-hidden="true" /> Modalidad
                    </dt>
                    <dd>{session.modality}</dd>
                  </div>
                </dl>

                {location && (
                  <p className="session-location">
                    <MapPin size={14} aria-hidden="true" />
                    {isHttpLink(location) ? (
                      <a href={location} target="_blank" rel="noopener noreferrer">
                        Abrir enlace de la sesión
                      </a>
                    ) : (
                      <span>{location}</span>
                    )}
                  </p>
                )}

                <footer className="session-actions">
                  {session.status === 'Programada' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(session)}
                      >
                        <Pencil size={15} aria-hidden="true" /> Editar
                      </Button>
                      <Button
                        variant="accept"
                        size="sm"
                        onClick={() => void handleComplete(entry)}
                      >
                        <Check size={15} aria-hidden="true" /> Marcar completada
                      </Button>
                      <Button
                        variant="dangerGhost"
                        size="sm"
                        onClick={() => setCancelEntry(entry)}
                      >
                        <CalendarX size={15} aria-hidden="true" /> Cancelar
                      </Button>
                    </>
                  )}

                  {session.status === 'Completada' &&
                    (entry.myReview ? (
                      <div className="session-review-done">
                        <span>
                          Ya evaluaste a{' '}
                          {counterpart?.name ?? 'tu contraparte'}
                        </span>
                        <RatingDisplay rating={entry.myReview.rating} />
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => setReviewingEntry(entry)}
                      >
                        <Star size={15} aria-hidden="true" /> Evaluar participante
                      </Button>
                    ))}

                  {session.status === 'Cancelada' && (
                    <p className="session-cancelled">
                      Esta sesión fue cancelada y no requiere acciones.
                    </p>
                  )}
                </footer>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={<CalendarX size={32} aria-hidden="true" />}
          title="No hay sesiones para mostrar"
          description={emptyDescription}
          actionLabel={entries.length === 0 ? 'Programar sesión' : undefined}
          onAction={entries.length === 0 ? openCreate : undefined}
        />
      )}

      {sessionModalOpen && (
        <SessionFormModal
          isOpen
          session={editingSession}
          proposalOptions={editingProposalOption}
          onClose={closeSessionModal}
          onSave={handleSaveSession}
        />
      )}

      {reviewingEntry && (
        <ReviewFormModal
          isOpen
          session={reviewingEntry.session}
          counterpartName={reviewingEntry.counterpart?.name ?? 'tu contraparte'}
          onClose={() => setReviewingEntry(null)}
          onSave={handleReviewSave}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelEntry)}
        title="Cancelar sesión"
        message={`¿Deseas cancelar la sesión con ${
          cancelEntry?.counterpart?.name ?? 'tu contraparte'
        }? Podrás programar otra sesión para esta propuesta más adelante.`}
        confirmLabel="Sí, cancelar"
        onClose={() => setCancelEntry(null)}
        onConfirm={() => void handleCancel()}
      />
    </section>
  )
}
