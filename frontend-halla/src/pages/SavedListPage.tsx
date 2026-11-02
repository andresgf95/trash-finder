import { Link } from 'react-router-dom'
import { FiHeart, FiMapPin, FiX } from 'react-icons/fi'
import { useSavedList, useRemoveFromSaved } from '../api/hooks'
import type { ObjectFeedItem } from '../types/api'

export function SavedListPage() {
  const { data, isLoading, isError } = useSavedList()

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => <div key={item} className="card h-72 animate-pulse bg-[#e8eee8]" />)}
        </div>
      </div>
    )
  }

  if (isError) {
    return <div className="container py-16 text-center text-error">No se pudieron cargar tus guardados.</div>
  }

  const objects = data?.objects ?? []
  return (
    <div className="container py-8 sm:py-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">Tu colección</p>
          <h1 className="display-font mt-2 text-4xl font-bold text-ink">Mi baúl</h1>
          <p className="mt-2 text-text-secondary">Lo que quieres volver a encontrar.</p>
        </div>
        <span className="hidden text-sm font-semibold text-text-secondary sm:block">{objects.length} guardados</span>
      </div>
      {objects.length === 0 ? <EmptyState /> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {objects.map((item) => <SavedItemCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  )
}

function SavedItemCard({ item }: { item: ObjectFeedItem }) {
  const removeFromSaved = useRemoveFromSaved()
  return (
    <article className="card-hover group relative overflow-hidden">
      <Link to={`/object/${item.id}`} className="block">
        <div className="relative aspect-[1.15] overflow-hidden bg-[#e8eee8]">
          {item.files?.[0] ? <img src={item.files[0].path} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex h-full items-center justify-center text-primary-700/40"><FiHeart className="text-5xl" /></div>}
          <span className="badge absolute left-3 top-3 bg-white/90 text-primary-700 shadow-sm backdrop-blur-sm">Guardado</span>
        </div>
        <div className="p-5">
          <h2 className="line-clamp-1 font-bold text-ink">{item.title}</h2>
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-text-secondary">{item.description}</p>
          {item.location && <p className="mt-4 flex items-center gap-1 text-xs font-semibold text-text-secondary"><FiMapPin />{item.location.description}</p>}
        </div>
      </Link>
      <button type="button" onClick={() => removeFromSaved.mutate(item.id)} className="absolute right-3 top-3 rounded-xl bg-white/90 p-2 text-text-secondary shadow-sm hover:text-error" aria-label="Eliminar de guardados">
        <FiX />
      </button>
    </article>
  )
}

function EmptyState() {
  return (
    <div className="rounded-[2rem] bg-cream px-6 py-16 text-center">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-lime text-primary-700"><FiHeart className="text-3xl" /></div>
      <h2 className="display-font text-2xl font-bold text-ink">Tu baúl está vacío</h2>
      <p className="mx-auto mt-2 max-w-md text-text-secondary">Guarda objetos que te interesen para encontrarlos fácilmente después.</p>
      <Link to="/search" className="btn-primary mt-6 inline-flex">Explorar objetos</Link>
    </div>
  )
}

export default SavedListPage
