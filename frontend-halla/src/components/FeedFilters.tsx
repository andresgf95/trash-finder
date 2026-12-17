import { useState, type FormEvent } from 'react'
import { FiFilter, FiMap, FiMapPin, FiSearch, FiX } from 'react-icons/fi'
import type { ObjectType, SearchParams } from '../types/api'
import { objectTypePresentation } from '../utils/objectPresentation'

interface FeedFiltersProps {
  onMapToggle: (show: boolean) => void
  showMap: boolean
  filters: SearchParams
  onFiltersChange: (filters: SearchParams) => void
  onSearch: (query: string) => void
}

const typeFilters: { value: ObjectType; label: string; color: string }[] = [
  { value: 'giveaway', label: 'Donaciones', color: objectTypePresentation.giveaway.badgeClass },
  { value: 'swap', label: 'Trueques', color: objectTypePresentation.swap.badgeClass },
  { value: 'business_excess', label: 'Empresas', color: objectTypePresentation.business_excess.badgeClass },
  { value: 'street_find', label: 'Hallazgos', color: objectTypePresentation.street_find.badgeClass },
]

export function FeedFilters({
  onMapToggle,
  showMap,
  filters,
  onFiltersChange,
  onSearch,
}: FeedFiltersProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [query, setQuery] = useState(filters.q ?? '')
  const [locationError, setLocationError] = useState('')

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch(query.trim())
  }

  const toggleType = (type: ObjectType) => {
    onFiltersChange({ ...filters, type: filters.type === type ? undefined : type })
  }

  const useCurrentLocation = () => {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('La ubicación no está disponible en este navegador.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onFiltersChange({
          ...filters,
          latitude: Math.round(coords.latitude * 1000) / 1000,
          longitude: Math.round(coords.longitude * 1000) / 1000,
          radius: filters.radius ?? 5000,
        })
      },
      () => setLocationError('No se pudo obtener tu ubicación. Revisa el permiso del navegador.'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  const setRadius = (radius: number) => {
    onFiltersChange({ ...filters, radius })
  }

  const clearFilters = () => {
    onFiltersChange({ q: filters.q })
    setLocationError('')
  }

  return (
    <div className="container py-4">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <form onSubmit={handleSearch} className="relative w-full max-w-md flex-1">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar objetos o descripciones..."
            aria-label="Buscar objetos"
            className="input pl-10"
          />
          <FiSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" />
        </form>

        <div className="hidden flex-wrap gap-2 md:flex" aria-label="Filtrar por tipo">
          {typeFilters.map((filter) => (
            <FilterChip
              key={filter.value}
              label={filter.label}
              color={filter.color}
              active={filters.type === filter.value}
              onClick={() => toggleType(filter.value)}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMapToggle(!showMap)}
            aria-pressed={showMap}
            className={`btn-secondary ${showMap ? 'border-primary-700 bg-primary-700 text-white' : ''}`}
          >
            <FiMap className="h-5 w-5" />
            <span className="hidden sm:inline">Mapa</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            className="btn-secondary"
          >
            <FiFilter className="h-5 w-5" />
            <span className="hidden sm:inline">Filtros</span>
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 md:hidden" aria-label="Filtrar por tipo">
        {typeFilters.map((filter) => (
          <FilterChip
            key={filter.value}
            label={filter.label}
            color={filter.color}
            active={filters.type === filter.value}
            onClick={() => toggleType(filter.value)}
          />
        ))}
      </div>

      {showFilters && (
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-soft">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              Radio
              <select
                className="input w-28"
                value={Math.round((filters.radius ?? 5000) / 1000)}
                onChange={(event) => setRadius(Number(event.target.value) * 1000)}
                disabled={filters.latitude == null}
                aria-label="Radio de búsqueda en kilómetros"
              >
                {[1, 5, 10, 25, 50].map((km) => (
                  <option key={km} value={km}>{km} km</option>
                ))}
              </select>
            </label>
            <button type="button" className="btn-secondary" onClick={useCurrentLocation}>
              <FiMapPin /> {filters.latitude != null ? 'Actualizar ubicación' : 'Cerca de mí'}
            </button>
            {(filters.latitude != null || filters.type) && (
              <button type="button" className="btn-secondary" onClick={clearFilters}>
                <FiX /> Limpiar filtros
              </button>
            )}
          </div>
          {filters.latitude != null && (
            <p className="mt-2 text-xs text-text-secondary">
              Búsqueda aproximada dentro de {Math.round((filters.radius ?? 5000) / 1000)} km. Las
              coordenadas se redondean antes de enviarse.
            </p>
          )}
          {locationError && <p className="mt-2 text-sm text-error-600" role="alert">{locationError}</p>}
        </div>
      )}
    </div>
  )
}

function FilterChip({
  label,
  color,
  active,
  onClick,
}: {
  label: string
  color: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${color} ${
        active ? 'ring-2 ring-ink ring-offset-2' : 'opacity-80 hover:opacity-100'
      }`}
    >
      {active ? <FiX aria-hidden="true" /> : <FiMapPin aria-hidden="true" />}
      <span>{label}</span>
    </button>
  )
}

export default FeedFilters
