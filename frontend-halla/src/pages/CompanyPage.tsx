import { useState } from 'react'
import { toast } from 'sonner'
import { useCompanyDashboard, useRequestCompanyVerification } from '../api/hooks'

export function CompanyPage() {
  const { data, isLoading, isError } = useCompanyDashboard()
  const requestVerification = useRequestCompanyVerification()
  const [requested, setRequested] = useState(false)

  if (isLoading) return <div className="container mx-auto px-4 py-8">Cargando empresa...</div>
  if (isError || !data?.company) {
    return <div className="container mx-auto px-4 py-8 text-text-secondary">No tienes una empresa asociada.</div>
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
    <section className="container mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary">{company.name}</h1>
      <p className="mt-2 text-text-secondary">{company.description || 'Panel de empresa'}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><p className="text-sm text-text-secondary">Objetos donados</p><p className="mt-2 text-2xl font-bold">{company.totalObjects}</p></div>
        <div className="card p-5"><p className="text-sm text-text-secondary">Peso recuperado</p><p className="mt-2 text-2xl font-bold">{company.totalDonatedKg} kg</p></div>
        <div className="card p-5"><p className="text-sm text-text-secondary">CO₂e evitado</p><p className="mt-2 text-2xl font-bold">{company.totalCo2eKg} kg</p></div>
      </div>
      <div className="card mt-6 p-6">
        <h2 className="text-xl font-semibold text-text-primary">Verificación empresarial</h2>
        <p className="mt-2 text-text-secondary">
          Estado: <strong>{company.verificationStatus ?? (company.verified ? 'approved' : 'unrequested')}</strong>
        </p>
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
