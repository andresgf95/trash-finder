import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi'
import { useAuth } from '../providers/AuthProvider'
import { useLogin, useRegister } from '../api/hooks'
import { useTheme } from '../providers/ThemeProvider'

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const { login } = useLogin()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { theme } = useTheme()

  const { register, handleSubmit, formState: { errors } } = useForm<{
    email: string
    password: string
  }>()

  const onSubmit = (data: { email: string; password: string }) => {
    login(data, {
      onSuccess: () => navigate('/'),
      onError: (error) => console.error(error),
    })
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="fixed top-4 left-4 z-50">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl text-text-secondary hover:bg-gray-100 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-primary-700">
              <span className="text-3xl">🔍</span>
              <span className="font-bold">HALLA</span>
            </Link>
            <h1 className="mt-6 text-2xl font-bold text-text-primary">Bienvenido de nuevo</h1>
            <p className="mt-2 text-text-secondary">Inicia sesión para continuar</p>
          </div>

          <div className="card p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="email" className="label">Email</label>
                <div className="relative mt-1.5">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input
                    {...register('email', {
                      required: 'El email es obligatorio',
                      pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Email inválido' },
                    })}
                    type="email"
                    className="input pl-10"
                    placeholder="tu@email.com"
                    autoComplete="email"
                  />
                </div>
                {errors.email && <p className="text-error-600 text-sm mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="label">Contraseña</label>
                <div className="relative mt-1.5">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input
                    {...register('password', { required: 'La contraseña es obligatoria' })}
                    type={showPassword ? 'text' : 'password'}
                    className="input pl-10 pr-10"
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary-700"
                  >
                    {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-error-600 text-sm mt-1">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-text-secondary">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span>Recordarme</span>
                </label>
                <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline">
                  ¿Olvidaste la contraseña?
                </Link>
              </div>

              <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
                {isLoading ? 'Iniciando...' : 'Iniciar sesión'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-text-secondary">
              <p>¿No tienes cuenta? <Link to="/register" className="font-medium text-primary-600 hover:underline">Regístrate</Link></p>
            </div>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl text-xs text-text-secondary">
            <p className="font-medium mb-1">Credenciales de prueba:</p>
            <p>user1@example.com / Test123!@#</p>
            <p>user2@example.com / Test123!@#</p>
            <p>user3@example.com / Test123!@#</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage