import { Link } from 'react-router-dom'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../api/hooks'
import { FiBell, FiCheck, FiChevronRight } from 'react-icons/fi'

export function NotificationsPage() {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  if (isLoading) return <div className="container py-8"><div className="h-8 w-48 animate-pulse rounded-xl bg-[#e5e9e3]" /><div className="mt-6 h-24 animate-pulse rounded-3xl bg-[#e5e9e3]" /></div>
  if (isError) return <div className="container py-8"><div className="card p-8 text-center"><p className="font-bold text-ink">No se pudieron cargar los avisos.</p><Link to="/" className="btn-secondary mt-4 inline-flex">Volver al feed</Link></div></div>

  const notifications = data?.pages.flatMap(page => page.notifications) ?? []
  const unreadCount = data?.pages[0]?.unreadCount ?? 0

  return (
    <section className="container max-w-3xl py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Mantente al día</p>
          <h1 className="display-font mt-2 text-4xl font-bold text-ink">Avisos</h1>
          <p className="mt-2 text-text-secondary"><strong className="text-primary-700">{unreadCount}</strong> sin leer</p>
        </div>
        <button className="btn-secondary hidden sm:inline-flex" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
          <FiCheck /> Marcar todo
        </button>
      </div>
      <div className="mt-6 space-y-3">
        {notifications.map((notification) => (
          <button
            key={notification.id}
            className={`card group block w-full p-5 text-left transition-transform hover:-translate-y-0.5 ${notification.readAt ? 'opacity-70' : 'border-l-4 border-lime'}`}
            onClick={() => {
              if (!notification.readAt) markRead.mutate(notification.id)
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3"><span className={`rounded-2xl p-2.5 ${notification.readAt ? 'bg-cream text-text-secondary' : 'bg-lime text-primary-700'}`}><FiBell /></span><div className="min-w-0"><p className="font-bold text-ink">{notification.title}</p><p className="mt-2 text-sm text-text-secondary">{notification.message}</p></div></div>
              <span className="text-xs text-text-secondary">
                {new Date(notification.createdAt).toLocaleDateString('es-ES')}
              </span>
            </div>
            <FiChevronRight className="ml-auto mt-3 text-text-secondary transition-transform group-hover:translate-x-1" />
          </button>
        ))}
        {notifications.length === 0 && (
          <div className="card p-10 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-lime text-primary-700"><FiBell size={24} /></div><p className="mt-4 font-bold text-ink">Todo en calma</p><p className="mt-1 text-sm text-text-secondary">Aquí aparecerán las novedades de tus trueques.</p></div>
        )}
      </div>
      {hasNextPage && (
        <button
          type="button"
          className="btn-secondary mt-6 w-full"
          onClick={() => void fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Cargando…' : 'Cargar más avisos'}
        </button>
      )}
      <button className="btn-secondary mt-6 sm:hidden" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}><FiCheck /> Marcar todo como leído</button>
    </section>
  )
}

export default NotificationsPage
