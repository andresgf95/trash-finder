import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { FiMenu, FiX } from 'react-icons/fi'
import { useState } from 'react'
import { useTheme } from '../providers/ThemeProvider'

export function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <NavLink to="/" className="flex items-center gap-2 text-xl font-bold text-primary-700">
              <span className="text-2xl">🔍</span>
              <span className="font-bold">HALLA</span>
            </NavLink>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/" className="text-text-secondary hover:text-primary-700 transition-colors font-medium">
                Inicio
              </NavLink>
              <NavLink to="/search" className="text-text-secondary hover:text-primary-700 transition-colors font-medium">
                Buscar
              </NavLink>
              <NavLink to="/saved" className="text-text-secondary hover:text-primary-700 transition-colors font-medium">
                Guardados
              </NavLink>
              <NavLink to="/swaps" className="text-text-secondary hover:text-primary-700 transition-colors font-medium">
                Trueques
              </NavLink>
              <NavLink to="/impact" className="text-text-secondary hover:text-primary-700 transition-colors font-medium">
                Impacto
              </NavLink>
              <NavLink to="/notifications" className="text-text-secondary hover:text-primary-700 transition-colors font-medium">
                Avisos
              </NavLink>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl text-text-secondary hover:text-primary-700 hover:bg-gray-100 transition-colors"
                aria-label="Cambiar tema"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-xl text-text-secondary hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium">
                    {user?.userName?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:block font-medium">{user?.userName}</span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-surface rounded-xl shadow-lg border border-gray-100 py-1 z-50 animate-in slide-up">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-medium text-text-primary">{user?.userName}</p>
                      <p className="text-sm text-text-secondary">{user?.email}</p>
                    </div>
                    <NavLink to="/profile" className="block px-4 py-2 text-text-primary hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>
                      Mi perfil
                    </NavLink>
                    <NavLink to="/saved" className="block px-4 py-2 text-text-primary hover:bg-gray-50" onClick={() => setUserMenuOpen(false)}>
                      Mis guardados
                    </NavLink>
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={() => logout()}
                      className="w-full text-left px-4 py-2 text-error-600 hover:bg-red-50"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-text-secondary hover:bg-gray-100 transition-colors"
                aria-label="Menú"
              >
                {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-surface border-t border-gray-100 px-4 py-4 animate-in slide-up">
            <NavLink to="/" className="block py-2 text-text-primary hover:bg-gray-50 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Inicio
            </NavLink>
            <NavLink to="/search" className="block py-2 text-text-primary hover:bg-gray-50 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Buscar
            </NavLink>
            <NavLink to="/saved" className="block py-2 text-text-primary hover:bg-gray-50 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Guardados
            </NavLink>
            <NavLink to="/swaps" className="block py-2 text-text-primary hover:bg-gray-50 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Trueques
            </NavLink>
            <NavLink to="/impact" className="block py-2 text-text-primary hover:bg-gray-50 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Impacto
            </NavLink>
            <NavLink to="/notifications" className="block py-2 text-text-primary hover:bg-gray-50 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Avisos
            </NavLink>
            <hr className="my-2 border-gray-100" />
            <NavLink to="/create" className="block py-2 text-primary-700 hover:bg-primary-50 rounded-xl font-medium text-center" onClick={() => setMobileMenuOpen(false)}>
              + Publicar objeto
            </NavLink>
          </div>
        )}

      </header>

      {/* Main Content */}
      <main className="flex-1 pt-20 pb-24">
        <Outlet />
      </main>

      {/* FAB - Mobile only */}
      <a
        href="/create"
        className="btn-fab md:hidden animate-in slide-up"
        aria-label="Publicar objeto"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </a>
    </div>
  )
}

export default Layout