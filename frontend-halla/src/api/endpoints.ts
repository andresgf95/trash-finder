import apiClient from './client'
import type {
  LoginData,
  RegisterData,
  RefreshTokenData,
  LoginResponse,
  User,
  AuthTokens,
  FeedParams,
  SearchParams,
  CreateObjectData,
  UpdateObjectData,
  AnyObject,
  PaginatedResponse,
  SavedListItem,
  SwapData,
  Company,
  ImpactMetrics,
  ReportData,
} from '../types/api'

// Auth endpoints
export const authApi = {
  login: async (data: LoginData): Promise<{ user: User; tokens: AuthTokens }> => {
    const response = await apiClient.post('/auth/login', data)
    return response.data.data
  },

  register: async (data: RegisterData): Promise<{ user: User; tokens: AuthTokens }> => {
    const response = await apiClient.post('/auth/register', data)
    return response.data.data
  },

  refresh: async (data: RefreshTokenData): Promise<{ accessToken: string; refreshToken: string }> => {
    const response = await apiClient.post('/auth/refresh', data)
    return response.data.data
  },

  logout: async (refreshToken?: string): Promise<void> => {
    await apiClient.post('/auth/logout', { refreshToken })
  },

  revokeAll: async (): Promise<void> => {
    await apiClient.post('/auth/revoke-all')
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me')
    return response.data.data.user
  },
}

