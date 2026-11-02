import { useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { FiArrowLeft, FiCheck, FiEye, FiEyeOff, FiLock, FiMail, FiUser } from 'react-icons/fi'
import { useAuth } from '../providers/useAuth'
import { getApiErrorMessage } from '../utils/apiError'
import { toast } from 'sonner'

interface RegisterForm {
  userName: string
  email: string
  password: string
  confirmPassword: string
}

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>()
  const password = watch('password')

  const onSubmit = async ({ userName, email, password: value }: RegisterForm) => {
    setIsSubmitting(true)
    try {
      await registerUser({ userName, email, password: value })
      navigate('/')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary transition-colors hover:text-primary-700">
        <FiArrowLeft />
        Volver a HALLA
      </Link>
      <div className="mx-auto grid max-w-6xl items-center gap-12 py-10 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[2rem] bg-primary-700 p-8 text-white shadow-card-hover sm:p-12">
          <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-lime text-xl font-black text-ink">H</div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-lime">HALLA contigo</p>
          <h1 className="display-font mt-4 text-4xl font-bold leading-tight sm:text-5xl">Lo que no usas puede cambiarle el día a alguien.</h1>
          <div className="mt-10 space-y-4 text-sm font-semibold text-white/80">
            <p className="flex items-center gap-3"><FiCheck className="text-lime" /> Descubre oportunidades cerca.</p>
            <p className="flex items-center gap-3"><FiCheck className="text-lime" /> Regala, intercambia y reutiliza.</p>
            <p className="flex items-center gap-3"><FiCheck className="text-lime" /> Haz visible tu impacto.</p>
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#e5e9e3] bg-white p-6 shadow-card sm:p-8">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">Únete gratis</p>
            <h2 className="display-font mt-2 text-3xl font-bold text-ink">Empieza tu segunda vida.</h2>
            <p className="mt-2 text-text-secondary">Crea tu perfil y encuentra tu comunidad.</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field label="Nombre de usuario" icon={<FiUser />} error={errors.userName?.message}>
              <input {...register('userName', { required: 'El nombre es obligatorio', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} className="input pl-11" placeholder="tu_nombre" autoComplete="username" />
            </Field>
            <Field label="Email" icon={<FiMail />} error={errors.email?.message}>
              <input {...register('email', { required: 'El email es obligatorio' })} type="email" className="input pl-11" placeholder="tu@email.com" autoComplete="email" />
            </Field>
            <Field label="Contraseña" icon={<FiLock />} error={errors.password?.message}>
              <PasswordInput register={register('password', { required: 'La contraseña es obligatoria', minLength: { value: 8, message: 'Mínimo 8 caracteres' } })} visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />
            </Field>
            <Field label="Repite tu contraseña" icon={<FiLock />} error={errors.confirmPassword?.message}>
              <PasswordInput register={register('confirmPassword', { required: 'Confirma tu contraseña', validate: (value) => value === password || 'Las contraseñas no coinciden' })} visible={showConfirmPassword} onToggle={() => setShowConfirmPassword((value) => !value)} />
            </Field>
            <label className="flex items-start gap-3 pt-2 text-sm text-text-secondary">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#176B4D]" required />
              <span>Acepto los términos y la política de privacidad de HALLA.</span>
            </label>
            <button type="submit" className="btn-primary mt-2 w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creando cuenta...' : 'Crear mi cuenta'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-text-secondary">
            ¿Ya tienes cuenta? <Link to="/login" className="font-bold text-primary-700 hover:underline">Inicia sesión</Link>
          </p>
        </section>
      </div>
    </main>
  )
}

function Field({ label, icon, error, children }: { label: string; icon: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative mt-1.5">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary">{icon}</span>
        {children}
      </div>
      {error && <p className="mt-1 text-sm text-error">{error}</p>}
    </div>
  )
}

function PasswordInput({ register, visible, onToggle }: { register: UseFormRegisterReturn; visible: boolean; onToggle: () => void }) {
  return (
    <>
      <input {...register} type={visible ? 'text' : 'password'} className="input px-11" placeholder="••••••••" autoComplete="new-password" />
      <button type="button" onClick={onToggle} className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary-700" aria-label="Mostrar contraseña">
        {visible ? <FiEyeOff /> : <FiEye />}
      </button>
    </>
  )
}

export default RegisterPage
