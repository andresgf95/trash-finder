import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'
import { authApi } from '../api/auth'
import type { User, AuthTokens } from '../types/api'

interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  refreshTokens: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<void>
}

interface RegisterData {
  userName: string
  email: string
  password: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokens] = useState<AuthTokens | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const isAuthenticated = !!user && !!tokens

  const loadSession = useCallback(async () => {
    try {
      const storedTokens = localStorage.getItem('auth_tokens')
      const storedUser = localStorage.getItem('user')

      if (storedTokens && storedUser) {
        const parsedTokens = JSON.parse(storedTokens)
        const parsedUser = JSON.parse(storedUser)

        // Check if access token is expired
        const payload = JSON.parse(atob(payedTokens.accessToken.split('.')[1]))
        const isExpired = payload.exp * 1000 < Date.now()

        if (isExpired) {
          // Try to refresh
          await refreshTokens()
        } else {
          setTokens(parsedTokens)
          setUser(parsedUser)
        }
      }
    } catch (error) {
      console.error('Failed to load session:', error)
      clearSession()
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  const saveSession = (newUser: User, newTokens: AuthTokens) => {
    setUser(newUser)
    setTokens(newTokens)
    localStorage.setItem('user', JSON.stringify(newUser))
    localStorage.setItem('auth_tokens', JSON.stringify(newTokens))
  }

  const clearSession = () => {
    setUser(null)
    setTokens(null)
    localStorage.removeItem('user')
    localStorage.removeItem('auth_tokens')
  }

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password })
    saveSession(response.user, response.tokens)
  }

  const register = async (data: RegisterData) => {
    const response = await authApi.register(data)
    saveSession(response.user, response.tokens)
  }

  const logout = async () => {
    try {
      if (tokens?.refreshToken) {
        await authApi.logout(tokens.refreshToken)
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      clearSession()
    }
  }

  const refreshTokens = async () => {
    if (!tokens?.refreshToken) {
      clearSession()
      throw new Error('No refresh token available')
    }

    try {
      const response = await authApi.refresh(tokens.refreshToken)
      setTokens(response.tokens)
      localStorage.setItem('auth_tokens', JSON.stringify(response.tokens))
    } catch (error) {
      clearSession()
      throw error
    }
  }

  const updateProfile = async (data: Partial<User>) => {
    if (!user) throw new Error('No user logged in')

    const updatedUser = { ...user, ...data }
    setUser(updatedUser)
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
        refreshTokens,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}