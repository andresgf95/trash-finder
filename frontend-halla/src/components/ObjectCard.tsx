import { NavLink } from 'react-router-dom'
import { FiHeart, FiMapPin, FiTag, FiUser, FiClock, FiExternalLink } from 'react-icons/fi'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { FiMapPin as FiMapPinIcon, FiGift, FiRotateCcw, FiBuilding2 } from 'react-icons/fi'

interface ObjectCardProps {
  object: any
}

export function ObjectCard({ object }: ObjectCardProps) {
  const typeConfig = {
    street_find: { icon: FiMapPinIcon, color: 'bg-primary-100 text-primary-700', label: 'Hallazgo' },
    giveaway: { icon: FiGift, color: 'bg-blue-100 text-blue-700', label: 'Donación' },
    swap: { icon: FiRotateCcw, color: 'bg-orange-100 text-orange-700', label: 'Trueque' },
    business_excess: { icon: FiBuilding2, color: 'bg-purple-100 text-purple-700', label: 'Empresa' },
  }

  const config = typeConfig[object.type as keyof typeof typeConfig] || typeConfig.street_find
  const timeAgo = formatDistanceToNow(new Date(object.createdAt), { addSuffix: true, locale: es })
  const primaryImage = object.images?.[0] || object.files?.[0]?.path

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k'
    return num.toString()
  }

  const getImpactText = (obj: any) => {
    if (!obj.impact) return null
    const parts = []
    if (obj.impact.co2eKg) parts.push(`${obj.impact.co2eKg.toFixed(1)}kg CO₂e`)
    if (obj.impact.weightKg) parts.push(`${obj.impact.weightKg.toFixed(1)}kg`)
    return parts.join(' • ')
  }

  return (
    <NavLink to={`/object/${object.id}`} className="card-hover group">
      <div className="relative aspect-video overflow-hidden bg-gray-100">
        {object.images?.[0] || object.files?.[0] ? (
          <img
            src={object.images?.[0] || object.files?.[0]?.path}
            alt={object.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14l-6-6H8l-6 6v8a2 2 0 002 2h12a2 2 0 002-2V7.414" />
            </svg>
          </div>
        )}

        {/* Tipo badge */}
        <div className="absolute top-2 left-2 z-10">
          <span className={`badge ${config.color} flex items-center gap-1`}>
            <config.icon className="w-3 h-3" />
            {config.label}
          </span>
        </div>

        {/* Guardar */}
        <button
          className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm text-text-secondary hover:text-primary-600 hover:bg-white transition-colors group-hover:opacity-100 opacity-0 group-hover:opacity-100"
          onClick={(e) => e.preventDefault()}
          aria-label="Guardar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 17.364z" />
          </svg>
        </button>

        {/* Impact badge */}
        {object.impact && (
          <div className="absolute bottom-2 left-2 right-2 z-10 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-xs text-text-secondary group-hover:opacity-100 opacity-0 group-hover:opacity-100 transition-opacity">
            🌱 {getImpactText(object)}
          </div>
        )}

        {/* Company badge */}
        {object.company && (
          <div className="absolute top-2 left-2 z-10">
            <span className="badge bg-purple-100 text-purple-700 flex items-center gap-1">
              <FiBuilding2 className="w-3 h-3" />
              {object.company.name}
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-text-primary line-clamp-1 group-hover:text-primary-700 transition-colors">
            {object.title}
          </h3>
        </div>

        <p className="text-text-secondary text-sm line-clamp-2 mb-3">
          {object.description}
        </p>

        <div className="flex items-center gap-3 text-xs text-text-secondary">
          <span className="flex items-center gap-1">
            <FiUser className="w-3.5 h-3.5" />
            {object.author?.userName || 'Usuario'}
          </span>
          {object.location && (
            <span className="flex items-center gap-1">
              <FiMapPin className="w-3.5 h-3.5" />
              {object.location.description}
            </span>
          )}
          <span className="flex items-center gap-1">
            <FiClock className="w-3.5 h-3.5" />
            {timeAgo}
          </span>
        </div>

        {object.tags && object.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {object.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="tag tag-secondary">
                #{tag}
              </span>
            ))}
            {object.tags.length > 3 && (
              <span className="tag tag-secondary">+{object.tags.length - 3}</span>
            )}
          </div>}

        {/* Impact badge */}
        {object.impact && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full inline-flex">
              <span>🌱</span>
              <span>{getImpactText(object)}</span>
            </div>
          </div>
        )}
      </div>
    </NavLink>
  )
}

// Helper para locale español
const es = {
  code: 'es',
  formatDistance: (distance: number, _options: any) => {
    if (distance < 60) return 'hace unos segundos'
    if (distance < 3600) return `hace ${Math.floor(distance / 60)} min`
    if (distance < 86400) return `hace ${Math.floor(distance / 3600)} h`
    if (distance < 2592000) return `hace ${Math.floor(distance / 86400)} d`
    return `hace ${Math.floor(distance / 2592000)} mes`
  }
}

export default ObjectCard