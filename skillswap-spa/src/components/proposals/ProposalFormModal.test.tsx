import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Skill, Student } from '../../types'
import { ProposalFormModal } from './ProposalFormModal'

const { mockUseSkillSwap } = vi.hoisted(() => ({
  mockUseSkillSwap: vi.fn(),
}))

vi.mock('../../context/useSkillSwap', () => ({
  useSkillSwap: mockUseSkillSwap,
}))

const student: Student = {
  id: 'ana',
  name: 'Ana Valencia',
  email: 'ana@espe.edu.ec',
  password: 'espe2026',
  career: 'Ingeniería de Sistemas',
  interests: ['React'],
  description: 'Estudiante de sistemas.',
  avatarColor: '#4f46e5',
  whatsapp: '593991234567',
}

const luis: Student = {
  id: 'luis',
  name: 'Luis Cañizares',
  email: 'luis@espe.edu.ec',
  password: 'espe2026',
  career: 'Ingeniería de Sistemas',
  interests: ['Figma'],
  description: 'Diseñador de interfaces.',
  avatarColor: '#0ea5e9',
  whatsapp: '593987654321',
}

const maria: Student = {
  id: 'maria',
  name: 'María Rojas',
  email: 'maria@espe.edu.ec',
  password: 'espe2026',
  career: 'Bases de Datos',
  interests: ['SQL'],
  description: 'Estudiante de bases de datos.',
  avatarColor: '#ec4899',
  whatsapp: '593998765432',
}

function makeSkill(
  overrides: Partial<Skill> &
    Pick<Skill, 'id' | 'ownerId' | 'name' | 'type'>,
): Skill {
  return {
    category: 'Programación',
    level: 'Intermedio',
    description: 'Descripción de prueba para la habilidad.',
    createdAt: '2026-10-12T09:00:00',
    ...overrides,
  }
}

const myReact = makeSkill({
  id: 'my-react',
  ownerId: student.id,
  name: 'React con TypeScript',
  type: 'Ofrecida',
})
const myFigma = makeSkill({
  id: 'my-figma',
  ownerId: student.id,
  name: 'Figma básico',
  type: 'Solicitada',
  category: 'Diseño Gráfico',
})
const luisFigma = makeSkill({
  id: 'luis-figma',
  ownerId: luis.id,
  name: 'Diseño UI en Figma',
  type: 'Ofrecida',
  category: 'Diseño Gráfico',
  level: 'Avanzado',
})
const luisReact = makeSkill({
  id: 'luis-react',
  ownerId: luis.id,
  name: 'Fundamentos de React',
  type: 'Solicitada',
})
const mariaRequested = makeSkill({
  id: 'maria-requested',
  ownerId: maria.id,
  name: 'SQL desde cero',
  type: 'Solicitada',
  category: 'Bases de Datos',
})

const skills = [myReact, myFigma, luisFigma, luisReact, mariaRequested]

beforeEach(() => {
  mockUseSkillSwap.mockReturnValue({ skills, student })
})

function renderModal(targetSkill: Skill, targetOwner: Student) {
  const onSave = vi.fn()

  render(
    <ProposalFormModal
      isOpen
      targetSkill={targetSkill}
      targetOwner={targetOwner}
      onClose={vi.fn()}
      onSave={onSave}
    />,
  )

  return onSave
}

