import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  useAcceptSwap,
  useCancelSwap,
  useCompleteSwap,
  useMySwaps,
  useRejectSwap,
  useSwapMetrics,
} from '../api/hooks'
import type { SwapRecord } from '../types/api'
import { FiArrowRight, FiCheck, FiClock, FiRefreshCw, FiX } from 'react-icons/fi'

function statusLabel(status: SwapRecord['status']): string {
  return {
    pending: 'Pendiente',
    accepted: 'Aceptado',
    rejected: 'Rechazado',
    completed: 'Completado',
    cancelled: 'Cancelado',
  }[status]
}

function statusClass(status: SwapRecord['status']): string {
  return {
    pending: 'bg-amber-100 text-amber-800',
    accepted: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-700',
  }[status]
}

export function SwapsPage() {
  const [selectedAction, setSelectedAction] = useState<number | null>(null)
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useMySwaps()
  const { data: metrics } = useSwapMetrics()
  const accept = useAcceptSwap()
  const reject = useRejectSwap()
  const complete = useCompleteSwap()
  const cancel = useCancelSwap()

  const runAction = async (action: Promise<unknown>, successMessage: string) => {
    try {
      setSelectedAction(null)
      const result = await action as { swap?: SwapRecord } | undefined
      if (
        result?.swap?.status === 'accepted' &&
        (result.swap.proposerConfirmedAt || result.swap.receiverConfirmedAt) &&
        !(result.swap.proposerConfirmedAt && result.swap.receiverConfirmedAt)
      ) {
        toast.success('Tu confirmación quedó registrada; falta la otra parte')
      } else {
        toast.success(successMessage)
      }
    } catch {
      toast.error('No se pudo actualizar el trueque')
    }
  }

  if (isLoading) return <div className="container py-8"><div className="h-10 w-56 animate-pulse rounded-xl bg-[#e5e9e3]" /><div className="mt-6 h-32 animate-pulse rounded-3xl bg-[#e5e9e3]" /></div>
  if (isError) {
    return <div className="container py-8"><div className="card p-8 text-center"><p className="font-bold text-ink">No se pudieron cargar tus trueques.</p><Link to="/" className="btn-secondary mt-4 inline-flex">Volver al feed</Link></div></div>
  }

  const swaps = data?.pages.flatMap(page => page.swaps) ?? []
  return (
    <section className="container max-w-4xl py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Intercambia con confianza</p>
          <h1 className="display-font mt-2 text-4xl font-bold text-ink">Mis trueques</h1>
          <p className="mt-2 text-text-secondary">Gestiona tus propuestas y completa los intercambios.</p>
        </div>
        <Link to="/" className="btn-secondary hidden sm:inline-flex">Explorar objetos</Link>
      </div>
      {metrics && (
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="card p-4"><FiCheck className="mb-3 text-primary-700" />
            <p className="text-sm text-text-secondary">Completados</p>
            <p className="mt-1 text-2xl font-bold text-primary-700">{metrics.completed}</p>
          </div>
          <div className="card p-4"><FiClock className="mb-3 text-primary-700" />
            <p className="text-sm text-text-secondary">Aceptados</p>
            <p className="mt-1 text-2xl font-bold text-text-primary">{metrics.accepted}</p>
          </div>
          <div className="card p-4"><FiRefreshCw className="mb-3 text-primary-700" />
            <p className="text-sm text-text-secondary">Conversión</p>
            <p className="mt-1 text-2xl font-bold text-text-primary">
              {(metrics.completionRate * 100).toFixed(0)}%
            </p>
          </div>
        </div>
      )}

      {swaps.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-lime text-primary-700"><FiRefreshCw size={24} /></div>
          <p className="text-text-secondary">Todavía no tienes trueques.</p>
          <Link to="/" className="btn-primary mt-4 inline-flex">Buscar objetos</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {swaps.map((swap) => (
            <article key={swap.id} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">Trueque #{swap.id}</p>
                  <p className="mt-1 text-sm text-text-secondary">
                    Propuesto el {new Date(swap.proposedAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(swap.status)}`}>
                  {statusLabel(swap.status)}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-cream p-4 text-sm font-bold text-ink">
                <span>Objeto #{swap.offeredObjectId}</span><FiArrowRight className="text-primary-700" /><span>{swap.wantedObjectId ? `Objeto #${swap.wantedObjectId}` : 'Una propuesta abierta'}</span>
              </div>
              {swap.wantedDescription && (
                <p className="mt-3 text-sm text-text-secondary"><strong className="text-ink">Busca:</strong> {swap.wantedDescription}</p>
              )}
              {swap.wantedTags && swap.wantedTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {swap.wantedTags.map((tag) => (
                    <span key={tag} className="rounded-full bg-primary-50 px-2 py-1 text-xs text-primary-700">#{tag}</span>
                  ))}
                </div>
              )}
              {selectedAction === swap.id && (
                <p className="mt-3 text-sm text-text-secondary">Actualizando...</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {swap.status === 'pending' && (
                  <>
                    <button
                      className="btn-primary"
                      disabled={selectedAction !== null}
                      onClick={() => {
                        setSelectedAction(swap.id)
                        void runAction(accept.mutateAsync(swap.id), 'Trueque aceptado')
                      }}
                    >
                      Aceptar
                    </button>
                    <button
                      className="btn-secondary"
                      disabled={selectedAction !== null}
                      onClick={() => {
                        setSelectedAction(swap.id)
                        void runAction(reject.mutateAsync(swap.id), 'Trueque rechazado')
                      }}
                    >
                      <FiX /> Rechazar
                    </button>
                  </>
                )}
                {swap.status === 'accepted' && (
                  <button
                    className="btn-primary"
                    disabled={selectedAction !== null}
                    onClick={() => {
                      setSelectedAction(swap.id)
                      void runAction(complete.mutateAsync(swap.id), 'Trueque completado')
                    }}
                  >
                    Marcar como completado
                  </button>
                )}
                {['pending', 'accepted'].includes(swap.status) && (
                  <button
                    className="btn-secondary"
                    disabled={selectedAction !== null}
                    onClick={() => {
                      setSelectedAction(swap.id)
                      void runAction(cancel.mutateAsync(swap.id), 'Trueque cancelado')
                    }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {hasNextPage && (
        <button
          type="button"
          className="btn-secondary mt-6 w-full"
          onClick={() => void fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Cargando…' : 'Cargar más trueques'}
        </button>
      )}
    </section>
  )
}

export default SwapsPage
