/**
 * Sidebar di navigazione principale.
 * Desktop: fissa a sinistra, 260px.
 * Mobile: nascosta, aperta via hamburger.
 * Sezioni Lore: caricate dinamicamente da Supabase.
 */

import { useState }                      from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LoreSectionFormModal }          from '@/components/forms/LoreSectionFormModal'
import { useWorldStore }                 from '@/stores/world-store'
import { useAuth }                       from '@/hooks/useAuth'

interface NavItem { to: string; icon: string; label: string }

const NAV_MAIN: NavItem[] = [
  { to: '/',                    icon: '🏠', label: 'Home Page'              },
  { to: '/world-map',           icon: '🗺️', label: 'Cartina del Continente' },
  { to: '/cities',              icon: '🏰', label: 'Città'                  },
  { to: '/altri-luoghi',        icon: '🏕️', label: 'Altri Luoghi'           },
  { to: '/gilda-dei-frammenti', icon: '⚔️', label: 'Gilda dei Frammenti'    },
  { to: '/characters',          icon: '👥', label: 'Personaggi'             },
]

interface SidebarProps { isOpen: boolean; onClose: () => void }

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location  = useLocation()
  const navigate  = useNavigate()
  const { isAuthenticated, loading: authLoading, logout } = useAuth()
  const { loreSections } = useWorldStore()
  const [newSectionOpen, setNewSectionOpen] = useState(false)

  async function handleLogout() { await logout(); onClose() }

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 z-30 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <LoreSectionFormModal isOpen={newSectionOpen} onClose={() => setNewSectionOpen(false)} />

      <aside className={[
        'fixed top-0 left-0 h-full z-40 flex flex-col',
        'bg-bg-card border-r border-border-dark',
        'transition-transform duration-300 ease-out',
        'w-[260px]',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0',
      ].join(' ')}>

        {/* Logo */}
        <div className="flex-shrink-0 px-6 py-7 border-b border-border-dark">
          <NavLink to="/" onClick={onClose} className="block group">
            <div className="flex items-center gap-2 mb-1">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/40" />
              <span className="text-gold/60 text-[10px]">✦</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/40" />
            </div>
            <h1 className="font-display text-xl tracking-[0.25em] text-gold text-center group-hover:text-gold-light transition-colors duration-200">
              AERYNDOR
            </h1>
            <p className="font-body text-[11px] text-muted text-center tracking-[0.15em] mt-0.5">
              World Explorer
            </p>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/40" />
              <span className="text-gold/60 text-[10px]">✦</span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/40" />
            </div>
          </NavLink>
        </div>

        {/* Navigazione scrollabile */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">

          {/* Esplora */}
          <div className="mb-6">
            <p className="px-3 mb-2 text-[10px] font-display tracking-[0.2em] text-muted/60 uppercase">
              Esplora
            </p>
            {NAV_MAIN.map(item => (
              <SidebarLink key={item.to} to={item.to} icon={item.icon} label={item.label}
                exact={item.to === '/' || item.to === '/world-map'}
                currentPath={location.pathname} onClick={onClose} />
            ))}
          </div>

          {/* Divisore */}
          <div className="mx-3 mb-6 border-t border-border-dark relative">
            <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-border-dark bg-bg-card px-2 text-xs">✦</span>
          </div>

          {/* Lore — sezioni dinamiche */}
          <div>
            <p className="px-3 mb-2 text-[10px] font-display tracking-[0.2em] text-muted/60 uppercase">
              Lore
            </p>
            {loreSections.map(section => (
              <SidebarLink key={section.id}
                to={`/lore/${section.id}`}
                icon={section.emoji}
                label={section.name}
                exact={false}
                currentPath={location.pathname}
                onClick={onClose}
              />
            ))}

            {/* Bottone nuova sezione (solo autenticati) */}
            {isAuthenticated && (
              <button
                onClick={() => { setNewSectionOpen(true); onClose() }}
                className="flex items-center gap-3 px-3 py-2 rounded-sm mb-0.5 w-full
                           font-body text-[14px] text-muted/40 hover:text-parchment/60
                           hover:bg-bg-elevated transition-all duration-150"
              >
                <span className="text-base leading-none flex-shrink-0 opacity-50">＋</span>
                <span className="tracking-wide">Nuova Sezione</span>
              </button>
            )}
          </div>
        </nav>

        {/* Footer */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-border-dark space-y-2">
          {!authLoading && (
            isAuthenticated ? (
              <button onClick={handleLogout}
                className="flex items-center gap-2 text-muted/50 hover:text-muted transition-colors duration-200 text-sm font-body w-full">
                <span>🔓</span><span>Logout</span>
              </button>
            ) : (
              <button onClick={() => { navigate('/login'); onClose() }}
                className="flex items-center gap-2 text-muted/50 hover:text-gold transition-colors duration-200 text-sm font-body w-full">
                <span>🔐</span><span>Accedi</span>
              </button>
            )
          )}
          {isAuthenticated && (
            <NavLink to="/admin" onClick={onClose}
              className="flex items-center gap-2 text-muted/50 hover:text-muted transition-colors duration-200 text-sm font-body">
              <span>⚙️</span><span>Admin</span>
            </NavLink>
          )}
        </div>
      </aside>
    </>
  )
}

// ── Singolo link sidebar ───────────────────────────────────────────────────────

interface SidebarLinkProps {
  to: string; icon: string; label: string
  exact: boolean; currentPath: string; onClick: () => void
}

function SidebarLink({ to, icon, label, exact, currentPath, onClick }: SidebarLinkProps) {
  const isActive = exact ? currentPath === to : currentPath.startsWith(to)
  return (
    <NavLink to={to} onClick={onClick} className={[
      'flex items-center gap-3 px-3 py-2.5 rounded-sm mb-0.5',
      'font-body text-[15px] transition-all duration-150 group relative',
      isActive
        ? 'bg-gold/10 text-gold border-l-2 border-gold pl-[10px]'
        : 'text-parchment/70 hover:text-parchment hover:bg-bg-elevated border-l-2 border-transparent',
    ].join(' ')}>
      <span className="text-base leading-none flex-shrink-0">{icon}</span>
      <span className="tracking-wide">{label}</span>
      {isActive && <span className="ml-auto text-gold/60 text-xs">›</span>}
    </NavLink>
  )
}
