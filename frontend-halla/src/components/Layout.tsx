import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../providers/useAuth'
import { FiBell, FiCompass, FiHeart, FiMenu, FiPlus, FiSearch, FiX } from 'react-icons/fi'
import { useState, type ReactNode } from 'react'
import { useTheme } from '../providers/useTheme'

export function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-ink">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#e5e9e3]/80 bg-cream/90 backdrop-blur-xl">
        <div className="container">
          <div className="flex h-[4.5rem] items-center justify-between gap-4">
            <NavLink to="/" className="flex items-center gap-2.5" aria-label="HALLA, inicio">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lime text-xl font-black text-ink">H</span>
              <span className="display-font text-xl font-bold tracking-tight text-ink">HALLA<span className="text-primary-700">.</span></span>
            </NavLink>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-1 md:flex">
              <NavItem to="/" label="Cerca" icon={<FiCompass />} />
              <NavItem to="/search" label="Explorar" icon={<FiSearch />} />
              <NavItem to="/swaps" label="Trueques" icon={<FiHeart />} />
              <NavItem to="/impact" label="Impacto" icon={<span>✦</span>} />
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <NavLink to="/create" className="btn-primary hidden sm:inline-flex">
                <FiPlus />
                Publicar algo
              </NavLink>
              <NavLink to="/notifications" className="relative rounded-2xl p-2.5 text-text-secondary transition-colors hover:bg-white hover:text-primary-700" aria-label="Avisos">
                <FiBell size={20} />
              </NavLink>
              <button
                onClick={toggleTheme}
                className="rounded-2xl p-2.5 text-text-secondary transition-colors hover:bg-white hover:text-primary-700"
                aria-label="Cambiar tema"
              >
                {theme === 'dark' ? '☀️' : '◐'}
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 rounded-2xl p-1.5 text-text-secondary transition-colors hover:bg-white"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 font-bold text-lime">
                    {user?.userName?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden max-w-28 truncate text-sm font-bold text-ink sm:block">{user?.userName}</span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-56 animate-in rounded-2xl border border-[#e5e9e3] bg-white py-2 shadow-card-hover">
                    <div className="border-b border-[#e5e9e3] px-4 py-3">
                      <p className="font-bold text-ink">{user?.userName}</p>
                      <p className="text-sm text-text-secondary">{user?.email}</p>
                    </div>
                    <NavLink to="/profile" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-cream" onClick={() => setUserMenuOpen(false)}>
                      Mi perfil
                    </NavLink>
                    <NavLink to="/saved" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-cream" onClick={() => setUserMenuOpen(false)}>
                      Mis guardados
                    </NavLink>
                    {(user?.role === 'moderator' || user?.role === 'admin') && (
                      <NavLink to="/moderation" className="block px-4 py-2 text-sm font-semibold text-ink hover:bg-cream" onClick={() => setUserMenuOpen(false)}>
                        Moderación B2B
                      </NavLink>
                    )}
                    <hr className="my-1 border-[#e5e9e3]" />
                    <button
                      onClick={() => logout()}
                      className="w-full px-4 py-2 text-left text-sm font-semibold text-error hover:bg-red-50"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-2xl p-2.5 text-text-secondary transition-colors hover:bg-white md:hidden"
                aria-label="Menú"
              >
                {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="animate-in border-t border-[#e5e9e3] bg-cream px-4 py-4 md:hidden">
            <NavLink to="/" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
              Inicio
            </NavLink>
            <NavLink to="/search" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
              Buscar
            </NavLink>
            <NavLink to="/saved" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
              Guardados
            </NavLink>
            <NavLink to="/swaps" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
              Trueques
            </NavLink>
            <NavLink to="/impact" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
              Impacto
            </NavLink>
            <NavLink to="/notifications" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
              Avisos
            </NavLink>
            {(user?.role === 'moderator' || user?.role === 'admin') && (
              <NavLink to="/moderation" className="block rounded-xl py-2 text-sm font-semibold text-ink hover:bg-white" onClick={() => setMobileMenuOpen(false)}>
                Moderación B2B
              </NavLink>
            )}
            <hr className="my-2 border-[#e5e9e3]" />
            <NavLink to="/create" className="btn-primary w-full" onClick={() => setMobileMenuOpen(false)}>
              + Publicar objeto
            </NavLink>
          </div>
        )}

      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 pt-[4.5rem]">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e5e9e3] bg-cream/95 px-3 py-2 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-center">
          <MobileNavItem to="/" label="Cerca" icon={<FiCompass />} />
          <MobileNavItem to="/search" label="Explorar" icon={<FiSearch />} />
          <NavLink to="/create" className="mx-auto -mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-700 text-lime shadow-fab" aria-label="Publicar algo">
            <FiPlus size={24} />
          </NavLink>
          <MobileNavItem to="/swaps" label="Trueques" icon={<FiHeart />} />
          <MobileNavItem to="/profile" label="Perfil" icon={<span>◎</span>} />
        </div>
      </nav>

    </div>
  )
}

function NavItem({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
          isActive ? 'bg-white text-primary-700 shadow-soft' : 'text-text-secondary hover:bg-white/70 hover:text-ink'
        }`
      }
    >
      <span className="text-base">{icon}</span>
      {label}
    </NavLink>
  )
}

function MobileNavItem({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col items-center gap-1 py-1 text-[10px] font-bold ${
          isActive ? 'text-primary-700' : 'text-text-secondary'
        }`
      }
    >
      <span className="text-lg">{icon}</span>
      {label}
    </NavLink>
  )
}

export default Layout