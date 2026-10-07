import { FiFilter, FiMap, FiX, FiSlidersHorizontal } from 'react-icons/fi'
import { useState } from 'react'

interface FeedFiltersProps {
  onMapToggle: (show: boolean) => void
  showMap: boolean
}

export function FeedFilters({ onMapToggle, showMap }: FeedFiltersProps) {
  const [showFilters, setShowFilters] = useState(false)

  return (
    <div className="px-4 py-3">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search bar */}
        <div className="relative flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar objetos, materiales, lugares..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Buscar objetos, materiales, lugares..."
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Filter chips */}
        <div className="hidden md:flex flex-wrap gap-2">
          <FilterChip label="Cerca de mí" icon={<FiMapPin className="w-3.5 h-3.5" />} />
          <FilterChip label="Donaciones" icon={null} color="bg-blue-100 text-blue-700" />
          <FilterChip label="Trueques" icon={null} color="bg-orange-100 text-orange-700" />
          <FilterChip label="Empresas" icon={null} color="bg-purple-100 text-purple-700" />
          <FilterChip label="Gratis" icon={null} color="bg-green-100 text-green-700" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMap(!showMap)}
            className={`btn-secondary ${showMap ? 'bg-primary-700 text-white' : ''}`}
          >
            <FiMap className="w-5 h-5" />
            <span className="hidden sm:inline">Mapa</span>
          </button>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary"
          >
            <FiSlidersHorizontal className="w-5 h-5" />
            <span className="hidden sm:inline">Filtros</span>
          </button>
        </div>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="mt-3 animate-in slide-up">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Radio (km)"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <select className="px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">Todas las categorías</option>
              <option value="furniture">Muebles</option>
              <option value="electronics">Electrónicos</option>
              <option value="books">Libros</option>
              <option value="clothing">Ropa</option>
              <option value="materials">Materiales</option>
            </select>
            <select className="px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">Cualquier estado</option>
              <option value="new">Nuevo</option>
              <option value="good">Bueno</option>
              <option value="fair">Regular</option>
              <option value="needs_repair">Para reparar</option>
            </select>
            <select className="px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">Ordenar por</option>
              <option value="newest">Más recientes</option>
              <option value="oldest">Más antiguos</option>
              <option value="nearest">Más cercanos</option>
              <option value="popular">Más guardados</option>
            </select>
          </div>
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, icon, color = 'bg-gray-100 text-gray-700' }: { label: string; icon?: React.ReactNode; color?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${color}`}>
      {icon}
      <span>{label}</span>
    </span>
  )
}

export default FeedFilters