import { useId, useState } from 'react'
import { FiCheck, FiShield, FiX } from 'react-icons/fi'
import { toast } from 'sonner'
import {
  useBusinessExcessModerationQueue,
  useCompanyVerificationQueue,
  useReviewBusinessExcess,
  useReviewCompanyVerification,
} from '../api/hooks'
import type { ModerationDecision } from '../types/api'
import { useAuth } from '../providers/useAuth'

export function ModerationPage() {
  const { user } = useAuth()
  const companies = useCompanyVerificationQueue()
  const objects = useBusinessExcessModerationQueue()
  const reviewCompany = useReviewCompanyVerification()
  const reviewObject = useReviewBusinessExcess()

  if (user?.role !== 'moderator' && user?.role !== 'admin') {
    return (
      <section className="container max-w-3xl py-16 text-center">
        <FiShield className="mx-auto text-4xl text-text-secondary" />
        <h1 className="display-font mt-4 text-3xl font-bold text-ink">Acceso restringido</h1>
        <p className="mt-2 text-text-secondary">Esta sección solo está disponible para moderadores.</p>
      </section>
    )
  }

  const decide = async (
    kind: 'company' | 'object',
    id: number,
    decision: ModerationDecision,
  ) => {
    try {
      if (kind === 'company') await reviewCompany.mutateAsync({ id, decision })
      else await reviewObject.mutateAsync({ id, decision })
      toast.success(decision.decision === 'approved' ? 'Solicitud aprobada' : 'Solicitud rechazada')
    } catch {
      toast.error('No se pudo guardar la decisión')
    }
  }

  const companyItems = companies.data?.pages.flatMap(page => page.items) ?? []
  const objectItems = objects.data?.pages.flatMap(page => page.items) ?? []

  return (
    <section className="container max-w-6xl py-8">
      <p className="eyebrow">Herramientas internas</p>
      <h1 className="display-font mt-2 text-4xl font-bold text-ink">Moderación B2B</h1>
      <p className="mt-2 text-text-secondary">Revisa empresas y excedentes antes de que aparezcan públicamente.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold text-ink">Verificación de empresas</h2>
          <QueueState loading={companies.isLoading} error={companies.isError} empty={!companyItems.length} />
          <div className="mt-4 space-y-3">
            {companyItems.map(company => (
              <article key={company.id} className="card p-5">
                <h3 className="font-bold text-ink">{company.name}</h3>
                <p className="mt-1 text-sm text-text-secondary">/{company.slug}</p>
                {company.user?.email && <p className="mt-1 text-sm text-text-secondary">{company.user.email}</p>}
                {company.description && <p className="mt-3 text-sm text-text-secondary">{company.description}</p>}
                <ReviewActions
                  busy={reviewCompany.isPending}
                  onApprove={() => void decide('company', company.id, { decision: 'approved' })}
                  onReject={reason => void decide('company', company.id, { decision: 'rejected', reason })}
                />
              </article>
            ))}
          </div>
          {companies.hasNextPage && (
            <button className="btn-secondary mt-4" disabled={companies.isFetchingNextPage} onClick={() => void companies.fetchNextPage()}>
              {companies.isFetchingNextPage ? 'Cargando…' : 'Cargar más'}
            </button>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">Excedentes empresariales</h2>
          <QueueState loading={objects.isLoading} error={objects.isError} empty={!objectItems.length} />
          <div className="mt-4 space-y-3">
            {objectItems.map(object => (
              <article key={object.id} className="card p-5">
                <h3 className="font-bold text-ink">{object.title}</h3>
                <p className="mt-1 text-sm text-text-secondary">{object.description}</p>
                <ReviewActions
                  busy={reviewObject.isPending}
                  onApprove={() => void decide('object', object.id, { decision: 'approved' })}
                  onReject={reason => void decide('object', object.id, { decision: 'rejected', reason })}
                />
              </article>
            ))}
          </div>
          {objects.hasNextPage && (
            <button className="btn-secondary mt-4" disabled={objects.isFetchingNextPage} onClick={() => void objects.fetchNextPage()}>
              {objects.isFetchingNextPage ? 'Cargando…' : 'Cargar más'}
            </button>
          )}
        </section>
      </div>
    </section>
  )
}

function QueueState({ loading, error, empty }: { loading: boolean; error: boolean; empty: boolean }) {
  if (loading) return <p className="mt-3 text-sm text-text-secondary">Cargando cola…</p>
  if (error) return <p className="mt-3 text-sm text-error-600">No se pudo cargar la cola.</p>
  if (empty) return <p className="mt-3 text-sm text-text-secondary">No hay solicitudes pendientes.</p>
  return null
}

function ReviewActions({
  busy,
  onApprove,
  onReject,
}: {
  busy: boolean
  onApprove: () => void
  onReject: (reason: string) => void
}) {
  const [reason, setReason] = useState('')
  const reasonId = useId()

  return (
    <div className="mt-4 border-t border-[#e5e9e3] pt-4">
      <label className="block text-xs font-bold uppercase tracking-wide text-text-secondary" htmlFor={reasonId}>
        Motivo obligatorio si se rechaza
      </label>
      <textarea
        id={reasonId}
        className="input mt-2 min-h-20"
        value={reason}
        onChange={event => setReason(event.target.value)}
        placeholder="Explica qué debe corregirse"
        maxLength={1000}
      />
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn-primary" disabled={busy} onClick={onApprove}>
          <FiCheck /> Aprobar
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={busy || reason.trim().length < 3}
          onClick={() => onReject(reason.trim())}
        >
          <FiX /> Rechazar
        </button>
      </div>
    </div>
  )
}

export default ModerationPage
