import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiBriefcase, FiCheck, FiHeart, FiMapPin, FiMessageCircle, FiShare2, FiUser } from 'react-icons/fi'
import { toast } from 'sonner'
import { useAddToSaved, useCheckSaved, useObject, useRemoveFromSaved } from '../api/hooks'

const typeLabels = {
  street_find: 'Hallazgo',
  giveaway: 'Donación',
  swap: 'Trueque',
  business_excess: 'Excedente de empresa',
} as const

export function ObjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const objectId = Number(id)
  const { data, isLoading, isError } = useObject(objectId)
  const savedQuery = useCheckSaved(objectId)
  const addToSaved = useAddToSaved()
  const removeFromSaved = useRemoveFromSaved()
  const [activeImage, setActiveImage] = useState(0)

  if (isLoading) {
    return <div className="container py-16 text-center text-text-secondary">Cargando objeto...</div>
  }

  if (isError || !data?.object) {
    return (
      <div className="container py-16 text-center">
        <p className="text-error">No se pudo cargar el objeto.</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">Volver al feed</Link>
      </div>
    )
  }

  const object = data.object
  const images = object.files ?? []
  const isSaved = savedQuery.data?.isSaved ?? object.isSaved ?? false
  const isSaving = addToSaved.isPending || removeFromSaved.isPending
  const handleSave = async () => {
    try {
      if (isSaved) {
        await removeFromSaved.mutateAsync(object.id)
        toast.success('Eliminado de guardados')
      } else {
        await addToSaved.mutateAsync(object.id)
        toast.success('Guardado para después')
      }
      await savedQuery.refetch()
    } catch (error) {
      console.error(error)
      toast.error('No se pudo actualizar tus guardados')
    }
  }

  return (
    <article className="container max-w-6xl py-8 sm:py-12">
      <button onClick={() => navigate(-1)} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary-700">
        <FiArrowLeft />
        Volver
      </button>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <section>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#e8eee8]">
            <div className="aspect-square sm:aspect-[1.15]">
              {images[activeImage] ? (
                <img src={images[activeImage].path} alt={object.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-primary-700/40">
                  <FiHeart className="text-6xl" />
                </div>
              )}
            </div>
            <span className="badge absolute left-4 top-4 bg-white/90 text-primary-700 shadow-sm backdrop-blur-sm">{typeLabels[object.type]}</span>
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((image, index) => (
                <button type="button" key={image.id} onClick={() => setActiveImage(index)} className={`aspect-square overflow-hidden rounded-xl border-2 ${activeImage === index ? 'border-primary-700' : 'border-transparent'}`}>
                  <img src={image.path} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[2rem] border border-[#e5e9e3] bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className={`badge ${object.availability === 'available' ? 'bg-primary-50 text-primary-700' : 'bg-cream text-text-secondary'}`}>
                {object.availability === 'available' ? 'Disponible' : object.availability ?? 'Publicado'}
              </span>
              <h1 className="display-font mt-4 text-3xl font-bold leading-tight text-ink sm:text-4xl">{object.title}</h1>
            </div>
            <button type="button" onClick={handleSave} disabled={isSaving} className={`rounded-2xl border p-3 transition-colors ${isSaved ? 'border-primary-700 bg-primary-50 text-primary-700' : 'border-[#e5e9e3] text-text-secondary hover:text-primary-700'}`} aria-label={isSaved ? 'Quitar de guardados' : 'Guardar'}>
              <FiHeart className={isSaved ? 'fill-current' : ''} />
            </button>
          </div>
          <p className="mt-6 whitespace-pre-line leading-7 text-text-secondary">{object.description}</p>

          <div className="my-7 grid gap-3 border-y border-[#e5e9e3] py-5 text-sm text-text-secondary">
            {object.location && <p className="flex items-start gap-3"><FiMapPin className="mt-0.5 shrink-0 text-primary-700" /><span><strong className="block text-ink">Ubicación aproximada</strong>{object.location.description}</span></p>}
            <p className="flex items-start gap-3"><FiUser className="mt-0.5 shrink-0 text-primary-700" /><span><strong className="block text-ink">Publicado por</strong>{object.author?.userName || 'Usuario de HALLA'}</span></p>
            {object.type === 'business_excess' && object.company && <p className="flex items-start gap-3"><FiBriefcase className="mt-0.5 shrink-0 text-primary-700" /><span><strong className="block text-ink">{object.company.name}</strong>{object.company.verified ? 'Empresa verificada' : 'Empresa en HALLA'}</span></p>}
          </div>

          {object.impact && (
            <div className="rounded-2xl bg-primary-50 p-4">
              <p className="text-sm font-bold text-primary-700">✦ Impacto de esta segunda vida</p>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-text-secondary">
                <span><strong className="block text-lg text-ink">{object.impact.co2eKg.toFixed(1)} kg</strong>CO₂e evitados</span>
                <span><strong className="block text-lg text-ink">{object.impact.livesExtendedYears.toFixed(1)}</strong>años de vida útil</span>
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3">
            {object.type === 'swap' ? (
              <button type="button" className="btn-primary w-full"><FiMessageCircle /> Proponer un trueque</button>
            ) : (
              <button type="button" className="btn-primary w-full"><FiMessageCircle /> Me interesa</button>
            )}
            <button type="button" onClick={() => { void navigator.clipboard?.writeText(window.location.href); toast.success('Enlace copiado') }} className="btn-secondary w-full"><FiShare2 /> Compartir</button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-text-secondary"><FiCheck className="text-primary-700" /> Habla siempre dentro de HALLA y acuerda el punto de encuentro.</p>
        </section>
      </div>
    </article>
  )
}

export default ObjectDetailPage
