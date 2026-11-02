import { startTransition, useCallback, useEffect, useState, type ReactNode } from 'react'
import { authApi, userApi } from '../api/endpoints'
import { AuthContext, type ProfileUpdateData, type RegisterData } from './authContext'
import type { AuthTokens, User } from '../types/api'

const TOKEN_STORAGE_KEY = 'auth_tokens'
const USER_STORAGE_KEY = 'user'
function parseStoredValue<T>(key: string): T | null {
  const value = localStorage.getItem(key)
  if (!value) return null

  try {
    return JSON.parse(value) as T
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

function isTokenExpired(token: string): boolean {
  try {
    const encodedPayload = token.split('.')[1]
    if (!encodedPayload) return true
    const payload = JSON.parse(atob(encodedPayload.replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: number }
    return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => parseStoredValue<User>(USER_STORAGE_KEY))
  const [tokens, setTokens] = useState<AuthTokens | null>(() => parseStoredValue<AuthTokens>(TOKEN_STORAGE_KEY))
  const [isLoading, setIsLoading] = useState(true)

  const clearSession = useCallback(() => {
    setUser(null)
    setTokens(null)
    localStorage.removeItem(USER_STORAGE_KEY)
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  }, [])

  const saveSession = useCallback((newUser: User, newTokens: AuthTokens) => {
    setUser(newUser)
    setTokens(newTokens)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser))
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(newTokens))
  }, [])

  const loadSession = useCallback(async () => {
    const storedTokens = parseStoredValue<AuthTokens>(TOKEN_STORAGE_KEY)

    if (!storedTokens?.accessToken || !storedTokens.refreshToken) {
      clearSession()
      setIsLoading(false)
      return
    }

    try {
      if (isTokenExpired(storedTokens.accessToken)) {
        const refreshedTokens = await authApi.refresh({ refreshToken: storedTokens.refreshToken })
        localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(refreshedTokens))
        startTransition(() => setTokens(refreshedTokens))
      }

      const currentUser = await authApi.me()
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser))
      setUser(currentUser)
    } catch (error) {
      console.error('Failed to restore session:', error)
      clearSession()
    } finally {
      setIsLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    // Session restoration synchronizes persisted auth state with the API once on mount.
    // oxlint-disable-next-line react(set-state-in-effect)
    void loadSession()
  }, [loadSession])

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

    const refreshedTokens = await authApi.refresh({ refreshToken: tokens.refreshToken })
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(refreshedTokens))
    setTokens(refreshedTokens)
  }

  const updateProfile = async (data: ProfileUpdateData) => {
    if (!user) throw new Error('No user logged in')

    const updatedUser = await userApi.updateProfile(data)
    setUser(updatedUser)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isLoading,
        isAuthenticated: !!user && !!tokens,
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
