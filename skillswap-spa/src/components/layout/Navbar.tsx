import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  Compass,
  Layers,
  LogOut,
  Menu,
  Send,
  UserRound,
  X,
} from 'lucide-react'
import { useSkillSwap } from '../../context/useSkillSwap'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'

const NAV_ITEMS = [
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/mis-habilidades', label: 'Mis habilidades', icon: Layers },
  { to: '/propuestas', label: 'Propuestas', icon: Send },
  { to: '/perfil', label: 'Mi perfil', icon: UserRound },
] as const

export function Navbar() {
  const navigate = useNavigate()
  const { student, logout } = useSkillSwap()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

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

        <Button
          variant="ghost"
          size="sm"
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
        </Button>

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
          <Avatar name={student.name} color={student.avatarColor} size="sm" />
          <span className="nav-user-text">
            <strong>{student.name}</strong>
            <small>{student.career}</small>
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="nav-logout-btn"
            onClick={() => void handleLogout()}
            aria-label="Cerrar sesión"
          >
            <LogOut size={16} aria-hidden="true" />
            <span className="nav-logout-label">Cerrar sesión</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
