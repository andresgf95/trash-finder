import { Link } from 'react-router-dom'
import { useGlobalImpact, useUserImpact } from '../api/hooks'
import { FiArrowUpRight, FiGlobe, FiPackage, FiShield } from 'react-icons/fi'
import { useAuth } from '../providers/useAuth'

export function ImpactPage() {
  const { isAuthenticated } = useAuth()
  const userImpact = useUserImpact(isAuthenticated)
  const globalImpact = useGlobalImpact()

  if ((isAuthenticated && userImpact.isLoading) || globalImpact.isLoading) {
    return <div className="container py-8"><div className="h-10 w-64 animate-pulse rounded-xl bg-[#e5e9e3]" /><div className="mt-6 h-48 animate-pulse rounded-[2rem] bg-[#e5e9e3]" /></div>
  }

  if ((isAuthenticated && userImpact.isError) || globalImpact.isError) {
    return <div className="container py-8"><div className="card p-8 text-center"><p className="font-bold text-ink">No se pudo cargar el impacto.</p><Link to="/" className="btn-secondary mt-4 inline-flex">Volver al feed</Link></div></div>
  }

  const user = isAuthenticated ? userImpact.data : undefined
  const global = globalImpact.data
  return (
    <section className="container max-w-5xl py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Actividad confirmada, sin inflar resultados</p><h1 className="display-font mt-2 text-4xl font-bold text-ink">Impacto circular</h1><p className="mt-2 text-text-secondary">Consulta los trueques completados y los objetos transferidos.</p></div>
        <Link to="/" className="btn-secondary hidden sm:inline-flex">Explorar objetos <FiArrowUpRight /></Link>
      </div>
      {!isAuthenticated && <div className="mt-6 rounded-2xl bg-lime/50 p-4 text-ink">Inicia sesión para consultar tu contribución personal. <Link className="font-bold underline" to="/login">Entrar en HALLA</Link></div>}
      <div className="mt-8 overflow-hidden rounded-[2rem] bg-primary-700 p-6 text-white shadow-card sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-wider text-white/60">Trueques completados</p><p className="mt-2 max-w-xl text-2xl font-bold sm:text-3xl">Cada acuerdo confirmado por ambas personas cuenta una vez.</p></div><FiPackage className="text-lime" size={32} /></div>
        <p className="mt-4 text-sm text-white/70">También contamos por separado los objetos que pasan a transferidos; un trueque puede incluir más de un objeto. Donaciones y excedentes empresariales no se suman todavía porque su flujo de entrega no está confirmado. No publicamos estimaciones de CO₂e.</p>
      </div>
      <div className={`mt-6 grid gap-4 sm:grid-cols-2 ${isAuthenticated ? 'lg:grid-cols-2' : 'lg:grid-cols-1'}`}>
        {[
          ...(isAuthenticated ? [
            { key: 'user-swaps', label: 'Trueques completados por ti', value: user?.completedSwapsCount ?? 0, icon: <FiPackage /> },
            { key: 'user-objects', label: 'Objetos transferidos por ti', value: user?.objectsCount ?? 0, icon: <FiPackage /> },
          ] : []),
          { key: 'global-swaps', label: 'Trueques completados en HALLA', value: global?.completedSwapsCount ?? 0, icon: <FiGlobe /> },
          { key: 'global-objects', label: 'Objetos transferidos en HALLA', value: global?.objectsCount ?? 0, icon: <FiGlobe /> },
        ].map(({ key, label, value, icon }) => (
          <div key={key} className="card p-5"><div className="flex items-center justify-between"><span className="rounded-2xl bg-lime p-2.5 text-primary-700">{icon}</span><span className="text-xs font-bold uppercase tracking-wider text-text-secondary">HALLA</span></div>
            <p className="text-sm text-text-secondary">{label}</p>
            <p className="mt-2 text-3xl font-black text-primary-700">{value}</p>
          </div>
        ))}
      </div>
      <div className="card mt-6 flex items-start gap-4 p-6 sm:p-8">
        <span className="rounded-2xl bg-lime p-3 text-primary-700"><FiShield size={20} /></span>
        <div>
          <p className="eyebrow">Criterio de transparencia</p>
          <h2 className="mt-1 text-xl font-bold text-ink">Una publicación no equivale a un trueque completado</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Los trueques cuentan acuerdos confirmados por ambas partes; los objetos transferidos
            cuentan cada objeto una vez. No son una medición de residuos evitados ni de emisiones;
            la metodología ambiental está pendiente de validación independiente.
          </p>
        </div>
      </div>
      <Link to="/" className="btn-secondary mt-6 inline-flex sm:hidden">Volver al feed</Link>
    </section>
  )
}

export default ImpactPage
