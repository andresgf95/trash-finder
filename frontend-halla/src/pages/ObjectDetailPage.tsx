import { Link, useParams } from 'react-router-dom'
import { useObject } from '../api/hooks'

export function ObjectDetailPage() {
  const { id } = useParams()
  const objectId = Number(id)
  const { data, isLoading, isError } = useObject(objectId)

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Cargando objeto...</div>
  }

  if (isError || !data?.object) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-error-600">No se pudo cargar el objeto.</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">Volver al feed</Link>
      </div>
    )
  }

  const object = data.object
  return (
    <article className="container mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold text-text-primary">{object.title}</h1>
      <p className="mt-4 text-text-secondary">{object.description}</p>
    </article>
  )
}

export default ObjectDetailPage
