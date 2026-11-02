import { NavLink } from 'react-router-dom'
import { FiBriefcase, FiClock, FiGift, FiHeart, FiMapPin, FiRotateCcw, FiUser } from 'react-icons/fi'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'
import { useAddToSaved, useRemoveFromSaved } from '../api/hooks'
import type { ObjectFeedItem } from '../types/api'

interface ObjectCardProps {
  object: ObjectFeedItem
}

const typeConfig = {
  street_find: { icon: FiMapPin, color: 'bg-primary-100 text-primary-700', label: 'Hallazgo' },
  giveaway: { icon: FiGift, color: 'bg-blue-100 text-blue-700', label: 'Donación' },
  swap: { icon: FiRotateCcw, color: 'bg-secondary-100 text-secondary-700', label: 'Trueque' },
  business_excess: { icon: FiBriefcase, color: 'bg-purple-100 text-purple-700', label: 'Empresa' },
}

export function ObjectCard({ object }: ObjectCardProps) {
  const addToSaved = useAddToSaved()
  const removeFromSaved = useRemoveFromSaved()
  const config = typeConfig[object.type as keyof typeof typeConfig] || typeConfig.street_find
  const timeAgo = formatDistanceToNow(new Date(object.createdAt), { addSuffix: true, locale: es })
  const impactText = getImpactText(object)
  const image = object.images?.[0] || object.files?.[0]?.path
  const isSaved = object.isSaved

  const handleSave = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    try {
      if (isSaved) {
        await removeFromSaved.mutateAsync(object.id)
        toast.success('Eliminado de guardados')
      } else {
        await addToSaved.mutateAsync(object.id)
        toast.success('Guardado para después')
      }
    } catch (error) {
      console.error(error)
      toast.error('No se pudo actualizar tus guardados')
    }
  }

  return (
    <NavLink to={`/object/${object.id}`} className="card-hover group">
      <div className="relative aspect-[1.15] overflow-hidden bg-[#e8eee8]">
        {image ? (
          <img
            src={image}
            alt={object.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-primary-700/50">
            <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14l-6-6H8l-6 6v8a2 2 0 002 2h12a2 2 0 002-2V7.414" />
            </svg>
          </div>
        )}

        <div className="absolute left-3 top-3 z-10">
          <span className={`badge ${config.color} shadow-sm`}>
            <config.icon className="h-3.5 w-3.5" />
            {config.label}
          </span>
        </div>

        <button
          className="absolute right-3 top-3 z-10 rounded-xl bg-white/90 p-2.5 text-text-secondary shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-primary-700"
          onClick={handleSave}
          disabled={addToSaved.isPending || removeFromSaved.isPending}
          aria-label={isSaved ? 'Quitar de guardados' : 'Guardar'}
        >
          <FiHeart className={`h-4 w-4 ${isSaved ? 'fill-current text-primary-700' : ''}`} />
        </button>

        {impactText && (
          <div className="absolute bottom-3 left-3 right-3 z-10 rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-text-secondary shadow-sm backdrop-blur-sm">
            <span className="mr-1">✦</span>
            {impactText}
          </div>
        )}

        {object.company && (
          <div className="absolute bottom-3 left-3 z-10">
            <span className="badge bg-white/90 text-purple-700 shadow-sm backdrop-blur-sm">
              <FiBriefcase className="h-3.5 w-3.5" />
              {object.company.name}
            </span>
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="mb-2 line-clamp-1 font-bold text-ink transition-colors group-hover:text-primary-700">
          {object.title}
        </h3>
        <p className="mb-4 line-clamp-2 text-sm leading-5 text-text-secondary">{object.description}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-text-secondary">
          <span className="flex items-center gap-1">
            <FiUser className="h-3.5 w-3.5" />
            {object.author?.userName || 'Usuario'}
          </span>
          {object.location && (
            <span className="flex items-center gap-1 truncate">
              <FiMapPin className="h-3.5 w-3.5" />
              {object.location.description}
            </span>
          )}
          <span className="flex items-center gap-1">
            <FiClock className="h-3.5 w-3.5" />
            {timeAgo}
          </span>
        </div>

        {object.tags && object.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {object.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="tag">
                #{tag}
              </span>
            ))}
            {object.tags.length > 3 && <span className="tag">+{object.tags.length - 3}</span>}
          </div>
        )}

        {impactText && (
          <div className="mt-4 border-t border-[#e5e9e3] pt-4">
            <div className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1.5 text-xs font-bold text-primary-700">
              <span>Segunda vida</span>
              <span aria-hidden="true">→</span>
            </div>
          </div>
        )}
      </div>
    </NavLink>
  )
}

function getImpactText(object: ObjectFeedItem) {
  if (!object.impact) return null
  const parts: string[] = []
  if (object.impact.co2eKg) parts.push(`${object.impact.co2eKg.toFixed(1)}kg CO₂e`)
  if (object.impact.weightKg) parts.push(`${object.impact.weightKg.toFixed(1)}kg`)
  return parts.join(' • ')
}

export default ObjectCard
