import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiBriefcase, FiCheck, FiHeart, FiMapPin, FiMessageCircle, FiShare2, FiUser, FiX } from 'react-icons/fi'
import { toast } from 'sonner'
import { useAddToSaved, useCheckSaved, useCreateSwap, useFeed, useObject, useRemoveFromSaved } from '../api/hooks'
import { useAuth } from '../providers/useAuth'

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
  const { user } = useAuth()
  const { data, isLoading, isError } = useObject(objectId)
  const userObjects = useFeed({ userId: user?.id, limit: 20 }, undefined, !!user?.id)
  const savedQuery = useCheckSaved(objectId)
  const addToSaved = useAddToSaved()
  const removeFromSaved = useRemoveFromSaved()
  const [activeImage, setActiveImage] = useState(0)
  const [swapFormOpen, setSwapFormOpen] = useState(false)
  const [offeredObjectId, setOfferedObjectId] = useState('')
  const [wantedDescription, setWantedDescription] = useState('')
  const createSwap = useCreateSwap()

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

  const availableSwapObjects = userObjects.data?.pages
    .flatMap((page) => page.objects)
    .filter((item) => item.id !== object.id && item.type === 'swap' && item.availability === 'available') ?? []

  const handleSwapSubmit = async () => {
    if (!offeredObjectId) {
      toast.error('Elige qué objeto quieres ofrecer')
      return
    }

    try {
      await createSwap.mutateAsync({
        offeredObjectId: Number(offeredObjectId),
        wantedObjectId: object.id,
        wantedDescription: wantedDescription.trim() || undefined,
      })
      setSwapFormOpen(false)
      setOfferedObjectId('')
      setWantedDescription('')
      toast.success('Propuesta enviada')
    } catch {
      toast.error('No se pudo enviar la propuesta')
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
          {object.type === 'business_excess' && object.userId === user?.id && object.moderationStatus && object.moderationStatus !== 'approved' && (
            <div className={`mt-5 rounded-2xl p-4 text-sm ${object.moderationStatus === 'rejected' ? 'bg-red-50 text-error-600' : 'bg-cream text-text-secondary'}`}>
              <strong className="block text-ink">
                {object.moderationStatus === 'rejected' ? 'Anuncio rechazado' : 'Anuncio pendiente de revisión'}
              </strong>
              {object.moderationReviewNote && <span className="mt-1 block">Motivo: {object.moderationReviewNote}</span>}
            </div>
          )}

          <div className="my-7 grid gap-3 border-y border-[#e5e9e3] py-5 text-sm text-text-secondary">
            {object.location && <p className="flex items-start gap-3"><FiMapPin className="mt-0.5 shrink-0 text-primary-700" /><span><strong className="block text-ink">Ubicación aproximada</strong>{object.location.description}</span></p>}
            <p className="flex items-start gap-3"><FiUser className="mt-0.5 shrink-0 text-primary-700" /><span><strong className="block text-ink">Publicado por</strong>{object.author?.userName || 'Usuario de HALLA'}</span></p>
            {object.type === 'business_excess' && object.company && <p className="flex items-start gap-3"><FiBriefcase className="mt-0.5 shrink-0 text-primary-700" /><span><strong className="block text-ink">{object.company.name}</strong>{object.company.verified ? 'Empresa verificada' : 'Empresa en HALLA'}{object.category && <span className="block">Categoría: {object.category}</span>}{object.expiryDate && <span className="block">Disponible hasta: {new Date(object.expiryDate).toLocaleDateString()}</span>}</span></p>}
          </div>

          <div className="mt-7 flex flex-col gap-3">
            {object.type === 'swap' ? (
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => {
                  if (!user) {
                    toast.error('Inicia sesión para proponer un trueque')
                    return
                  }
                  setSwapFormOpen(true)
                }}
              >
                <FiMessageCircle /> Proponer un trueque
              </button>
            ) : (
              <button type="button" className="btn-primary w-full" onClick={() => toast.info('La mensajería estará disponible en una próxima fase.')}>
                <FiMessageCircle /> Me interesa
              </button>
            )}
            <button type="button" onClick={() => { void navigator.clipboard?.writeText(window.location.href); toast.success('Enlace copiado') }} className="btn-secondary w-full"><FiShare2 /> Compartir</button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-text-secondary"><FiCheck className="text-primary-700" /> Habla siempre dentro de HALLA y acuerda el punto de encuentro.</p>
        </section>
      </div>

      {swapFormOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-lg rounded-[2rem] bg-cream p-6 shadow-card-hover sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Nueva propuesta</p>
                <h2 className="display-font mt-2 text-2xl font-bold text-ink">¿Qué ofreces a cambio?</h2>
                <p className="mt-2 text-sm text-text-secondary">Elige uno de tus objetos publicados como trueque.</p>
              </div>
              <button type="button" onClick={() => setSwapFormOpen(false)} className="rounded-2xl p-2 text-text-secondary hover:bg-white hover:text-ink" aria-label="Cerrar"><FiX /></button>
            </div>
            <label className="label mt-6">Objeto que ofreces</label>
            <select value={offeredObjectId} onChange={(event) => setOfferedObjectId(event.target.value)} className="input mt-1.5">
              <option value="">Selecciona un objeto</option>
              {availableSwapObjects.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
            {userObjects.isLoading && <p className="mt-2 text-sm text-text-secondary">Cargando tus objetos...</p>}
            {!userObjects.isLoading && availableSwapObjects.length === 0 && <p className="mt-2 text-sm text-text-secondary">No tienes objetos disponibles para intercambiar. Publica uno como trueque primero.</p>}
            <label className="label mt-5">Mensaje opcional</label>
            <textarea value={wantedDescription} onChange={(event) => setWantedDescription(event.target.value)} className="input mt-1.5 min-h-24" placeholder="Cuéntale qué te gustaría intercambiar..." maxLength={1000} />
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setSwapFormOpen(false)} className="btn-secondary">Cancelar</button>
              <button type="button" onClick={() => void handleSwapSubmit()} className="btn-primary" disabled={createSwap.isPending || availableSwapObjects.length === 0}>{createSwap.isPending ? 'Enviando...' : 'Enviar propuesta'}</button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

export default ObjectDetailPage
