import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  ArrowLeftRight,
  Compass,
  Layers,
  Menu,
  Send,
  UserRound,
  X,
} from 'lucide-react'
import { useSkillSwap } from '../context/useSkillSwap'

const NAV_ITEMS = [
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/mis-habilidades', label: 'Mis habilidades', icon: Layers },
  { to: '/propuestas', label: 'Propuestas', icon: Send },
  { to: '/perfil', label: 'Mi perfil', icon: UserRound },
] as const

export function Navbar() {
  const { student } = useSkillSwap()
  const [menuOpen, setMenuOpen] = useState(false)

  const initials = student.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <header className="site-header">
      <div className="nav-inner">
        <NavLink to="/explorar" className="brand" aria-label="SkillSwap, inicio">
          <span className="brand-mark" aria-hidden="true">
            <ArrowLeftRight size={22} />
          </span>
          <span className="brand-name">
            Skill<span>Swap</span>
          </span>
        </NavLink>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X size={24} aria-hidden="true" />
          ) : (
            <Menu size={24} aria-hidden="true" />
          )}
        </button>

        <nav
          id="primary-navigation"
          className={`primary-nav ${menuOpen ? 'primary-nav--open' : ''}`}
          aria-label="Navegación principal"
        >
          <ul>
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'nav-link--active' : ''}`
                  }
                >
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-user">
          <span
            className="avatar avatar--sm"
            style={{ backgroundColor: student.avatarColor }}
            aria-hidden="true"
          >
            {initials}
          </span>
          <span className="nav-user-text">
            <strong>{student.name}</strong>
            <small>{student.career}</small>
          </span>
        </div>
      </div>
    </header>
  )
}
