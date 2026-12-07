import { useMemo, useState } from 'react'
import { Check, Inbox, Send } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { ProposalCard } from '../components/proposals/ProposalCard'
import { ProposalTableRow } from '../components/proposals/ProposalTableRow'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { StatCard } from '../components/ui/StatCard'
import { Tabs } from '../components/ui/Tabs'
import { useSkillSwap } from '../context/useSkillSwap'
import {
  PROPOSAL_STATUSES,
  type ProposalDirection,
  type ProposalStatus,
  type ProposalView,
} from '../types'

type StatusFilter = ProposalStatus | 'Todas'

export function ProposalsPage() {
  const {
    proposals,
    student,
    getSkill,
    getStudent,
    setProposalStatus,
    notify,
  } = useSkillSwap()
  const [direction, setDirection] = useState<ProposalDirection>('Recibidas')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todas')

  const allViews = useMemo<ProposalView[]>(
    () =>
      proposals.map((proposal) => {
        const offered = getSkill(proposal.offeredSkillId)
        const requested = getSkill(proposal.requestedSkillId)
        const counterpart =
          proposal.senderId === student.id
            ? getStudent(proposal.counterpartId ?? requested?.ownerId ?? '')
            : getStudent(proposal.senderId)
        return { proposal, offered, requested, counterpart }
      }),
    [proposals, student.id, getSkill, getStudent],
  )

  const sent = allViews.filter((view) => view.proposal.senderId === student.id)
  const received = allViews.filter(
    (view) =>
      view.proposal.senderId !== student.id &&
      (view.proposal.counterpartId === student.id ||
        view.requested?.ownerId === student.id),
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

  const handleStatusChange = async (id: string, status: ProposalStatus) => {
    const name = allViews.find((view) => view.proposal.id === id)?.counterpart?.name
    const success = await setProposalStatus(id, status, student.id)
    if (!success) return

    notify(
      `Propuesta de ${name ?? 'estudiante'} marcada como ${status.toLowerCase()}.`,
    )
  }

  return (
    <section className="page" aria-labelledby="proposals-title">
      <PageHeader
        id="proposals-title"
        eyebrow="Intercambios"
        title="Propuestas de intercambio"
        description="Revisa tus solicitudes, responde a tus compañeros y lleva el control de cada intercambio."
      />

      <div className="stats-grid" aria-label="Resumen de propuestas">
        <StatCard
          icon={<Send size={20} aria-hidden="true" />}
          value={sent.length}
          label="Enviadas"
          tone="indigo"
        />
        <StatCard
          icon={<Inbox size={20} aria-hidden="true" />}
          value={received.length}
          label="Recibidas"
          tone="amber"
        />
        <StatCard
          icon={<Inbox size={20} aria-hidden="true" />}
          value={pendingCount}
          label="Pendientes de respuesta"
          tone="amber"
        />
        <StatCard
          icon={<Check size={20} aria-hidden="true" />}
          value={acceptedCount}
          label="Aceptadas"
          tone="green"
        />
      </div>

      <div className="proposal-controls">
        <Tabs
          ariaLabel="Dirección de las propuestas"
          activeId={direction}
          onChange={(next) => {
            setDirection(next)
            setStatusFilter('Todas')
          }}
          items={[
            { id: 'Recibidas', label: 'Recibidas', count: received.length },
            { id: 'Enviadas', label: 'Enviadas', count: sent.length },
          ]}
        />
        <div className="status-filters" aria-label="Filtrar por estado">
          {(['Todas', ...PROPOSAL_STATUSES] as StatusFilter[]).map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'primary' : 'ghost'}
              size="sm"
              className={`filter-chip ${statusFilter === status ? 'filter-chip--active' : ''}`}
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </Button>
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
        <EmptyState
          icon={<Inbox size={32} aria-hidden="true" />}
          title="No hay propuestas para mostrar"
          description={
            statusFilter === 'Todas'
              ? 'Cuando envíes o recibas una propuesta aparecerá aquí.'
              : `No hay propuestas ${direction.toLowerCase()} con estado “${statusFilter}”.`
          }
        />
      )}
    </section>
  )
}
