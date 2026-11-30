import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { SkillCard } from '../components/SkillCard'
import { ProposalFormModal } from '../components/ProposalFormModal'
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

type CategoryFilter = Category | 'Todas'
type LevelFilter = Level | 'Todos'
type TypeFilter = SkillType | 'Todas'

export function ExplorePage() {
  const { skills, students, student, getStudent, createProposal, notify } =
    useSkillSwap()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('Todas')
  const [level, setLevel] = useState<LevelFilter>('Todos')
  const [type, setType] = useState<TypeFilter>('Todas')
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null)

  const filteredSkills = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('es')
    return skills.filter((skill) => {
      const ownerName = getStudent(skill.ownerId)?.name ?? ''
      const matchesSearch =
        !search ||
        [skill.name, skill.description, skill.category, ownerName].some((value) =>
          value.toLocaleLowerCase('es').includes(search),
        )
      return (
        matchesSearch &&
        (category === 'Todas' || skill.category === category) &&
        (level === 'Todos' || skill.level === level) &&
        (type === 'Todas' || skill.type === type)
      )
    })
  }, [skills, query, category, level, type, getStudent])

  const hasFilters = Boolean(query) || category !== 'Todas' || level !== 'Todos' || type !== 'Todas'

  const clearFilters = () => {
    setQuery('')
    setCategory('Todas')
    setLevel('Todos')
    setType('Todas')
  }

  const handleProposalSave = (draft: ProposalDraft) => {
    if (!selectedSkill) return
    createProposal(selectedSkill.id, draft)
    notify('Propuesta enviada correctamente.')
    setSelectedSkill(null)
  }

  return (
    <section className="page" aria-labelledby="explore-title">
      <header className="page-header">
        <div>
          <span className="eyebrow">Comunidad SkillSwap</span>
          <h1 id="explore-title">Explorar habilidades</h1>
          <p>
            Descubre lo que tus compañeros pueden enseñarte y lo que están
            buscando aprender.
          </p>
        </div>
        <Link to="/mis-habilidades" className="button button--primary">
          <Plus size={17} aria-hidden="true" /> Publicar habilidad
        </Link>
      </header>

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
              onChange={(event) => setCategory(event.target.value as CategoryFilter)}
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
          <button
            type="button"
            className="button button--ghost filter-clear"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            <RotateCcw size={15} aria-hidden="true" /> Limpiar
          </button>
        </div>
      </div>

      <div className="results-line" role="status">
        <strong>{filteredSkills.length}</strong>{' '}
        {filteredSkills.length === 1 ? 'habilidad encontrada' : 'habilidades encontradas'}
      </div>

      {filteredSkills.length > 0 ? (
        <div className="skill-grid">
          {filteredSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              owner={getStudent(skill.ownerId) ?? students[0]}
              isOwn={skill.ownerId === student.id}
              onPropose={() => setSelectedSkill(skill)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <Search size={32} aria-hidden="true" />
          <h2>No encontramos habilidades</h2>
          <p>Prueba con otros filtros o busca una palabra clave diferente.</p>
          <button type="button" className="button button--primary" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </div>
      )}

      <ProposalFormModal
        key={selectedSkill?.id ?? 'closed'}
        open={selectedSkill !== null}
        targetSkill={selectedSkill}
        targetOwner={selectedSkill ? getStudent(selectedSkill.ownerId) : undefined}
        onClose={() => setSelectedSkill(null)}
        onSave={handleProposalSave}
      />
    </section>
  )
}
