import { Link } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { useUpdateNotificationPreferences } from '../api/hooks'
import type { NotificationPreferences } from '../types/api'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { FiBell, FiChevronRight, FiHeart, FiSettings, FiShield } from 'react-icons/fi'

export function ProfilePage() {
  const { user } = useAuth()
  const updatePreferences = useUpdateNotificationPreferences()
  const [preferences, setPreferences] = useState<NotificationPreferences>(user?.profile?.notificationPreferences ?? {})

  const toggle = (key: keyof NotificationPreferences) => {
    const next = { ...preferences, [key]: preferences[key] === false }
    setPreferences(next)
    updatePreferences.mutate(next)
  }

  return (
    <section className="container max-w-3xl py-8">
      <div className="mb-8">
        <p className="eyebrow">Tu espacio HALLA</p>
        <h1 className="display-font mt-2 text-4xl font-bold text-ink">Mi perfil</h1>
        <p className="mt-2 text-text-secondary">Gestiona tu identidad, avisos y actividad circular.</p>
      </div>
      {user ? (
        <>
          <div className="overflow-hidden rounded-[2rem] bg-primary-700 p-6 text-white shadow-card sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-lime text-2xl font-black text-ink">
                  {user.userName?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.userName}</p>
                  <p className="mt-1 text-white/70">{user.email}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
                <p className="text-xs font-bold uppercase tracking-wider text-white/60">Karma HALLA</p>
                <p className="mt-1 text-2xl font-black text-lime">{user.karma}</p>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/60">Tu actividad</p><p className="mt-1 font-bold">En marcha</p></div>
              <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs text-white/60">Confianza</p><p className="mt-1 font-bold">Comunidad</p></div>
              <Link to="/impact" className="hidden rounded-2xl bg-lime p-4 text-ink transition-transform hover:-translate-y-0.5 sm:block">
                <p className="text-xs font-bold opacity-70">Ver impacto</p><p className="mt-1 font-bold">Tus cifras <FiChevronRight className="inline" /></p>
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <ProfileLink to="/saved" icon={<FiHeart />} label="Mis guardados" description="Lo que quieres volver a encontrar" />
            <ProfileLink to="/swaps" icon={<FiSettings />} label="Mis trueques" description="Propuestas y acuerdos activos" />
            <ProfileLink to="/notifications" icon={<FiBell />} label="Mis avisos" description="Novedades de tu actividad" />
          </div>

          <div className="card mt-6 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-lime p-3 text-primary-700"><FiShield size={20} /></div>
              <div>
                <h2 className="text-xl font-bold text-ink">Preferencias de avisos</h2>
                <p className="mt-1 text-sm text-text-secondary">Recibe sólo lo que te ayuda a cerrar buenos intercambios.</p>
              </div>
            </div>
            {([
              ['swap_created', 'Nuevas propuestas'],
              ['swap_accepted', 'Propuestas aceptadas'],
              ['swap_confirmation_pending', 'Confirmaciones pendientes'],
              ['swap_completed', 'Trueques completados'],
              ['swap_expired', 'Reservas caducadas'],
            ] as Array<[keyof NotificationPreferences, string]>).map(([key, label]) => (
              <label key={key} className="mt-4 flex cursor-pointer items-center justify-between gap-4 border-t border-[#e5e9e3] pt-4 text-sm font-semibold text-ink">
                <span>{label}</span>
                <input className="h-5 w-5 accent-primary-700" type="checkbox" checked={preferences[key] !== false} onChange={() => toggle(key)} disabled={updatePreferences.isPending} />
              </label>
            ))}
          </div>
        </>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-text-secondary">Inicia sesión para ver tu perfil.</p>
          <Link to="/login" className="btn-primary mt-4 inline-flex">Iniciar sesión</Link>
        </div>
      )}
    </section>
  )
}

function ProfileLink({ to, icon, label, description }: { to: string; icon: ReactNode; label: string; description: string }) {
  return (
    <Link to={to} className="card group flex items-center gap-3 p-4 transition-transform hover:-translate-y-0.5">
      <span className="rounded-2xl bg-cream p-3 text-primary-700">{icon}</span>
      <span className="min-w-0"><span className="block font-bold text-ink">{label}</span><span className="mt-0.5 block truncate text-xs text-text-secondary">{description}</span></span>
      <FiChevronRight className="ml-auto shrink-0 text-text-secondary transition-transform group-hover:translate-x-1" />
    </Link>
  )
}

export default ProfilePage
