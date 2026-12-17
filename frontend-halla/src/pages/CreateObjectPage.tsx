import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiCamera, FiCheck, FiGift, FiMapPin, FiRotateCcw, FiSearch, FiStar } from 'react-icons/fi'
import { toast } from 'sonner'
import { useCompanyDashboard, useCreateObject } from '../api/hooks'
import { useAuth } from '../providers/useAuth'
import type { ObjectType } from '../types/api'

const typeOptions: { value: ObjectType; label: string; description: string; icon: typeof FiGift }[] = [
  { value: 'giveaway', label: 'Quiero regalarlo', description: 'Para que alguien lo aproveche', icon: FiGift },
  { value: 'swap', label: 'Quiero intercambiarlo', description: 'Busco algo a cambio', icon: FiRotateCcw },
  { value: 'street_find', label: 'Lo he encontrado', description: 'Un hallazgo que merece otra vida', icon: FiSearch },
  { value: 'business_excess', label: 'Es un excedente', description: 'Para una empresa o negocio', icon: FiStar },
]

export function CreateObjectPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const createObject = useCreateObject()
  const [step, setStep] = useState(1)
  const [type, setType] = useState<ObjectType>('giveaway')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [locationDescription, setLocationDescription] = useState('')
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [category, setCategory] = useState<'stock' | 'furniture' | 'materials' | 'packaging' | 'other'>('other')
  const [expiryDate, setExpiryDate] = useState('')
  const companyQuery = useCompanyDashboard({ enabled: type === 'business_excess' })

  const useApproximateLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Este navegador no permite compartir la ubicación')
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords: current }) => {
        setCoordinates({
          latitude: Math.round(current.latitude * 1000) / 1000,
          longitude: Math.round(current.longitude * 1000) / 1000,
        })
        toast.success('Ubicación aproximada añadida')
      },
      () => toast.error('No se pudo obtener la ubicación. Puedes publicar sin coordenadas.'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  const onFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(event.target.files ?? []).slice(0, 5))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user || !title.trim() || !description.trim() || !locationDescription.trim()) return

    try {
      const created = await createObject.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        type,
        ...(type === 'business_excess' && companyQuery.data
          ? {
              companyId: companyQuery.data.company.id,
              category,
              expiryDate: expiryDate || undefined,
            }
          : {}),
        files,
        location: {
          description: locationDescription.trim(),
          latitude: coordinates?.latitude ?? null,
          longitude: coordinates?.longitude ?? null,
        },
      })
      toast.success(
        type === 'business_excess'
          ? 'Enviado a revisión. Puedes consultar el estado desde el detalle del anuncio.'
          : 'Publicado. Gracias por darle otra vida.',
      )
      navigate(type === 'business_excess' ? `/object/${created.object.id}` : '/')
    } catch (error) {
      console.error(error)
      toast.error('No se pudo publicar el objeto')
    }
  }

  return (
    <section className="container max-w-4xl py-8 sm:py-12">
      <button onClick={() => navigate(-1)} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary-700">
        <FiArrowLeft />
        Volver
      </button>
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">Publicar en HALLA</p>
        <h1 className="display-font mt-2 text-4xl font-bold text-ink">Dale otra vida a algo.</h1>
        <p className="mt-3 max-w-xl text-text-secondary">Cuéntanos qué tienes y conectaremos con alguien cerca de ti.</p>
      </div>

      <div className="mb-8 flex items-center gap-2">
        {[1, 2, 3].map((item) => <span key={item} className={`h-2 flex-1 rounded-full ${item <= step ? 'bg-primary-700' : 'bg-[#dfe6dd]'}`} />)}
      </div>

      <form onSubmit={handleSubmit} className="rounded-[2rem] border border-[#e5e9e3] bg-white p-5 shadow-card sm:p-8">
        {step === 1 && (
          <div className="animate-in">
            <h2 className="display-font text-2xl font-bold text-ink">¿Qué quieres hacer?</h2>
            <p className="mt-2 text-text-secondary">Elige la forma más natural de compartirlo.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {typeOptions.map((option) => {
                const Icon = option.icon
                const selected = type === option.value
                return (
                  <button type="button" key={option.value} onClick={() => setType(option.value)} className={`rounded-2xl border p-4 text-left transition-all ${selected ? 'border-primary-700 bg-primary-50 ring-2 ring-primary-100' : 'border-[#e5e9e3] hover:border-primary-300'}`}>
                    <span className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${selected ? 'bg-primary-700 text-lime' : 'bg-cream text-primary-700'}`}><Icon /></span>
                    <span className="block font-bold text-ink">{option.label}</span>
                    <span className="mt-1 block text-sm text-text-secondary">{option.description}</span>
                  </button>
                )
              })}
            </div>
            <button type="button" onClick={() => setStep(2)} className="btn-primary mt-8 w-full sm:w-auto">Continuar <FiCheck /></button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in">
            <h2 className="display-font text-2xl font-bold text-ink">Haz que se entienda.</h2>
            <p className="mt-2 text-text-secondary">Añade al menos una foto (obligatoria, hasta 5) y un título claro para que otras personas encuentren el objeto.</p>
            <label className="mt-6 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary-300 bg-primary-50/50 p-6 text-center hover:bg-primary-50">
              <FiCamera className="mb-3 text-3xl text-primary-700" />
              <span className="font-bold text-ink">{files.length ? `${files.length} foto(s) seleccionada(s)` : 'Añade hasta 5 fotos'}</span>
              <span className="mt-1 text-sm text-text-secondary">Obligatoria · JPG, PNG, GIF o WebP</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={onFilesSelected} className="sr-only" />
            </label>
            <label className="label mt-6">Título</label>
            <input value={title} onChange={(event) => setTitle(event.target.value)} className="input mt-1.5" placeholder="Ej. Mesa de madera maciza" required />
            <label className="label mt-5">Cuéntalo en pocas palabras</label>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="input mt-1.5 min-h-32" placeholder="Estado, medidas, detalles..." required />
            {type === 'business_excess' && (
              <div className="mt-5 grid gap-4 rounded-2xl bg-purple-50 p-4 sm:grid-cols-2">
                {companyQuery.data ? (
                  companyQuery.data.company.verificationStatus === 'approved' ? (
                    <p className="text-sm text-text-secondary sm:col-span-2">
                      Publicando en nombre de <strong>{companyQuery.data.company.name}</strong>. El anuncio se revisará antes de aparecer públicamente.
                    </p>
                  ) : (
                    <p className="text-sm text-text-secondary sm:col-span-2">
                      La empresa debe estar verificada antes de publicar excedentes. Revisa el estado o solicita la verificación en <Link className="font-bold underline" to="/company">tu panel de empresa</Link>.
                    </p>
                  )
                ) : companyQuery.isLoading ? (
                  <p className="text-sm text-text-secondary sm:col-span-2">Cargando empresa asociada…</p>
                ) : (
                  <p className="text-sm text-text-secondary sm:col-span-2">
                    Necesitas un perfil de empresa antes de publicar excedentes. <Link className="font-bold underline" to="/company">Crear perfil</Link>
                  </p>
                )}
                <label className="label">
                  Categoría
                  <select value={category} onChange={(event) => setCategory(event.target.value as typeof category)} className="input mt-1.5">
                    <option value="stock">Stock</option>
                    <option value="furniture">Mobiliario</option>
                    <option value="materials">Materiales</option>
                    <option value="packaging">Embalaje</option>
                    <option value="other">Otros</option>
                  </select>
                </label>
                <label className="label">
                  Fecha límite (opcional)
                  <input type="date" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} className="input mt-1.5" />
                </label>
              </div>
            )}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary">Atrás</button>
              <button type="button" onClick={() => setStep(3)} className="btn-primary flex-1">Añadir ubicación <FiMapPin /></button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in">
            <h2 className="display-font text-2xl font-bold text-ink">¿Dónde está?</h2>
            <p className="mt-2 text-text-secondary">
              Comparte una referencia aproximada. La dirección exacta se acuerda después.
              {files.length === 0 && ' Vuelve al paso anterior y añade al menos una foto para poder publicar.'}
            </p>
            <div className="mt-6 rounded-2xl bg-cream p-5">
              <FiMapPin className="text-2xl text-primary-700" />
              <p className="mt-3 font-bold text-ink">Ubicación aproximada</p>
              <p className="mt-1 text-sm text-text-secondary">Compartir coordenadas es opcional; guardamos una ubicación redondeada y no la dirección exacta.</p>
              <button type="button" onClick={useApproximateLocation} className="btn-secondary mt-4">
                <FiMapPin /> {coordinates ? 'Actualizar ubicación aproximada' : 'Añadir al mapa'}
              </button>
              {coordinates && <p className="mt-2 text-sm text-primary-700">Ubicación aproximada lista para el mapa.</p>}
            </div>
            <input value={locationDescription} onChange={(event) => setLocationDescription(event.target.value)} className="input mt-6" placeholder="Ej. Centro de Santiago, cerca de la plaza" required />
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={() => setStep(2)} className="btn-secondary">Atrás</button>
              <button type="submit" className="btn-primary flex-1" disabled={createObject.isPending || files.length === 0 || (type === 'business_excess' && companyQuery.data?.company.verificationStatus !== 'approved')}>{createObject.isPending ? 'Publicando...' : 'Publicar en HALLA'}</button>
            </div>
          </div>
        )}
      </form>
    </section>
  )
}

export default CreateObjectPage