describe('ProposalFormModal', () => {
  it('cuando la habilidad objetivo es ofrecida, pide una habilidad propia', async () => {
    const user = userEvent.setup()
    const onSave = renderModal(luisFigma, luis)

    expect(
      screen.getByRole('heading', { name: 'Proponer intercambio' }),
    ).toBeVisible()
    expect(screen.getByText('Tú ofreces')).toBeVisible()
    expect(screen.getByText('Te interesa')).toBeVisible()
    expect(screen.getByText('de Luis Cañizares')).toBeVisible()

    const select = screen.getByLabelText(/Habilidad tuya que ofreces/)
    expect(
      screen.getByRole('option', { name: /React con TypeScript/ }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: /Figma básico/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: /Diseño UI en Figma/ }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Enviar propuesta/i }))

    expect(
      screen.getByText('Selecciona una habilidad tuya para ofrecer.'),
    ).toBeVisible()
    expect(
      screen.getByText('Escribe un mensaje o tu disponibilidad.'),
    ).toBeVisible()
    expect(onSave).not.toHaveBeenCalled()

    await user.selectOptions(select, 'my-react')
    await user.type(
      screen.getByLabelText(/Mensaje y disponibilidad/),
      'Puedo enseñarte React el martes por la tarde.',
    )
    await user.click(screen.getByRole('button', { name: /Enviar propuesta/i }))

    expect(onSave).toHaveBeenCalledWith({
      offeredSkillId: 'my-react',
      offeredSkillName: 'React con TypeScript',
      requestedSkillId: 'luis-figma',
      requestedSkillName: 'Diseño UI en Figma',
      counterpartId: 'luis',
      message: 'Puedo enseñarte React el martes por la tarde.',
    })
  })

  it('cuando la habilidad objetivo es solicitada, ofrece enseñarla y pide una del otro', async () => {
    const user = userEvent.setup()
    const onSave = renderModal(luisReact, luis)

    expect(
      screen.getByRole('heading', { name: 'Ofrecer enseñanza' }),
    ).toBeVisible()
    expect(screen.getByText('Tú enseñas / ofreces')).toBeVisible()
    expect(screen.getByText('A cambio te interesa')).toBeVisible()
    expect(screen.getByText('Solicitado por Luis Cañizares')).toBeVisible()

    const select = screen.getByLabelText(
      /Habilidad de Luis Cañizares que te interesa/,
    )
    expect(
      screen.getByRole('option', { name: /Diseño UI en Figma/ }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: /React con TypeScript/ }),
    ).not.toBeInTheDocument()

    await user.selectOptions(select, 'luis-figma')
    await user.type(
      screen.getByLabelText(/Mensaje y disponibilidad/),
      'Te enseño React y tú me ayudas con Figma.',
    )
    await user.click(screen.getByRole('button', { name: /Enviar propuesta/i }))

    expect(onSave).toHaveBeenCalledWith({
      offeredSkillId: 'luis-react',
      offeredSkillName: 'Fundamentos de React',
      requestedSkillId: 'luis-figma',
      requestedSkillName: 'Diseño UI en Figma',
      counterpartId: 'luis',
      message: 'Te enseño React y tú me ayudas con Figma.',
    })
  })

  it('usa tus habilidades solicitadas si el otro estudiante no ofrece nada', async () => {
    const user = userEvent.setup()
    const onSave = renderModal(mariaRequested, maria)

    expect(
      screen.getByText(/aún no publica habilidades ofrecidas/i),
    ).toBeVisible()

    const select = screen.getByLabelText(/Habilidad de tu lista de deseos/)
    expect(
      screen.getByRole('option', { name: /Figma básico/ }),
    ).toBeInTheDocument()

    await user.selectOptions(select, 'my-figma')
    await user.type(
      screen.getByLabelText(/Mensaje y disponibilidad/),
      'Puedo enseñarte SQL y tú me ayudas con Figma.',
    )
    await user.click(screen.getByRole('button', { name: /Enviar propuesta/i }))

    expect(onSave).toHaveBeenCalledWith({
      offeredSkillId: 'maria-requested',
      offeredSkillName: 'SQL desde cero',
      requestedSkillId: 'my-figma',
      requestedSkillName: 'Figma básico',
      counterpartId: 'maria',
      message: 'Puedo enseñarte SQL y tú me ayudas con Figma.',
    })
  })

  it('muestra un texto claro cuando no hay habilidades disponibles', () => {
    mockUseSkillSwap.mockReturnValue({ skills: [luisReact], student })

    renderModal(luisReact, luis)

    expect(screen.getByRole('status')).toHaveTextContent(
      'no tiene habilidades ofrecidas y tú no tienes habilidades solicitadas',
    )
    expect(
      screen.queryByRole('button', { name: /Enviar propuesta/i }),
    ).not.toBeInTheDocument()
  })
})
