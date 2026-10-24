import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'

export function CreateObjectPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user) return
    navigate('/')
  }

  return (
    <section className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-text-primary">Publicar objeto</h1>
      <form onSubmit={handleSubmit} className="card space-y-5 p-6">
        <div>
          <label htmlFor="title" className="label">Título</label>
          <input
            id="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="input mt-1.5"
            required
          />
        </div>
        <div>
          <label htmlFor="description" className="label">Descripción</label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="input mt-1.5 min-h-32"
            required
          />
        </div>
        <button type="submit" className="btn-primary">Continuar</button>
      </form>
    </section>
  )
}

export default CreateObjectPage
