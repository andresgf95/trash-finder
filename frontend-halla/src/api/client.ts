import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const tokens = localStorage.getItem('auth_tokens')
    if (tokens) {
      try {
        const parsed = JSON.parse(tokens)
        if (parsed.accessToken) {
          config.headers.Authorization = `Bearer ${parsed.accessToken}`
        }
      } catch {
        // Invalid tokens, remove them
        localStorage.removeItem('auth_tokens')
        localStorage.removeItem('user')
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for token refresh
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value: unknown) => void
  reject: (reason: Error) => void
}> = []

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return apiClient(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const tokens = localStorage.getItem('auth_tokens')
        if (!tokens) throw new Error('No tokens available')

        const parsedTokens = JSON.parse(tokens)
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken: parsedTokens.refreshToken,
        })

        const newTokens = response.data.data.tokens
        localStorage.setItem('auth_tokens', JSON.stringify(newTokens))

        apiClient.defaults.headers.common.Authorization = `Bearer ${newTokens.accessToken}`
        processQueue(null, newTokens.accessToken)

        originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`
        return apiClient(originalRequest)
      } catch (error) {
        processQueue(error as Error, null)
        localStorage.removeItem('auth_tokens')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient