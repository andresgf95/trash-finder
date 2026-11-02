import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { FiArrowLeft, FiEye, FiEyeOff, FiLock, FiMail, FiStar } from 'react-icons/fi'
import { useAuth } from '../providers/useAuth'
import { getApiErrorMessage } from '../utils/apiError'
import { toast } from 'sonner'

interface LoginForm {
  email: string
  password: string
}

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>()

  const onSubmit = async (data: LoginForm) => {
    setIsSubmitting(true)
    try {
      await login(data.email, data.password)
      navigate('/')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No se pudo iniciar sesión. Revisa tus datos.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-ink px-4 py-6 text-white sm:px-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-white/70 transition-colors hover:text-lime">
        <FiArrowLeft />
        Volver a HALLA
      </Link>
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-12 py-10 lg:grid-cols-[1fr_420px]">
        <section className="hidden max-w-xl lg:block">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-lime text-xl font-black text-ink">H</div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-lime">Tu red local de segunda vida</p>
          <h1 className="display-font text-5xl font-bold leading-tight">Vuelve a encontrar lo que importa.</h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-white/65">
            Guarda, comparte e intercambia objetos útiles con personas cerca de ti.
          </p>
          <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-white/70">
            <FiStar className="text-lime" />
            Una comunidad que hace circular las cosas.
          </div>
        </section>

        <section className="rounded-[2rem] bg-cream p-6 text-ink shadow-card-hover sm:p-8">
          <div className="mb-8">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime text-lg font-black">H</div>
            <h2 className="display-font text-3xl font-bold">Qué bueno verte.</h2>
            <p className="mt-2 text-text-secondary">Entra para seguir descubriendo cerca de ti.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="email" className="label">Email</label>
              <div className="relative mt-1.5">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input {...register('email', { required: 'El email es obligatorio' })} id="email" type="email" className="input pl-11" placeholder="tu@email.com" autoComplete="email" />
              </div>
              {errors.email && <p className="mt-1 text-sm text-error">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="label">Contraseña</label>
              <div className="relative mt-1.5">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input {...register('password', { required: 'La contraseña es obligatoria' })} id="password" type={showPassword ? 'text' : 'password'} className="input px-11" placeholder="••••••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary-700" aria-label="Mostrar contraseña">
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-error">{errors.password.message}</p>}
            </div>
            <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Entrando...' : 'Entrar en HALLA'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-text-secondary">
            ¿Aún no tienes cuenta? <Link to="/register" className="font-bold text-primary-700 hover:underline">Crea la tuya</Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default LoginPage
