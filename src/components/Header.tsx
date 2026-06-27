import { CrocLogo } from '../assets/CrocLogo'

interface HeaderProps {
  onMenuClick?: () => void
  transparent?: boolean
}

export function Header({ onMenuClick, transparent = false }: HeaderProps) {
  return (
    <header className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 ${transparent ? '' : 'bg-transparent'}`}>
      {/* Hamburger */}
      <button
        onClick={onMenuClick}
        className="text-white p-1"
        aria-label="Menu"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Logo */}
      <a
        href="https://www.lacoste.com"
        target="_blank"
        rel="noopener noreferrer"
        className="text-white"
        aria-label="Lacoste"
      >
        <CrocLogo className="h-9 w-auto text-white" />
      </a>

      {/* Profile */}
      <a
        href="https://membersexperience.lacoste.com"
        target="_blank"
        rel="noopener noreferrer"
        className="text-white"
        aria-label="Profile"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20 C4 16 7.6 13 12 13 C16.4 13 20 16 20 20" />
        </svg>
      </a>
    </header>
  )
}
