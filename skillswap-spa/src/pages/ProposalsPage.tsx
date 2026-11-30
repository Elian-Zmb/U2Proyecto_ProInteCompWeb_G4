import { useMemo, useState } from 'react'
import { Check, Inbox, Send, X } from 'lucide-react'
import { StatusBadge } from '../components/StatusBadge'
import { useSkillSwap } from '../context/useSkillSwap'
import {
  PROPOSAL_STATUSES,
  type Proposal,
  type ProposalStatus,
  type Skill,
  type Student,
} from '../types'

type Direction = 'Enviadas' | 'Recibidas'
type StatusFilter = ProposalStatus | 'Todas'

interface ProposalView {
  proposal: Proposal
  offered: Skill | undefined
  requested: Skill | undefined
  counterpart: Student | undefined
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('es-EC', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function ProposalActions({
  view,
  direction,
  onStatusChange,
}: {
  view: ProposalView
  direction: Direction
  onStatusChange: (id: string, status: ProposalStatus) => void
}) {
  if (direction !== 'Recibidas' || view.proposal.status !== 'Pendiente') {
    return <span className="table-muted">—</span>
  }
  return (
    <div className="proposal-actions">
      <button
        type="button"
        className="button button--accept button--sm"
        onClick={() => onStatusChange(view.proposal.id, 'Aceptada')}
        aria-label={`Aceptar propuesta de ${view.counterpart?.name ?? 'estudiante'}`}
      >
        <Check size={15} aria-hidden="true" /> Aceptar
      </button>
      <button
        type="button"
        className="button button--reject button--sm"
        onClick={() => onStatusChange(view.proposal.id, 'Rechazada')}
        aria-label={`Rechazar propuesta de ${view.counterpart?.name ?? 'estudiante'}`}
      >
        <X size={15} aria-hidden="true" /> Rechazar
      </button>
    </div>
  )
}

function ProposalTableRow({
  view,
  direction,
  onStatusChange,
}: {
  view: ProposalView
  direction: Direction
  onStatusChange: (id: string, status: ProposalStatus) => void
}) {
  return (
    <tr>
      <td>
        <strong>{view.offered?.name ?? 'Habilidad eliminada'}</strong>
        {view.offered && <small>{view.offered.category}</small>}
      </td>
      <td>
        <strong>{view.requested?.name ?? 'Habilidad eliminada'}</strong>
        {view.requested && <small>{view.requested.category}</small>}
      </td>
      <td>{view.counterpart?.name ?? 'Estudiante'}</td>
      <td className="message-cell">{view.proposal.message}</td>
      <td>
        <StatusBadge status={view.proposal.status} />
      </td>
      <td className="date-cell">{formatDate(view.proposal.createdAt)}</td>
      <td>
        <ProposalActions
          view={view}
          direction={direction}
          onStatusChange={onStatusChange}
        />
      </td>
    </tr>
  )
}

function ProposalCard({
  view,
  direction,
  onStatusChange,
}: {
  view: ProposalView
  direction: Direction
  onStatusChange: (id: string, status: ProposalStatus) => void
}) {
  return (
    <article className="proposal-card card">
      <div className="proposal-card-head">
        <span className="eyebrow">{direction === 'Enviadas' ? 'Enviada' : 'Recibida'}</span>
        <StatusBadge status={view.proposal.status} />
      </div>
      <div className="exchange-line">
        <div>
          <span className="summary-label">Ofreces</span>
          <strong>{view.offered?.name ?? 'Habilidad eliminada'}</strong>
        </div>
        <span aria-hidden="true">⇄</span>
        <div>
          <span className="summary-label">Solicitas</span>
          <strong>{view.requested?.name ?? 'Habilidad eliminada'}</strong>
        </div>
      </div>
      <p className="proposal-card-message">{view.proposal.message}</p>
      <div className="proposal-card-meta">
        <span>
          <strong>Estudiante:</strong> {view.counterpart?.name ?? 'Estudiante'}
        </span>
        <span>
          <strong>Fecha:</strong> {formatDate(view.proposal.createdAt)}
        </span>
      </div>
      <div className="proposal-card-footer">
        <ProposalActions
          view={view}
          direction={direction}
          onStatusChange={onStatusChange}
        />
      </div>
    </article>
  )
}

export function ProposalsPage() {
  const {
    proposals,
    student,
    getSkill,
    getStudent,
    setProposalStatus,
    notify,
  } = useSkillSwap()
  const [direction, setDirection] = useState<Direction>('Recibidas')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todas')

  const allViews = useMemo<ProposalView[]>(
    () =>
      proposals.map((proposal) => {
        const offered = getSkill(proposal.offeredSkillId)
        const requested = getSkill(proposal.requestedSkillId)
        const counterpart =
          proposal.senderId === student.id
            ? getStudent(requested?.ownerId ?? '')
            : getStudent(proposal.senderId)
        return { proposal, offered, requested, counterpart }
      }),
    [proposals, student.id, getSkill, getStudent],
  )

  const sent = allViews.filter((view) => view.proposal.senderId === student.id)
  const received = allViews.filter(
    (view) =>
      view.proposal.senderId !== student.id &&
      view.requested?.ownerId === student.id,
  )
  const activeList = direction === 'Enviadas' ? sent : received
  const visibleList = activeList.filter(
    (view) => statusFilter === 'Todas' || view.proposal.status === statusFilter,
  )
  const pendingCount = received.filter(
    (view) => view.proposal.status === 'Pendiente',
  ).length
  const acceptedCount = allViews.filter(
    (view) => view.proposal.status === 'Aceptada',
  ).length

  const handleStatusChange = (id: string, status: ProposalStatus) => {
    const name = allViews.find((view) => view.proposal.id === id)?.counterpart?.name
    setProposalStatus(id, status)
    notify(
      `Propuesta de ${name ?? 'estudiante'} marcada como ${status.toLowerCase()}.`,
    )
  }

  return (
    <section className="page" aria-labelledby="proposals-title">
      <header className="page-header">
        <div>
          <span className="eyebrow">Intercambios</span>
          <h1 id="proposals-title">Propuestas de intercambio</h1>
          <p>
            Revisa tus solicitudes, responde a tus compañeros y lleva el control
            de cada intercambio.
          </p>
        </div>
      </header>

      <div className="stats-grid" aria-label="Resumen de propuestas">
        <div className="stat-card card">
          <span className="stat-icon stat-icon--indigo">
            <Send size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{sent.length}</strong>
            <span>Enviadas</span>
          </div>
        </div>
        <div className="stat-card card">
          <span className="stat-icon stat-icon--amber">
            <Inbox size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{received.length}</strong>
            <span>Recibidas</span>
          </div>
        </div>
        <div className="stat-card card">
          <span className="stat-icon stat-icon--amber">
            <Inbox size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{pendingCount}</strong>
            <span>Pendientes de respuesta</span>
          </div>
        </div>
        <div className="stat-card card">
          <span className="stat-icon stat-icon--green">
            <Check size={20} aria-hidden="true" />
          </span>
          <div>
            <strong>{acceptedCount}</strong>
            <span>Aceptadas</span>
          </div>
        </div>
      </div>

      <div className="proposal-controls">
        <div className="tabs" role="tablist" aria-label="Dirección de las propuestas">
          {(['Recibidas', 'Enviadas'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={direction === item}
              className={`tab ${direction === item ? 'tab--active' : ''}`}
              onClick={() => {
                setDirection(item)
                setStatusFilter('Todas')
              }}
            >
              {item}
              <span className="tab-count">
                {item === 'Enviadas' ? sent.length : received.length}
              </span>
            </button>
          ))}
        </div>
        <div className="status-filters" aria-label="Filtrar por estado">
          {(['Todas', ...PROPOSAL_STATUSES] as StatusFilter[]).map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-chip ${statusFilter === status ? 'filter-chip--active' : ''}`}
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {visibleList.length > 0 ? (
        <>
          <div className="table-wrap card">
            <table className="proposals-table">
              <thead>
                <tr>
                  <th scope="col">Habilidad ofrecida</th>
                  <th scope="col">Habilidad solicitada</th>
                  <th scope="col">Estudiante</th>
                  <th scope="col">Mensaje</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibleList.map((view) => (
                  <ProposalTableRow
                    key={view.proposal.id}
                    view={view}
                    direction={direction}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="proposal-cards">
            {visibleList.map((view) => (
              <ProposalCard
                key={view.proposal.id}
                view={view}
                direction={direction}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state card">
          <Inbox size={32} aria-hidden="true" />
          <h2>No hay propuestas para mostrar</h2>
          <p>
            {statusFilter === 'Todas'
              ? 'Cuando envíes o recibas una propuesta aparecerá aquí.'
              : `No hay propuestas ${direction.toLowerCase()} con estado “${statusFilter}”.`}
          </p>
        </div>
      )}
    </section>
  )
}