// Object endpoints
export const objectApi = {
  getFeed: async (params: { cursor?: string; limit?: number; userId?: number } = {}): Promise<any> => {
    const response = await apiClient.get('/objects', { params })
    return response.data.data
  },

  search: async (params: { q?: string; latitude?: number; longitude?: number; radius?: number; tags?: string; cursor?: string; limit?: number } = {}): Promise<any> => {
    const response = await apiClient.get('/objects/search', { params })
    return response.data.data
  },

  getById: async (id: number, userId?: number): Promise<any> => {
    const response = await apiClient.get(`/objects/${id}`, { params: { userId } })
    return response.data.data
  },

  create: async (data: { title: string; description: string; userId: number; location: { description: string; latitude: number; longitude: number }; files: File[]; type?: string }): Promise<any> => {
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('description', data.description)
    formData.append('userId', data.userId.toString())
    formData.append('location', JSON.stringify(data.location))

    data.files.forEach((file, index) => {
      formData.append('images', file, `image_${index}.jpg`)
    })

    if (data.type) {
      formData.append('type', data.type)
    }

    const response = await apiClient.post('/objects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data.data
  },

  update: async (id: number, data: { title?: string; description?: string; location?: { description: string; latitude: number; longitude: number } }): Promise<any> => {
    const response = await apiClient.put(`/objects/${id}`, data)
    return response.data.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/objects/${id}`)
  },
}

// File endpoints
export const fileApi = {
  upload: async (files: File[]): Promise<string[]> => {
    const formData = new FormData()
    files.forEach((file, index) => {
      formData.append('images', file, `image_${index}.jpg`)
    }

    const response = await apiClient.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data.data.files
  },

  serve: (id: number): string => {
    return `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'}/files/${id}`
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/files/${id}`)
  },
}

// User endpoints
export const userApi = {
  getProfile: async (userId: number): Promise<any> => {
    const response = await apiClient.get(`/users/${userId}`)
    return response.data.data.user
  },

  updateProfile: async (userId: number, data: { userName?: string; email?: string; currentPassword?: string; newPassword?: string }): Promise<any> => {
    const response = await apiClient.put(`/users/${userId}`, data)
    return response.data.data.user
  },

  updateSettings: async (data: { theme?: 'light' | 'dark'; customization?: Record<string, unknown>; profileImageId?: number | null }): Promise<any> => {
    const response = await apiClient.put('/users/me', data)
    return response.data.data.user
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.put('/users/me/password', { currentPassword, newPassword })
  },

  deleteAccount: async (): Promise<void> => {
    await apiClient.delete('/users/me')
  },
}

// Saved List endpoints
export const savedListApi = {
  getList: async (cursor?: string, limit = 20): Promise<any> => {
    const response = await apiClient.get('/savedList', { params: { cursor, limit } })
    return response.data.data
  },

  add: async (objectId: number): Promise<any> => {
    const response = await apiClient.post(`/savedList/${objectId}`)
    return response.data.data
  },

  remove: async (objectId: number): Promise<void> => {
    await apiClient.delete(`/savedList/${objectId}`)
  },

  check: async (objectId: number): Promise<{ isSaved: boolean }> => {
    const response = await apiClient.get(`/savedList/check/${objectId}`)
    return response.data.data
  },
}

// Swap endpoints
export const swapApi = {
  create: async (data: { offeredObjectId: number; wantedDescription?: string; wantedTags?: string[] }): Promise<any> => {
    const response = await apiClient.post('/swaps', data)
    return response.data.data
  },

  getMySwaps: async (cursor?: string, limit = 20): Promise<any> => {
    const response = await apiClient.get('/swaps/my', { params: { cursor, limit } })
    return response.data.data
  },

  accept: async (swapId: number): Promise<any> => {
    const response = await apiClient.post(`/swaps/${swapId}/accept`)
    return response.data.data
  },

  reject: async (swapId: number): Promise<any> => {
    const response = await apiClient.post(`/swaps/${swapId}/reject`)
    return response.data.data
  },

  cancel: async (swapId: number): Promise<void> => {
    await apiClient.post(`/swaps/${swapId}/cancel`)
  },
}

// Company endpoints
export const companyApi = {
  getProfile: async (slug: string): Promise<any> => {
    const response = await apiClient.get(`/companies/${slug}`)
    return response.data.data
  },

  create: async (data: { name: string; slug: string; logoUrl?: string; websiteUrl?: string; description?: string; address?: string }): Promise<any> => {
    const response = await apiClient.post('/companies', data)
    return response.data.data
  },

  update: async (id: number, data: { name?: string; slug?: string; logoUrl?: string; websiteUrl?: string; description?: string; address?: string }): Promise<any> => {
    const response = await apiClient.put(`/companies/${id}`, data)
    return response.data.data
  },

  getDashboard: async (): Promise<any> => {
    const response = await apiClient.get('/companies/me/dashboard')
    return response.data.data
  },

  verify: async (id: number): Promise<any> => {
    const response = await apiClient.post(`/companies/${id}/verify`)
    return response.data.data
  },

  getRSCCertificate: async (id: number, period: string): Promise<Blob> => {
    const response = await apiClient.get(`/companies/${id}/rsc-certificate/${period}`, {
      responseType: 'blob',
    })
    return response.data
  },
}

// Impact endpoints
export const impactApi = {
  getUserImpact: async (): Promise<any> => {
    const response = await apiClient.get('/impact/user')
    return response.data.data
  },

  getCompanyImpact: async (companyId: number): Promise<any> => {
    const response = await apiClient.get(`/impact/company/${companyId}`)
    return response.data.data
  },

  getGlobalImpact: async (): Promise<any> => {
    const response = await apiClient.get('/impact/global')
    return response.data.data
  },

  getLeaderboard: async (type: 'users' | 'companies', period: 'week' | 'month' | 'year', limit = 10): Promise<any[]> => {
    const response = await apiClient.get('/impact/leaderboard', { params: { type, period, limit } })
    return response.data.data
  },
}

// Report endpoints
export const reportApi = {
  create: async (objectId: number, data: { reason: string; details?: string }): Promise<any> => {
    const response = await apiClient.post(`/objects/${objectId}/report`, data)
    return response.data.data
  },

  getObjectReports: async (objectId: number, cursor?: string, limit = 20): Promise<any> => {
    const response = await apiClient.get(`/objects/${objectId}/reports`, { params: { cursor, limit } })
    return response.data.data
  },

  getMyReports: async (cursor?: string, limit = 20): Promise<any> => {
    const response = await apiClient.get('/objects/my-reports', { params: { cursor, limit } })
    return response.data.data
  },
}

export default {
  auth: authApi,
  objects: objectApi,
  files: fileApi,
  users: userApi,
  savedList: savedListApi,
  swaps: swapApi,
  companies: companyApi,
  impact: impactApi,
  reports: reportApi,
}