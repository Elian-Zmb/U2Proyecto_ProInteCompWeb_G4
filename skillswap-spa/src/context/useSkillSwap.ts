import { useContext } from 'react'
import { SkillSwapContext } from './skillSwapStore'

export function useSkillSwap() {
  const context = useContext(SkillSwapContext)
  if (!context) {
    throw new Error('useSkillSwap debe usarse dentro de SkillSwapProvider')
  }
  return context
}
