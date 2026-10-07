import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiArrowLeft, FiUserCheck } from 'react-icons/fi'
import { useRegister } from '../api/hooks'
import { useAuth } from '../providers/AuthProvider'
import { useNavigate } from 'react-router-dom'

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { register: registerUser } = useRegister()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const { register, handleSubmit, watch, formState: { errors } } = useForm<{
    userName: string
    email: string
    password: string
    confirmPassword: string
  }>()

  const password = watch('password')

  const onSubmit = (data: { userName: string; email: string; password: string; confirmPassword: string }) => {
    registerUser({
      userName: data.userName,
      email: data.email,
      password: data.password,
    }, {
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
            <div className="inline-flex items-center gap-2 text-2xl font-bold text-primary-700 mb-6">
              <span className="text-3xl">🔍</span>
              <span className="font-bold">HALLA</span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary">Únete a HALLA</h1>
            <p className="mt-2 text-text-secondary">Da una segunda vida a las cosas</p>
          </div>

          <div className="card p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="userName" className="label">Nombre de usuario</label>
                <div className="relative mt-1.5">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input
                    {...register('userName', {
                      required: 'El nombre de usuario es obligatorio',
                      minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                      maxLength: { value: 30, message: 'Máximo 30 caracteres' },
                      pattern: { value: /^[a-zA-Z0-9_]+$/, message: 'Solo letras, números y guión bajo' },
                    })}
                    type="text"
                    className="input pl-10"
                    placeholder="usuario123"
                    autoComplete="username"
                  />
                </div>
                {errors.userName && <p className="text-error-600 text-sm mt-1">{errors.userName.message}</p>}
              </div>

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
                    {...register('password', {
                      required: 'La contraseña es obligatoria',
                      minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                      maxLength: { value: 128, message: 'Máximo 128 caracteres' },
                      pattern: {
                        value: /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/,
                        message: 'Debe tener mayúscula, minúscula, número y símbolo',
                      },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    className="input pl-10 pr-10"
                    placeholder="••••••••"
                    autoComplete="new-password"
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

              <div>
                <label htmlFor="confirmPassword" className="label">Confirmar contraseña</label>
                <div className="relative mt-1.5">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input
                    {...register('confirmPassword', {
                      required: 'Confirma tu contraseña',
                      validate: value => value === password || 'Las contraseñas no coinciden',
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="input pl-10 pr-10"
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary-700"
                  >
                    {showConfirmPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-error-600 text-sm mt-1">{errors.confirmPassword.message}</p>}
              </div>

              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="w-4 h-4 mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  required
                />
                <span className="text-sm text-text-secondary">
                  Acepto los <Link to="/terms" className="text-primary-600 hover:underline">Términos</Link> y la
                  <Link to="/privacy" className="text-primary-600 hover:underline">Política de privacidad</Link>
                </span>
              </div>

              <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
                {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-text-secondary">
              <p>¿Ya tienes cuenta? <Link to="/login" className="font-medium text-primary-600 hover:underline">Inicia sesión</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage