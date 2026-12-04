import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { ProposalFormModal } from '../components/proposals/ProposalFormModal'
import { StudentExploreCard } from '../components/skills/StudentExploreCard'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { useSkillSwap } from '../context/useSkillSwap'
import {
  CATEGORIES,
  LEVELS,
  SKILL_TYPES,
  type Category,
  type Level,
  type ProposalDraft,
  type Skill,
  type SkillType,
} from '../types'
import { filterSkills } from '../utils/filterSkills'
import { groupSkillsByStudent } from '../utils/groupSkillsByStudent'

type CategoryFilter = Category | 'Todas'
type LevelFilter = Level | 'Todos'
type TypeFilter = SkillType | 'Todas'

export function ExplorePage() {
  const navigate = useNavigate()
  const { skills, student, getStudent, createProposal, notify } = useSkillSwap()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('Todas')
  const [level, setLevel] = useState<LevelFilter>('Todos')
  const [type, setType] = useState<TypeFilter>('Todas')
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null)

  const filteredSkills = useMemo(
    () =>
      filterSkills(
        skills,
        { query, category, level, type, excludeOwnerId: student.id },
        (ownerId) => getStudent(ownerId)?.name ?? '',
      ),
    [skills, query, category, level, type, student.id, getStudent],
  )

  const studentGroups = useMemo(
    () => groupSkillsByStudent(filteredSkills, getStudent),
    [filteredSkills, getStudent],
  )

  const hasFilters =
    Boolean(query) ||
    category !== 'Todas' ||
    level !== 'Todos' ||
    type !== 'Todas'

  const clearFilters = () => {
    setQuery('')
    setCategory('Todas')
    setLevel('Todos')
    setType('Todas')
  }

  const handleProposalSave = async (draft: ProposalDraft) => {
    const success = await createProposal(draft)
    if (!success) return

    notify('Propuesta enviada correctamente.')
    setSelectedSkill(null)
  }

  return (
    <section className="page" aria-labelledby="explore-title">
      <PageHeader
        id="explore-title"
        eyebrow="Comunidad SkillSwap"
        title="Explorar habilidades"
        description="Descubre lo que tus compañeros pueden enseñarte y lo que están buscando aprender."
        action={
          <Button onClick={() => navigate('/mis-habilidades')}>
            <Plus size={17} aria-hidden="true" /> Publicar habilidad
          </Button>
        }
      />

      <div className="filter-panel card">
        <div className="search-box">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, palabra clave o estudiante..."
            aria-label="Buscar habilidades"
          />
        </div>
        <div className="filter-row">
          <div className="filter-item">
            <label htmlFor="filter-type">
              <SlidersHorizontal size={15} aria-hidden="true" /> Tipo
            </label>
            <select
              id="filter-type"
              value={type}
              onChange={(event) => setType(event.target.value as TypeFilter)}
            >
              <option value="Todas">Todas</option>
              {SKILL_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}s
                </option>
              ))}
            </select>
          </div>
          <div className="filter-item">
            <label htmlFor="filter-category">Categoría</label>
            <select
              id="filter-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CategoryFilter)
              }
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-item">
            <label htmlFor="filter-level">Nivel</label>
            <select
              id="filter-level"
              value={level}
              onChange={(event) => setLevel(event.target.value as LevelFilter)}
            >
              <option value="Todos">Todos los niveles</option>
              {LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <Button
            variant="ghost"
            className="filter-clear"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            <RotateCcw size={15} aria-hidden="true" /> Limpiar
          </Button>
        </div>
      </div>

      <div className="results-line" role="status">
        <strong>{studentGroups.length}</strong>{' '}
        {studentGroups.length === 1 ? 'estudiante' : 'estudiantes'} ·{' '}
        <strong>{filteredSkills.length}</strong>{' '}
        {filteredSkills.length === 1 ? 'habilidad' : 'habilidades'} encontradas
      </div>

      {studentGroups.length > 0 ? (
        <div className="student-explore-grid">
          {studentGroups.map((group) => (
            <StudentExploreCard
              key={group.student.id}
              group={group}
              onPropose={setSelectedSkill}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Search size={32} aria-hidden="true" />}
          title="No encontramos habilidades"
          description="Prueba con otros filtros o busca una palabra clave diferente."
          actionLabel="Limpiar filtros"
          onAction={clearFilters}
        />
      )}

      <ProposalFormModal
        key={selectedSkill?.id ?? 'closed'}
        isOpen={selectedSkill !== null}
        targetSkill={selectedSkill}
        targetOwner={
          selectedSkill ? getStudent(selectedSkill.ownerId) : undefined
        }
        onClose={() => setSelectedSkill(null)}
        onSave={handleProposalSave}
      />
    </section>
  )
}
