import { Link } from 'react-router-dom'
import { useGlobalImpact, useLeaderboard, useUserImpact } from '../api/hooks'
import { FiArrowUpRight, FiGlobe, FiPackage, FiStar, FiWind } from 'react-icons/fi'

export function ImpactPage() {
  const userImpact = useUserImpact()
  const globalImpact = useGlobalImpact()
  const leaderboard = useLeaderboard('users', 'month', 10)

  if (userImpact.isLoading || globalImpact.isLoading || leaderboard.isLoading) {
    return <div className="container py-8"><div className="h-10 w-64 animate-pulse rounded-xl bg-[#e5e9e3]" /><div className="mt-6 h-48 animate-pulse rounded-[2rem] bg-[#e5e9e3]" /></div>
  }

  if (userImpact.isError || globalImpact.isError || leaderboard.isError) {
    return <div className="container py-8"><div className="card p-8 text-center"><p className="font-bold text-ink">No se pudo cargar el impacto.</p><Link to="/" className="btn-secondary mt-4 inline-flex">Volver al feed</Link></div></div>
  }

  const user = userImpact.data
  const global = globalImpact.data
  return (
    <section className="container max-w-5xl py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Pequeños gestos, gran cambio</p><h1 className="display-font mt-2 text-4xl font-bold text-ink">Impacto circular</h1><p className="mt-2 text-text-secondary">Mide lo que recuperamos juntos y tu contribución.</p></div>
        <Link to="/" className="btn-secondary hidden sm:inline-flex">Explorar objetos <FiArrowUpRight /></Link>
      </div>
      <div className="mt-8 overflow-hidden rounded-[2rem] bg-primary-700 p-6 text-white shadow-card sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-wider text-white/60">Tu huella</p><p className="mt-2 max-w-xl text-2xl font-bold sm:text-3xl">Cada objeto que vuelve a circular cuenta.</p></div><FiWind className="text-lime" size={32} /></div>
        <div className="mt-8 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full w-2/3 rounded-full bg-lime" /></div>
        <p className="mt-3 text-sm text-white/70">Sigue compartiendo para hacer crecer tu impacto.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { key: 'objects', label: 'Tus objetos', value: user?.objectsCount ?? 0, icon: <FiPackage /> },
          { key: 'weight', label: 'Tus kilos recuperados', value: `${user?.totalKg ?? 0} kg`, icon: <FiWind /> },
          { key: 'co2', label: 'CO₂e evitado por ti', value: `${user?.co2eKg ?? 0} kg`, icon: <FiStar /> },
          { key: 'global', label: 'Objetos recuperados', value: global?.objectsCount ?? 0, icon: <FiGlobe /> },
        ].map(({ key, label, value, icon }) => (
          <div key={key} className="card p-5"><div className="flex items-center justify-between"><span className="rounded-2xl bg-lime p-2.5 text-primary-700">{icon}</span><span className="text-xs font-bold uppercase tracking-wider text-text-secondary">HALLA</span></div>
            <p className="text-sm text-text-secondary">{label}</p>
            <p className="mt-2 text-3xl font-black text-primary-700">{value}</p>
          </div>
        ))}
      </div>
      <div className="card mt-6 p-6 sm:p-8">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Comunidad</p><h2 className="mt-1 text-2xl font-bold text-ink">Clasificación mensual</h2></div><FiStar className="text-primary-700" /></div>
        <div className="mt-4 divide-y divide-gray-100">
          {(leaderboard.data ?? []).map((entry, index) => (
            <div key={`${entry.entityId}-${entry.periodStart}`} className="flex items-center justify-between py-3">
              <span className="font-semibold text-ink"><span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-cream text-sm text-primary-700">#{index + 1}</span> Usuario {entry.entityId}</span>
              <span className="font-bold text-primary-700">{entry.totalKg} kg</span>
            </div>
          ))}
          {(leaderboard.data ?? []).length === 0 && (
            <p className="py-3 text-text-secondary">Aún no hay datos materializados para este período.</p>
          )}
        </div>
      </div>
      <Link to="/" className="btn-secondary mt-6 inline-flex sm:hidden">Volver al feed</Link>
    </section>
  )
}

export default ImpactPage
