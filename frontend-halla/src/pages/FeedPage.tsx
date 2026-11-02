import { useFeed } from '../api/hooks'
import { ObjectCard } from '../components/ObjectCard'
import { FeedFilters } from '../components/FeedFilters'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ObjectFeedItem } from '../types/api'
import { FiMapPin, FiPlus, FiStar } from 'react-icons/fi'

export function FeedPage() {
  const { data, isLoading, isError, fetchNextPage, isFetchingNextPage } = useFeed()
  const [showMap, setShowMap] = useState(false)

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse h-64"></div>
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container py-8 text-center">
        <p className="text-error-600">Error al cargar el feed</p>
        <button className="btn-primary mt-4" onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </div>
    )
  }

  const objects = data?.pages.flatMap(page => page.objects) || []
  const hasMore = data?.pages[data.pages.length - 1]?.hasMore

  return (
    <div className="min-h-screen bg-background">
      <section className="container pt-8 sm:pt-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-8 text-white shadow-card sm:px-10 sm:py-12">
          <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-lime/20 blur-2xl" />
          <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-primary-500/30 blur-3xl" />
          <div className="relative max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-lime">
              <FiStar />
              Tu red local de segunda vida
            </div>
            <h1 className="display-font text-3xl font-bold tracking-tight sm:text-5xl">
              Encuentra algo útil. <span className="text-lime">Cerca de ti.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
              Descubre, comparte e intercambia objetos que todavía tienen mucho que aportar.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/create" className="btn rounded-2xl bg-lime text-ink hover:bg-white">
                <FiPlus />
                Publicar algo
              </Link>
              <span className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-4 py-3 text-sm font-semibold text-white/80">
                <FiMapPin />
                Cerca de tu zona
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="sticky top-[4.5rem] z-30 mt-8 border-y border-[#e5e9e3] bg-cream/95 backdrop-blur-sm">
        <FeedFilters onMapToggle={setShowMap} showMap={showMap} />
      </div>

      {/* Feed o Mapa */}
      {showMap ? (
        <div className="h-[calc(100vh-140px)]">
          <MapView objects={objects} onList={() => setShowMap(false)} />
        </div>
      ) : (
        <div className="container py-8">
          {objects.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">Ahora cerca</p>
                  <h2 className="display-font mt-1 text-2xl font-bold text-ink">Cosas que buscan una segunda vida</h2>
                </div>
                <span className="hidden text-sm font-semibold text-text-secondary sm:block">{objects.length} publicaciones</span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {objects.map((object) => (
                  <ObjectCard key={object.id} object={object} />
                ))}
              </div>

              {/* Load more */}
              {hasMore && (
                <div className="mt-8 text-center">
                  <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="btn-secondary"
                  >
                    {isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-lime">
        <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="mb-2 text-xl font-bold text-ink">No hay objetos cerca</h3>
      <p className="mx-auto mb-6 max-w-md text-text-secondary">
        No encontramos objetos cerca de ti. ¡Sé el primero en publicar algo en tu zona!
      </p>
      <Link to="/create" className="btn-primary inline-flex">
        Publicar primer objeto
      </Link>
    </div>
  )
}

function MapView({ objects: _objects, onList }: { objects: ObjectFeedItem[]; onList: () => void }) {
  return (
    <div className="h-full relative">
      <div id="map" className="h-full w-full" />
      <div className="absolute top-4 right-4 z-10">
        <button className="btn-primary px-4 py-2" onClick={onList}>
          Lista
        </button>
      </div>
    </div>
  )
}

export default FeedPage