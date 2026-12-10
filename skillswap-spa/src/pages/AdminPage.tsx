import { useMemo, useState } from 'react'
import {
  Layers,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Tabs } from '../components/ui/Tabs'
import { useSkillSwap } from '../context/useSkillSwap'
import type { AccountStatus, Skill, Student } from '../types'

type AdminTab = 'users' | 'skills'

interface StatusTarget {
  student: Student
  status: AccountStatus
}

function normalize(value: string): string {
  return value.trim().toLowerCase()
}

function matches(values: Array<string | undefined>, term: string): boolean {
  return values.some((value) => normalize(value ?? '').includes(term))
}

function StatusBadge({ student }: { student: Student }) {
  const suspended = student.status === 'suspended'
  return (
    <Badge
      label={suspended ? 'Suspendido' : 'Activo'}
      variant={suspended ? 'danger' : 'success'}
    />
  )
}

function RoleBadge({ student }: { student: Student }) {
  return student.role === 'admin' ? (
    <Badge
      label="Admin"
      variant="primary"
      icon={<ShieldCheck size={13} aria-hidden="true" />}
    />
  ) : (
    <Badge label="Estudiante" variant="neutral" />
  )
}

export function AdminPage() {
  const {
    students,
    skills,
    student,
    getStudent,
    setUserStatus,
    moderateDeleteSkill,
    notify,
  } = useSkillSwap()
  const [activeTab, setActiveTab] = useState<AdminTab>('users')
  const [userQuery, setUserQuery] = useState('')
  const [skillQuery, setSkillQuery] = useState('')
  const [statusTarget, setStatusTarget] = useState<StatusTarget | null>(null)
  const [skillTarget, setSkillTarget] = useState<Skill | null>(null)

  const visibleStudents = useMemo(() => {
    const term = normalize(userQuery)
    if (!term) return students
    return students.filter((item) =>
      matches([item.name, item.email, item.career], term),
    )
  }, [students, userQuery])

  const visibleSkills = useMemo(() => {
    const term = normalize(skillQuery)
    if (!term) return skills
    return skills.filter((skill) =>
      matches(
        [
          skill.name,
          getStudent(skill.ownerId)?.name,
          skill.type,
          skill.category,
          skill.level,
        ],
        term,
      ),
    )
  }, [skills, skillQuery, getStudent])

  const openStatusDialog = (target: Student) => {
    setStatusTarget({
      student: target,
      status: target.status === 'suspended' ? 'active' : 'suspended',
    })
  }

  const handleStatusConfirm = async () => {
    if (!statusTarget) return
    const target = statusTarget
    setStatusTarget(null)
    const success = await setUserStatus(target.student.id, target.status)
    if (success) {
      notify(
        target.status === 'suspended'
          ? `${target.student.name} fue suspendido/a.`
          : `${target.student.name} fue reactivado/a.`,
      )
    }
  }

  const handleSkillConfirm = async () => {
    if (!skillTarget) return
    const target = skillTarget
    setSkillTarget(null)
    const success = await moderateDeleteSkill(target.id)
    if (success) {
      notify(`Publicación “${target.name}” eliminada por moderación.`, 'info')
    }
  }

  const statusButton = (item: Student) => {
    if (item.id === student.id) {
      return <span className="admin-self-note">Tu cuenta</span>
    }

    const suspended = item.status === 'suspended'
    return (
      <Button
        variant={suspended ? 'accept' : 'danger'}
        size="sm"
        onClick={() => openStatusDialog(item)}
      >
        {suspended ? (
          <UserCheck size={15} aria-hidden="true" />
        ) : (
          <UserX size={15} aria-hidden="true" />
        )}
        {suspended ? 'Reactivar' : 'Suspender'}
      </Button>
    )
  }

  const usersPanelId = 'panel-admin-users'
  const skillsPanelId = 'panel-admin-skills'
  const suspendedCount = students.filter(
    (item) => item.status === 'suspended',
  ).length

  return (
    <section className="page admin-page" aria-labelledby="admin-title">
      <PageHeader
        id="admin-title"
        eyebrow="Administración"
        title="Gestión de la comunidad"
        description="Administra el estado de las cuentas y retira publicaciones que no cumplan las normas de SkillSwap."
        action={
          <Badge
            label="Acceso de administrador"
            variant="primary"
            icon={<ShieldCheck size={15} aria-hidden="true" />}
          />
        }
      />

      <Tabs
        ariaLabel="Secciones de administración"
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'users',
            label: 'Gestión de usuarios',
            count: students.length,
            controls: usersPanelId,
          },
          {
            id: 'skills',
            label: 'Moderación de publicaciones',
            count: skills.length,
            controls: skillsPanelId,
          },
        ]}
      />

      {activeTab === 'users' ? (
        <div
          id={usersPanelId}
          role="tabpanel"
          aria-labelledby="tab-users"
          className="tab-panel"
        >
          <div className="admin-toolbar">
            <div className="search-box">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={userQuery}
                onChange={(event) => setUserQuery(event.target.value)}
                placeholder="Buscar por nombre, correo o carrera..."
                aria-label="Buscar usuarios"
              />
            </div>
            <span className="admin-count" role="status">
              {visibleStudents.length} de {students.length} cuentas
              {suspendedCount > 0 ? ` · ${suspendedCount} suspendidas` : ''}
            </span>
          </div>

          {visibleStudents.length > 0 ? (
            <>
              <div className="table-wrap admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Estudiante</th>
                      <th scope="col">Correo</th>
                      <th scope="col">Carrera</th>
                      <th scope="col">Rol</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-person">
                            <Avatar
                              name={item.name}
                              color={item.avatarColor}
                              size="sm"
                            />
                            <strong>{item.name}</strong>
                          </div>
                        </td>
                        <td className="table-muted">{item.email}</td>
                        <td className="table-muted">{item.career}</td>
                        <td>
                          <RoleBadge student={item} />
                        </td>
                        <td>
                          <StatusBadge student={item} />
                        </td>
                        <td>
                          <div className="admin-actions">
                            {statusButton(item)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="admin-cards">
                {visibleStudents.map((item) => (
                  <article key={item.id} className="card admin-card">
                    <header className="admin-card-head">
                      <div className="admin-person">
                        <Avatar
                          name={item.name}
                          color={item.avatarColor}
                          size="sm"
                        />
                        <strong>{item.name}</strong>
                      </div>
                      <StatusBadge student={item} />
                    </header>
                    <dl className="admin-card-facts">
                      <div>
                        <dt>Correo</dt>
                        <dd>{item.email}</dd>
                      </div>
                      <div>
                        <dt>Carrera</dt>
                        <dd>{item.career}</dd>
                      </div>
                      <div>
                        <dt>Rol</dt>
                        <dd>
                          <RoleBadge student={item} />
                        </dd>
                      </div>
                    </dl>
                    <div className="admin-card-actions">
                      {statusButton(item)}
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="Sin coincidencias"
              description="No se encontraron cuentas con ese criterio de búsqueda."
              icon={<Users size={28} aria-hidden="true" />}
            />
          )}
        </div>
      ) : (
        <div
          id={skillsPanelId}
          role="tabpanel"
          aria-labelledby="tab-skills"
          className="tab-panel"
        >
          <div className="admin-toolbar">
            <div className="search-box">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={skillQuery}
                onChange={(event) => setSkillQuery(event.target.value)}
                placeholder="Buscar por título, autor, tipo o categoría..."
                aria-label="Buscar publicaciones"
              />
            </div>
            <span className="admin-count" role="status">
              {visibleSkills.length} de {skills.length} publicaciones
            </span>
          </div>

          {visibleSkills.length > 0 ? (
            <>
              <div className="table-wrap admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Publicación</th>
                      <th scope="col">Autor</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Categoría</th>
                      <th scope="col">Nivel</th>
                      <th scope="col">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSkills.map((skill) => (
                      <tr key={skill.id}>
                        <td>
                          <strong>{skill.name}</strong>
                          <small>{skill.description}</small>
                        </td>
                        <td className="table-muted">
                          {getStudent(skill.ownerId)?.name ?? 'Estudiante'}
                        </td>
                        <td>
                          <Badge
                            label={skill.type}
                            variant={
                              skill.type === 'Ofrecida' ? 'success' : 'primary'
                            }
                          />
                        </td>
                        <td className="table-muted">{skill.category}</td>
                        <td className="table-muted">{skill.level}</td>
                        <td>
                          <div className="admin-actions">
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setSkillTarget(skill)}
                            >
                              <Trash2 size={15} aria-hidden="true" /> Eliminar
                              publicación
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="admin-cards">
                {visibleSkills.map((skill) => (
                  <article key={skill.id} className="card admin-card">
                    <header className="admin-card-head">
                      <div className="admin-skill-title">
                        <strong>{skill.name}</strong>
                        <small>
                          {getStudent(skill.ownerId)?.name ?? 'Estudiante'}
                        </small>
                      </div>
                      <Badge
                        label={skill.type}
                        variant={
                          skill.type === 'Ofrecida' ? 'success' : 'primary'
                        }
                      />
                    </header>
                    <p className="admin-skill-description">
                      {skill.description}
                    </p>
                    <dl className="admin-card-facts">
                      <div>
                        <dt>Categoría</dt>
                        <dd>{skill.category}</dd>
                      </div>
                      <div>
                        <dt>Nivel</dt>
                        <dd>{skill.level}</dd>
                      </div>
                    </dl>
                    <div className="admin-card-actions">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setSkillTarget(skill)}
                      >
                        <Trash2 size={15} aria-hidden="true" /> Eliminar
                        publicación
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="Sin coincidencias"
              description="No se encontraron publicaciones con ese criterio de búsqueda."
              icon={<Layers size={28} aria-hidden="true" />}
            />
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={statusTarget !== null}
        title={
          statusTarget?.status === 'suspended'
            ? 'Suspender cuenta'
            : 'Reactivar cuenta'
        }
        message={
          statusTarget?.status === 'suspended'
            ? `¿Suspender la cuenta de ${statusTarget?.student.name}? No podrá iniciar sesión hasta que la reactives.`
            : `¿Reactivar la cuenta de ${statusTarget?.student.name}? Podrá volver a iniciar sesión en SkillSwap.`
        }
        confirmLabel={
          statusTarget?.status === 'suspended' ? 'Suspender' : 'Reactivar'
        }
        onClose={() => setStatusTarget(null)}
        onConfirm={() => void handleStatusConfirm()}
      />

      <ConfirmDialog
        isOpen={skillTarget !== null}
        title="Eliminar publicación"
        message={`Se eliminará “${skillTarget?.name}” y las propuestas asociadas. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar publicación"
        onClose={() => setSkillTarget(null)}
        onConfirm={() => void handleSkillConfirm()}
      />
    </section>
  )
}
