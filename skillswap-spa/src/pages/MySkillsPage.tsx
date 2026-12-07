import { useState } from 'react'
import { Layers, Plus } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { SkillCard } from '../components/skills/SkillCard'
import { SkillFormModal } from '../components/skills/SkillFormModal'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Tabs } from '../components/ui/Tabs'
import { useSkillSwap } from '../context/useSkillSwap'
import type { Skill, SkillDraft, SkillType } from '../types'

export function MySkillsPage() {
  const {
    skills,
    student,
    getStudent,
    addSkill,
    updateSkill,
    deleteSkill,
    notify,
  } = useSkillSwap()
  const [activeTab, setActiveTab] = useState<SkillType>('Ofrecida')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Skill | null>(null)
  const [deleting, setDeleting] = useState<Skill | null>(null)

  const mySkills = skills.filter((skill) => skill.ownerId === student.id)
  const visibleSkills = mySkills.filter((skill) => skill.type === activeTab)

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const handleSave = async (draft: SkillDraft) => {
    const success = editing
      ? await updateSkill(editing.id, draft, student.id)
      : await addSkill(draft)

    if (!success) return

    notify(
      editing
        ? `“${draft.name}” se actualizó correctamente.`
        : `“${draft.name}” se publicó correctamente.`,
    )
    setActiveTab(draft.type)
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = async () => {
    if (!deleting) return

    const success = await deleteSkill(deleting.id, student.id)
    if (!success) return

    notify(`“${deleting.name}” se eliminó correctamente.`)
    setDeleting(null)
  }

  const isOfferedTab = activeTab === 'Ofrecida'

  return (
    <section className="page" aria-labelledby="my-skills-title">
      <PageHeader
        id="my-skills-title"
        eyebrow="Tu espacio"
        title="Mis habilidades"
        description="Administra lo que ofreces a la comunidad y lo que te gustaría aprender. Los cambios se reflejan al instante en Explorar."
        action={
          <Button onClick={openCreate}>
            <Plus size={17} aria-hidden="true" /> Agregar habilidad
          </Button>
        }
      />

      <Tabs
        ariaLabel="Tipo de habilidades"
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'Ofrecida',
            label: 'Habilidades Ofrecidas',
            count: mySkills.filter((skill) => skill.type === 'Ofrecida').length,
            controls: 'panel-habilidades',
          },
          {
            id: 'Solicitada',
            label: 'Habilidades Solicitadas',
            count: mySkills.filter((skill) => skill.type === 'Solicitada').length,
            controls: 'panel-habilidades',
          },
        ]}
      />

      <div
        id="panel-habilidades"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="tab-panel"
      >
        {visibleSkills.length > 0 ? (
          <div className="skill-grid">
            {visibleSkills.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                owner={getStudent(skill.ownerId) ?? student}
                isOwn
                mode="manage"
                onEdit={() => {
                  setEditing(skill)
                  setFormOpen(true)
                }}
                onDelete={() => setDeleting(skill)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Layers size={32} aria-hidden="true" />}
            title={
              isOfferedTab
                ? 'Aún no ofreces habilidades'
                : 'Aún no solicitaste habilidades'
            }
            description={
              isOfferedTab
                ? 'Comparte algo que sepas hacer y ayuda a otros estudiantes.'
                : 'Publica lo que quieres aprender para encontrar un compañero de intercambio.'
            }
            actionLabel="Agregar habilidad"
            onAction={openCreate}
          />
        )}
      </div>

      <SkillFormModal
        key={formOpen ? editing?.id ?? `new-${activeTab}` : 'closed'}
        isOpen={formOpen}
        skill={editing}
        defaultType={activeTab}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={deleting !== null}
        title="Eliminar habilidad"
        message={`¿Estás seguro de eliminar “${deleting?.name ?? ''}”? Las propuestas asociadas también se eliminarán.`}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </section>
  )
}
