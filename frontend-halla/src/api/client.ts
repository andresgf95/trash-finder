import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { AuthTokens } from '../types/api'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'
const TOKEN_STORAGE_KEY = 'auth_tokens'
const USER_STORAGE_KEY = 'user'

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

function readTokens(): AuthTokens | null {
  const stored = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (!stored) return null

  try {
    const parsed = JSON.parse(stored) as Partial<AuthTokens>
    if (typeof parsed.accessToken !== 'string' || typeof parsed.refreshToken !== 'string') {
      throw new Error('Invalid token payload')
    }
    return parsed as AuthTokens
  } catch {
    clearStoredSession()
    return null
  }
}

function storeTokens(tokens: AuthTokens) {
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens))
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
  delete apiClient.defaults.headers.common.Authorization
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const tokens = readTokens()
    if (tokens) {
      config.headers.Authorization = `Bearer ${tokens.accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

let refreshPromise: Promise<AuthTokens> | null = null

function refreshStoredTokens(): Promise<AuthTokens> {
  if (!refreshPromise) {
    const tokens = readTokens()
    if (!tokens) return Promise.reject(new Error('No refresh token available'))

    refreshPromise = axios
      .post<{ data: { tokens: AuthTokens } }>(`${API_BASE_URL}/auth/refresh`, {
        refreshToken: tokens.refreshToken,
      })
      .then(({ data }) => {
        const newTokens = data.data.tokens
        storeTokens(newTokens)
        apiClient.defaults.headers.common.Authorization = `Bearer ${newTokens.accessToken}`
        return newTokens
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequest | undefined
    const requestUrl = originalRequest?.url || ''
    const isAuthRequest = requestUrl.includes('/auth/login')
      || requestUrl.includes('/auth/register')
      || requestUrl.includes('/auth/refresh')

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry || isAuthRequest) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const tokens = await refreshStoredTokens()
      originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`
      return apiClient(originalRequest)
    } catch (refreshError) {
      clearStoredSession()
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
      return Promise.reject(refreshError)
    }
  },
)

export default apiClient
