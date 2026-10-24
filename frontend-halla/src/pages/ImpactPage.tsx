import { Link } from 'react-router-dom'
import { useGlobalImpact, useLeaderboard, useUserImpact } from '../api/hooks'

export function ImpactPage() {
  const userImpact = useUserImpact()
  const globalImpact = useGlobalImpact()
  const leaderboard = useLeaderboard('users', 'month', 10)

  if (userImpact.isLoading || globalImpact.isLoading || leaderboard.isLoading) {
    return <div className="container mx-auto px-4 py-8">Cargando impacto...</div>
  }

  if (userImpact.isError || globalImpact.isError || leaderboard.isError) {
    return <div className="container mx-auto px-4 py-8 text-error-600">No se pudo cargar el impacto.</div>
  }

  const user = userImpact.data
  const global = globalImpact.data
  return (
    <section className="container mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary">Impacto circular</h1>
      <p className="mt-2 text-text-secondary">Mide lo que recuperamos juntos y tu contribución.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Tus objetos', user?.objectsCount ?? 0],
          ['Tus kilos recuperados', `${user?.totalKg ?? 0} kg`],
          ['CO₂e evitado por ti', `${user?.co2eKg ?? 0} kg`],
          ['Objetos recuperados', global?.objectsCount ?? 0],
        ].map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-sm text-text-secondary">{label}</p>
            <p className="mt-2 text-2xl font-bold text-primary-700">{value}</p>
          </div>
        ))}
      </div>
      <div className="card mt-6 p-6">
        <h2 className="text-xl font-semibold text-text-primary">Clasificación mensual</h2>
        <div className="mt-4 divide-y divide-gray-100">
          {(leaderboard.data ?? []).map((entry, index) => (
            <div key={`${entry.entityId}-${entry.periodStart}`} className="flex items-center justify-between py-3">
              <span className="text-text-primary">#{index + 1} Usuario {entry.entityId}</span>
              <span className="font-semibold text-text-primary">{entry.totalKg} kg</span>
            </div>
          ))}
          {(leaderboard.data ?? []).length === 0 && (
            <p className="py-3 text-text-secondary">Aún no hay datos materializados para este período.</p>
          )}
        </div>
      </div>
      <Link to="/" className="btn-secondary mt-6 inline-flex">Volver al feed</Link>
    </section>
  )
}

export default ImpactPage
