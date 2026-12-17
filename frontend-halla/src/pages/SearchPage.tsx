import { useSearch } from '../api/hooks'
import { ObjectCard } from '../components/ObjectCard'
import { FeedFilters } from '../components/FeedFilters'
import { MapView } from '../components/MapView'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import type { SearchParams } from '../types/api'

export function SearchPage() {
  const [showMap, setShowMap] = useState(false)
  const [filters, setFilters] = useState<SearchParams>({})
  const { data, isLoading, isError, refetch, fetchNextPage, isFetchingNextPage } = useSearch(filters)

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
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
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-error-600">Error al buscar</p>
        <button className="btn-primary mt-4" onClick={() => void refetch()}>
          Reintentar
        </button>
      </div>
    )
  }

  const objects = data?.pages.flatMap(page => page.objects) || []
  const hasMore = data?.pages[data.pages.length - 1]?.hasMore

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-[4.5rem] z-30 border-y border-[#e5e9e3] bg-cream/95 backdrop-blur-sm">
        <FeedFilters
          onMapToggle={setShowMap}
          showMap={showMap}
          filters={filters}
          onFiltersChange={setFilters}
          onSearch={(query) => setFilters((current) => ({ ...current, q: query || undefined }))}
        />
      </div>

      <div className="container py-8 sm:py-12">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">Explorar HALLA</p>
          <h1 className="display-font mt-2 text-4xl font-bold text-ink">Busca algo que te encuentre.</h1>
          <p className="mt-2 text-text-secondary">Filtra por lugar, tipo o palabra y descubre oportunidades cerca de ti.</p>
        </div>

        {showMap ? (
          <div className="h-[65vh] min-h-[24rem]">
            <MapView objects={objects} />
          </div>
        ) : objects.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {objects.map((object) => (
                <ObjectCard key={object.id} object={object} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="btn-primary"
                >
                  {isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="rounded-[2rem] bg-cream px-6 py-16 text-center">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-lime">
        <svg className="h-10 w-10 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 className="display-font text-2xl font-bold text-ink">No hemos encontrado eso todavía.</h3>
      <p className="mx-auto mb-6 mt-2 max-w-md text-text-secondary">
        Intenta con otros términos de búsqueda o amplía el radio de búsqueda.
      </p>
      <Link to="/create" className="btn-primary inline-flex">Publicar algo parecido</Link>
    </div>
  )
}

export default SearchPage