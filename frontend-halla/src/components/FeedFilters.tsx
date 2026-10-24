import { FiFilter, FiMap, FiMapPin } from 'react-icons/fi'
import { useState, type FormEvent, type ReactNode } from 'react'

interface FeedFiltersProps {
  onMapToggle: (show: boolean) => void
  showMap: boolean
  onSearch?: (query: string) => void
}

export function FeedFilters({ onMapToggle, showMap, onSearch }: FeedFiltersProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [query, setQuery] = useState('')

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch?.(query.trim())
  }

  return (
    <div className="px-4 py-3">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <form onSubmit={handleSearch} className="relative w-full max-w-md flex-1">
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar objetos, materiales, lugares..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-text-primary placeholder:text-text-secondary focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <svg className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </form>

        <div className="hidden flex-wrap gap-2 md:flex">
          <FilterChip label="Cerca de mí" icon={<FiMapPin className="h-3.5 w-3.5" />} />
          <FilterChip label="Donaciones" color="bg-blue-100 text-blue-700" />
          <FilterChip label="Trueques" color="bg-orange-100 text-orange-700" />
          <FilterChip label="Empresas" color="bg-purple-100 text-purple-700" />
          <FilterChip label="Gratis" color="bg-green-100 text-green-700" />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onMapToggle(!showMap)}
            className={`btn-secondary ${showMap ? 'bg-primary-700 text-white' : ''}`}
          >
            <FiMap className="h-5 w-5" />
            <span className="hidden sm:inline">Mapa</span>
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary">
            <FiFilter className="h-5 w-5" />
            <span className="hidden sm:inline">Filtros</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Radio (km)"
            className="min-w-[200px] flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <select className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="">Todas las categorías</option>
            <option value="furniture">Muebles</option>
            <option value="electronics">Electrónicos</option>
            <option value="books">Libros</option>
            <option value="clothing">Ropa</option>
            <option value="materials">Materiales</option>
          </select>
          <select className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="">Cualquier estado</option>
            <option value="new">Nuevo</option>
            <option value="good">Bueno</option>
            <option value="fair">Regular</option>
            <option value="needs_repair">Para reparar</option>
          </select>
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, icon, color = 'bg-gray-100 text-gray-700' }: { label: string; icon?: ReactNode; color?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${color}`}>
      {icon}
      <span>{label}</span>
    </span>
  )
}

export default FeedFilters
