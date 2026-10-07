import { useSavedList, useAddToSaved, useRemoveFromSaved, useCheckSaved } from '../api/hooks'
import { ObjectCard } from '../components/ObjectCard'
import { FiHeart, FiX } from 'react-icons/fi'
import { useState } from 'react'

export function SavedListPage() {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useSavedList()
  const addToSaved = useAddToSaved()
  const removeFromSaved = useRemoveFromSaved()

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
        <p className="text-error-600">Error al cargar guardados</p>
      </div>
    )
  }

  const objects = data?.data?.items || []
  const hasMore = data?.data?.hasMore
  const isFetching = isFetchingNextPage

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">Mi baúl</h1>
            <p className="text-text-secondary">Objetos que has guardado para más tarde</p>
          </div>
        </div>

        {objects.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {objects.map((item) => (
                <SavedItemCard key={item.id} item={item} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetching}
                  className="btn-primary"
                >
                  {isFetching ? 'Cargando...' : 'Cargar más'}
                </button>
              </div>
            )}
        </>
      )}
    </div>
  )
}

function SavedItemCard({ item }: { item: any }) {
  const checkSaved = useCheckSaved(item.id)
  const removeFromSaved = useRemoveFromSaved()

  const isSaved = checkSaved.data?.isSaved

  const handleRemove = () => {
    removeFromSaved.mutate(item.id)
  }

  return (
    <div className="relative group card-hover">
      <div className="relative aspect-video overflow-hidden bg-gray-100">
        {item.files?.[0] ? (
          <img
            src={item.files[0].path}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14l-6-6H8l-6 6v8a2 2 0 002 2h12a2 2 0 002-2V7.414" />
            </svg>
          </div>
        )}

        <button
          onClick={handleRemove}
          className="absolute top-2 right-2 z-10 p-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors group-hover:opacity-100 opacity-0 group-hover:opacity-100"
          aria-label="Eliminar de guardados"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-text-primary line-clamp-1 mb-2">{item.title}</h3>
        <p className="text-text-secondary text-sm line-clamp-2 mb-3">{item.description}</p>

        <div className="flex items-center gap-3 text-xs text-text-secondary">
          {item.location && (
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {item.location?.description}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary-100 flex items-center justify-center">
        <svg className="w-12 h-12 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 17.364z" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-text-primary mb-2">Tu baúl está vacío</h3>
      <p className="text-text-secondary mb-6 max-w-md mx-auto">
        Guarda objetos que te interesen para encontrarlos fácilmente después
      </p>
    </div>
  )
}

export default SavedListPage