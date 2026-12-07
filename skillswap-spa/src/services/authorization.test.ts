import { beforeEach, describe, expect, it } from 'vitest'
import type { SkillDraft } from '../types'
import * as proposalsService from './proposalsService'
import * as skillsService from './skillsService'

const updatedSkill: SkillDraft = {
  name: 'React avanzado',
  category: 'Programación',
  level: 'Avanzado',
  type: 'Ofrecida',
  description: 'Componentes, hooks y patrones avanzados con TypeScript.',
}

describe('autorización de habilidades', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('impide editar una habilidad ajena', async () => {
    await expect(
      skillsService.update('sk-1', updatedSkill, 'est-luis'),
    ).rejects.toThrow('No puedes editar una habilidad que no te pertenece.')
  })

  it('impide eliminar una habilidad ajena', async () => {
    await expect(skillsService.remove('sk-1', 'est-luis')).rejects.toThrow(
      'No puedes eliminar una habilidad que no te pertenece.',
    )
  })

  it('permite editar y eliminar las habilidades propias', async () => {
    const updated = await skillsService.update('sk-1', updatedSkill, 'est-ana')
    expect(updated?.name).toBe('React avanzado')

    const removed = await skillsService.remove('sk-1', 'est-ana')
    expect(removed).toBe(true)
  })
})

describe('autorización de propuestas', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('impide aceptar una propuesta que el usuario no recibió', async () => {
    await expect(
      proposalsService.updateStatus('pr-1', 'Aceptada', 'est-maria'),
    ).rejects.toThrow('Solo el estudiante receptor puede responder esta propuesta.')
  })

  it('permite al receptor aceptar una propuesta pendiente', async () => {
    const updated = await proposalsService.updateStatus(
      'pr-1',
      'Aceptada',
      'est-luis',
    )

    expect(updated?.status).toBe('Aceptada')
  })

  it('impide responder una propuesta que ya no está pendiente', async () => {
    await expect(
      proposalsService.updateStatus('pr-2', 'Rechazada', 'est-diego'),
    ).rejects.toThrow(
      'Esta propuesta ya fue respondida y no puede cambiar de estado.',
    )
  })
})
