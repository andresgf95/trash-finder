import { useSearch } from '../api/hooks'
import { ObjectCard } from '../components/ObjectCard'
import { FeedFilters } from '../components/FeedFilters'
import { FiFilter, FiMap, FiX } from 'react-icons/fi'
import { useState } from 'react'

export function SearchPage() {
  const [showMap, setShowMap] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useSearch({})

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
      <div className="sticky top-20 z-30 bg-surface/95 backdrop-blur-sm border-b border-gray-100">
        <FeedFilters onMapToggle={setShowMap} showMap={showMap} />
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Buscar objetos</h1>
          <p className="text-text-secondary">Encuentra objetos cerca de ti</p>
        </div>

        {objects.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {objects.map((object) => (
                <ObjectCard key={object.id} object={object} />
              )}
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
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary-100 flex items-center justify-center">
        <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-text-primary mb-2">No se encontraron resultados</h3>
      <p className="text-text-secondary mb-6 max-w-md mx-auto">
        Intenta con otros términos de búsqueda o amplía el radio de búsqueda.
      </p>
    </div>
  )
}

export default SearchPage