import { beforeEach, describe, expect, it } from 'vitest'
import * as authService from './authService'
import * as proposalsService from './proposalsService'
import * as skillsService from './skillsService'
import * as studentsService from './studentsService'

const ADMIN_ID = 'est-admin'
const STUDENT_ID = 'est-luis'
const SUSPENDED_MESSAGE =
  'Tu cuenta está suspendida. Contacta al administrador de SkillSwap.'

describe('autorización de administración (RF12)', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('impide que un estudiante cambie el estado de una cuenta', async () => {
    await expect(
      studentsService.setAccountStatus(STUDENT_ID, 'suspended', 'est-ana'),
    ).rejects.toThrow(
      'Solo un administrador puede cambiar el estado de las cuentas.',
    )
    expect((await studentsService.getById(STUDENT_ID))?.status).toBe('active')
  })

  it('permite al administrador suspender y reactivar una cuenta', async () => {
    const suspended = await studentsService.setAccountStatus(
      STUDENT_ID,
      'suspended',
      ADMIN_ID,
    )
    expect(suspended?.status).toBe('suspended')
    expect((await studentsService.getById(STUDENT_ID))?.status).toBe(
      'suspended',
    )

    const reactivated = await studentsService.setAccountStatus(
      STUDENT_ID,
      'active',
      ADMIN_ID,
    )
    expect(reactivated?.status).toBe('active')
    expect((await studentsService.getById(STUDENT_ID))?.status).toBe('active')
  })

  it('impide que el administrador suspenda su propia cuenta', async () => {
    await expect(
      studentsService.setAccountStatus(ADMIN_ID, 'suspended', ADMIN_ID),
    ).rejects.toThrow(
      'No puedes suspender tu propia cuenta de administrador.',
    )
    expect((await studentsService.getById(ADMIN_ID))?.status).toBe('active')
  })

  it('bloquea el inicio de sesión de una cuenta suspendida', async () => {
    await studentsService.setAccountStatus(STUDENT_ID, 'suspended', ADMIN_ID)

    await expect(
      authService.login('luis.canizares@espe.edu.ec', 'espe2026'),
    ).rejects.toThrow(SUSPENDED_MESSAGE)
    await expect(authService.loginAsStudent(STUDENT_ID)).rejects.toThrow(
      SUSPENDED_MESSAGE,
    )
    expect(await authService.getSessionStudentId()).toBeNull()
  })

  it('impide que un estudiante modere publicaciones', async () => {
    await expect(skillsService.moderateRemove('sk-5', 'est-ana')).rejects.toThrow(
      'Solo un administrador puede moderar publicaciones.',
    )
    expect((await skillsService.getAll()).some((skill) => skill.id === 'sk-5')).toBe(
      true,
    )
  })

  it('permite al administrador eliminar una publicación y sus propuestas', async () => {
    const removed = await skillsService.moderateRemove('sk-5', ADMIN_ID)
    expect(removed).toBe(true)

    const skills = await skillsService.getAll()
    const proposals = await proposalsService.getAll()
    expect(skills.some((skill) => skill.id === 'sk-5')).toBe(false)
    expect(
      proposals.some(
        (proposal) =>
          proposal.offeredSkillId === 'sk-5' ||
          proposal.requestedSkillId === 'sk-5',
      ),
    ).toBe(false)
    expect(proposals.map((proposal) => proposal.id)).not.toContain('pr-1')
    expect(proposals.map((proposal) => proposal.id)).not.toContain('pr-3')
  })
})
