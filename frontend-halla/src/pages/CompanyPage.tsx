import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useCompanyDashboard, useCompanyImpact, useCreateCompany, useRequestCompanyVerification } from '../api/hooks'
import { FiCheck, FiClock, FiPackage, FiShield } from 'react-icons/fi'

export function CompanyPage() {
  const { data, isLoading, isError } = useCompanyDashboard()
  const impact = useCompanyImpact(data?.company.id ?? 0)
  const requestVerification = useRequestCompanyVerification()
  const createCompany = useCreateCompany()
  const [requested, setRequested] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')

  const submitCompany = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await createCompany.mutateAsync({ name: name.trim(), slug: slug.trim(), description: description.trim() })
      toast.success('Perfil de empresa creado')
    } catch {
      toast.error('No se pudo crear el perfil de empresa')
    }
  }

  if (isLoading) return <div className="container py-8"><div className="h-10 w-64 animate-pulse rounded-xl bg-[#e5e9e3]" /><div className="mt-6 h-40 animate-pulse rounded-[2rem] bg-[#e5e9e3]" /></div>
  if (isError || !data?.company) {
    return (
      <section className="container max-w-2xl py-8">
        <p className="eyebrow">Espacio de organizaciones</p>
        <h1 className="display-font mt-2 text-4xl font-bold text-ink">Crea el perfil de tu empresa.</h1>
        <p className="mt-2 text-text-secondary">El perfil te permitirá publicar excedentes y gestionar las entregas vinculadas a tu organización.</p>
        <form className="card mt-6 space-y-4 p-6 sm:p-8" onSubmit={(event) => void submitCompany(event)}>
          <label className="label">Nombre de la empresa<input className="input mt-1.5" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="label">Identificador público<input className="input mt-1.5" required maxLength={100} pattern="[a-z0-9-]+" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="mi-empresa" /></label>
          <label className="label">Descripción (opcional)<textarea className="input mt-1.5 min-h-24" maxLength={2000} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          {isError && <p className="text-sm text-text-secondary">No hay un perfil asociado o no se pudo cargar. Si ya creaste uno, vuelve a cargar la página.</p>}
          <button type="submit" className="btn-primary" disabled={createCompany.isPending}>{createCompany.isPending ? 'Creando…' : 'Crear perfil'}</button>
        </form>
      </section>
    )
  }
  const company = data.company
  const canRequest = company.verificationStatus !== 'approved' && company.verificationStatus !== 'pending'
  const request = async () => {
    try {
      await requestVerification.mutateAsync(company.id)
      setRequested(true)
      toast.success('Solicitud de verificación enviada')
    } catch {
      toast.error('No se pudo solicitar la verificación')
    }
  }

  return (
    <section className="container max-w-4xl py-8">
      <p className="eyebrow">Panel de empresa</p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4"><div><h1 className="display-font text-4xl font-bold text-ink">{company.name}</h1>
      <p className="mt-2 text-text-secondary">{company.description || 'Panel de empresa'}</p>
      </div><span className="rounded-full bg-lime px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary-700">{company.verified ? 'Empresa verificada' : 'Perfil activo'}</span></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><FiPackage className="text-primary-700" size={22} /><p className="mt-4 text-sm text-text-secondary">Objetos transferidos</p><p className="mt-1 text-3xl font-black text-ink">{impact.isLoading ? '…' : impact.isError || !impact.data ? 'No disponible' : impact.data.objectsCount}</p>{impact.isError && <p className="mt-2 text-sm text-error-600">No se pudieron cargar los objetos transferidos.</p>}</div>
        <div className="card p-5"><FiShield className="text-primary-700" size={22} /><p className="mt-4 font-bold text-ink">Métricas ambientales no publicadas</p><p className="mt-2 text-sm text-text-secondary">La metodología para estimarlas todavía está en validación.</p></div>
      </div>
      <div className="card mt-6 p-6 sm:p-8">
        <div className="flex items-start gap-3"><div className="rounded-2xl bg-lime p-3 text-primary-700">{company.verificationStatus === 'approved' ? <FiCheck size={20} /> : <FiClock size={20} />}</div><div><h2 className="text-xl font-bold text-ink">Verificación empresarial</h2>
        <p className="mt-2 text-text-secondary">
          Estado: <strong>{company.verificationStatus ?? (company.verified ? 'approved' : 'unrequested')}</strong>
        </p>
        </div></div>
        {canRequest && !requested && (
          <button className="btn-primary mt-4" onClick={() => void request()} disabled={requestVerification.isPending}>
            Solicitar verificación
          </button>
        )}
        {(requested || company.verificationStatus === 'pending') && (
          <p className="mt-4 text-sm text-text-secondary">Tu solicitud está pendiente de revisión.</p>
        )}
        {company.verificationStatus === 'rejected' && company.verificationReviewNote && (
          <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-error-600">
            Motivo del rechazo: {company.verificationReviewNote}
          </p>
        )}
      </div>
    </section>
  )
}

export default CompanyPage
