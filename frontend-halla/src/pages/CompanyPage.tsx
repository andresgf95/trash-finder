import { useState } from 'react'
import { toast } from 'sonner'
import { useCompanyDashboard, useRequestCompanyVerification } from '../api/hooks'
import { FiCheck, FiClock, FiPackage, FiShield, FiWind } from 'react-icons/fi'

export function CompanyPage() {
  const { data, isLoading, isError } = useCompanyDashboard()
  const requestVerification = useRequestCompanyVerification()
  const [requested, setRequested] = useState(false)

  if (isLoading) return <div className="container py-8"><div className="h-10 w-64 animate-pulse rounded-xl bg-[#e5e9e3]" /><div className="mt-6 h-40 animate-pulse rounded-[2rem] bg-[#e5e9e3]" /></div>
  if (isError || !data?.company) {
    return <div className="container py-8"><div className="card p-10 text-center"><p className="font-bold text-ink">No tienes una empresa asociada.</p><p className="mt-2 text-sm text-text-secondary">Cuando formes parte de una iniciativa, aparecerá aquí.</p></div></div>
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
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><FiPackage className="text-primary-700" size={22} /><p className="mt-4 text-sm text-text-secondary">Objetos donados</p><p className="mt-1 text-3xl font-black text-ink">{company.totalObjects}</p></div>
        <div className="card p-5"><FiWind className="text-primary-700" size={22} /><p className="mt-4 text-sm text-text-secondary">Peso recuperado</p><p className="mt-1 text-3xl font-black text-ink">{company.totalDonatedKg} kg</p></div>
        <div className="card p-5"><FiShield className="text-primary-700" size={22} /><p className="mt-4 text-sm text-text-secondary">CO₂e evitado</p><p className="mt-1 text-3xl font-black text-ink">{company.totalCo2eKg} kg</p></div>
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
      </div>
    </section>
  )
}

export default CompanyPage
