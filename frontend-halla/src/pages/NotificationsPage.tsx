import { Link } from 'react-router-dom'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../api/hooks'

export function NotificationsPage() {
  const { data, isLoading, isError } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  if (isLoading) return <div className="container mx-auto px-4 py-8">Cargando notificaciones...</div>
  if (isError) return <div className="container mx-auto px-4 py-8 text-error-600">No se pudieron cargar las notificaciones.</div>

  return (
    <section className="container mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Notificaciones</h1>
          <p className="mt-2 text-text-secondary">{data?.unreadCount ?? 0} sin leer</p>
        </div>
        <button className="btn-secondary" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
          Marcar todo como leído
        </button>
      </div>
      <div className="mt-6 space-y-3">
        {(data?.notifications ?? []).map((notification) => (
          <button
            key={notification.id}
            className={`card block w-full p-5 text-left ${notification.readAt ? 'opacity-70' : 'border-primary-200'}`}
            onClick={() => {
              if (!notification.readAt) markRead.mutate(notification.id)
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-text-primary">{notification.title}</p>
              <span className="text-xs text-text-secondary">
                {new Date(notification.createdAt).toLocaleDateString('es-ES')}
              </span>
            </div>
            <p className="mt-2 text-sm text-text-secondary">{notification.message}</p>
          </button>
        ))}
        {(data?.notifications ?? []).length === 0 && (
          <div className="card p-8 text-center text-text-secondary">No tienes notificaciones.</div>
        )}
      </div>
      <Link to="/" className="btn-secondary mt-6 inline-flex">Volver al feed</Link>
    </section>
  )
}

export default NotificationsPage
