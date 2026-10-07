import { useFeed } from '../api/hooks'
import { ObjectCard } from '../components/ObjectCard'
import { FeedFilters } from '../components/FeedFilters'
import { FiFilter, FiMap } from 'react-icons/fi'
import { useState } from 'react'

export function FeedPage() {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useFeed()
  const [showMap, setShowMap] = useState(false)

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
        <p className="text-error-600">Error al cargar el feed</p>
        <button className="btn-primary mt-4" onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </div>
    )
  }

  const objects = data?.pages.flatMap(page => page.data.objects) || []
  const hasMore = data?.pages[data.pages.length - 1]?.hasMore
  const isFetching = isFetchingNextPage

  return (
    <div className="min-h-screen bg-background">
      {/* Header con filtros */}
      <div className="sticky top-20 z-30 bg-surface/95 backdrop-blur-sm border-b border-gray-100">
        <FeedFilters onMapToggle={setShowMap} showMap={showMap} />
      </div>

      {/* Feed o Mapa */}
      {showMap ? (
        <div className="h-[calc(100vh-140px)]">
          <MapView objects={objects} />
        </div>
      ) : (
        <div className="container mx-auto px-4 py-6">
          {objects.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
                    className="btn-primary"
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
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary-100 flex items-center justify-center">
        <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-text-primary mb-2">No hay objetos cerca</h3>
      <p className="text-text-secondary mb-6 max-w-md mx-auto">
        No encontramos objetos cerca de ti. ¡Sé el primero en publicar algo en tu zona!
      </p>
      <a href="/create" className="btn-primary inline-flex">
        Publicar primer objeto
      </a>
    </div>
  )
}

function MapView({ objects }: { objects: any[] }) {
  return (
    <div className="h-full relative">
      <div id="map" className="h-full w-full" />
      <div className="absolute top-4 right-4 z-10">
        <button className="btn-primary px-4 py-2">
          Lista
        </button>
      </div>
    </div>
  )
}

export default FeedPage