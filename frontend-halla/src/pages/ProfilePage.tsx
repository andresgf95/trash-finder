import { Link } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { useUpdateNotificationPreferences } from '../api/hooks'
import type { NotificationPreferences } from '../types/api'
import { useState } from 'react'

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
    <section className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary">Mi perfil</h1>
      {user ? (
        <div className="card mt-6 p-6">
          <p className="text-lg font-semibold text-text-primary">{user.userName}</p>
          <p className="mt-1 text-text-secondary">{user.email}</p>
          <p className="mt-4 text-sm text-text-secondary">Karma: {user.karma}</p>
          <div className="mt-6 border-t border-gray-100 pt-5">
            <h2 className="font-semibold text-text-primary">Preferencias de avisos</h2>
            {([
              ['swap_created', 'Nuevas propuestas'],
              ['swap_accepted', 'Propuestas aceptadas'],
              ['swap_confirmation_pending', 'Confirmaciones pendientes'],
              ['swap_completed', 'Trueques completados'],
              ['swap_expired', 'Reservas caducadas'],
            ] as Array<[keyof NotificationPreferences, string]>).map(([key, label]) => (
              <label key={key} className="mt-3 flex items-center justify-between gap-4 text-sm text-text-secondary">
                {label}
                <input
                  type="checkbox"
                  checked={preferences[key] !== false}
                  onChange={() => toggle(key)}
                  disabled={updatePreferences.isPending}
                />
              </label>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <p className="text-text-secondary">Inicia sesión para ver tu perfil.</p>
          <Link to="/login" className="btn-primary mt-4 inline-flex">Iniciar sesión</Link>
        </div>
      )}
    </section>
  )
}

export default ProfilePage
