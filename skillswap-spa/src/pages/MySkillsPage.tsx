import { useState } from 'react'
import { Layers, Plus } from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { SkillCard } from '../components/SkillCard'
import { SkillFormModal } from '../components/SkillFormModal'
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

  const openEdit = (skill: Skill) => {
    setEditing(skill)
    setFormOpen(true)
  }

  const handleSave = (draft: SkillDraft) => {
    if (editing) {
      updateSkill(editing.id, draft)
      notify(`“${draft.name}” se actualizó correctamente.`)
    } else {
      addSkill(draft)
      notify(`“${draft.name}” se publicó correctamente.`)
    }
    setActiveTab(draft.type)
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) return
    deleteSkill(deleting.id)
    notify(`“${deleting.name}” se eliminó correctamente.`)
    setDeleting(null)
  }

  return (
    <section className="page" aria-labelledby="my-skills-title">
      <header className="page-header">
        <div>
          <span className="eyebrow">Tu espacio</span>
          <h1 id="my-skills-title">Mis habilidades</h1>
          <p>
            Administra lo que ofreces a la comunidad y lo que te gustaría
            aprender. Los cambios se reflejan al instante en Explorar.
          </p>
        </div>
        <button type="button" className="button button--primary" onClick={openCreate}>
          <Plus size={17} aria-hidden="true" /> Agregar habilidad
        </button>
      </header>

      <div className="tabs" role="tablist" aria-label="Tipo de habilidades">
        {(['Ofrecida', 'Solicitada'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`tab-${tab}`}
            aria-selected={activeTab === tab}
            aria-controls="panel-habilidades"
            className={`tab ${activeTab === tab ? 'tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'Ofrecida' ? 'Habilidades Ofrecidas' : 'Habilidades Solicitadas'}
            <span className="tab-count">
              {mySkills.filter((skill) => skill.type === tab).length}
            </span>
          </button>
        ))}
      </div>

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
                onEdit={() => openEdit(skill)}
                onDelete={() => setDeleting(skill)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state card">
            <Layers size={32} aria-hidden="true" />
            <h2>
              {activeTab === 'Ofrecida'
                ? 'Aún no ofreces habilidades'
                : 'Aún no solicitaste habilidades'}
            </h2>
            <p>
              {activeTab === 'Ofrecida'
                ? 'Comparte algo que sepas hacer y ayuda a otros estudiantes.'
                : 'Publica lo que quieres aprender para encontrar un compañero de intercambio.'}
            </p>
            <button type="button" className="button button--primary" onClick={openCreate}>
              <Plus size={16} aria-hidden="true" /> Agregar habilidad
            </button>
          </div>
        )}
      </div>

      <SkillFormModal
        key={formOpen ? (editing?.id ?? `new-${activeTab}`) : 'closed'}
        open={formOpen}
        skill={editing}
        defaultType={activeTab}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Eliminar habilidad"
        message={`¿Estás seguro de eliminar “${deleting?.name ?? ''}”? Las propuestas asociadas también se eliminarán.`}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </section>
  )
}
