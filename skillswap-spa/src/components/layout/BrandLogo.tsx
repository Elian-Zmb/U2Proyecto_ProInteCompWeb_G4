import { ArrowLeftRight } from 'lucide-react'

/**
 * Marca visual de SkillSwap reutilizada por el encabezado público y el Navbar.
 * El enlace o contenedor externo decide la semántica del bloque.
 */
export function BrandLogo() {
  return (
    <>
      <span className="brand-mark" aria-hidden="true">
        <ArrowLeftRight size={22} />
      </span>
      <span className="brand-name">
        Skill<span>Swap</span>
      </span>
    </>
  )
}
