import apiClient from './client'
import type {
  LoginData,
  RegisterData,
  RefreshTokenData,
  User,
  AuthTokens,
  AnyObject,
  CreateObjectData,
  UpdateObjectData,
  ObjectFeedResponse,
  ObjectFeedItem,
  UploadedFile,
  SavedListResponse,
  SwapData,
  Company,
  ImpactMetrics,
  ReportData,
  SwapResponse,
  SwapListResponse,
  CompanyDashboard,
  CompanyData,
  UpdateCompanyData,
  SwapMetrics,
  NotificationListResponse,
  NotificationPreferences,
  ModerationDecision,
  ModerationQueueResponse,
  CompanyVerificationQueueItem,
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
    return response.data.data.tokens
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
  getFeed: async (params: { cursor?: string; limit?: number; userId?: number } = {}): Promise<ObjectFeedResponse> => {
    const response = await apiClient.get('/objects', { params })
    return response.data.data
  },

  search: async (params: { q?: string; latitude?: number; longitude?: number; radius?: number; tags?: string; type?: string; cursor?: string; limit?: number } = {}): Promise<ObjectFeedResponse> => {
    const response = await apiClient.get('/objects/search', { params })
    return response.data.data
  },

  getById: async (id: number, userId?: number): Promise<{ object: AnyObject }> => {
    const response = await apiClient.get(`/objects/${id}`, { params: { userId } })
    return response.data.data
  },

  create: async (data: CreateObjectData): Promise<{ object: AnyObject }> => {
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('description', data.description)
    formData.append('location', JSON.stringify(data.location))

    data.files.forEach((file, index) => {
      formData.append('images', file, `image_${index}.jpg`)
    })

    if (data.type) {
      formData.append('type', data.type)
    }
    if (data.companyId) formData.append('companyId', String(data.companyId))
    if (data.category) formData.append('category', data.category)
    if (data.expiryDate) formData.append('expiryDate', data.expiryDate)

    const response = await apiClient.post('/objects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data.data
  },

  update: async (id: number, data: UpdateObjectData): Promise<{ object: AnyObject }> => {
    const response = await apiClient.put(`/objects/${id}`, data)
    return response.data.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/objects/${id}`)
  },
}

// File endpoints
export const fileApi = {
  upload: async (files: File[]): Promise<UploadedFile[]> => {
    const formData = new FormData()
    files.forEach((file, index) => {
      formData.append('images', file, `image_${index}.jpg`)
    })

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
  getProfile: async (): Promise<User> => {
    const response = await apiClient.get('/users/me')
    return response.data.data.user
  },

  updateProfile: async (data: { userName?: string; email?: string; currentPassword?: string; newPassword?: string }): Promise<User> => {
    const response = await apiClient.put('/users/me', data)
    return response.data.data.user
  },

  updateSettings: async (data: { theme?: 'light' | 'dark'; customization?: Record<string, unknown>; profileImageId?: number | null; notificationPreferences?: NotificationPreferences }): Promise<User> => {
    const response = await apiClient.put('/users/me', data)
    return response.data.data.user
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.put('/users/me', { currentPassword, newPassword })
  },

  deleteAccount: async (): Promise<void> => {
    await apiClient.delete('/users/me')
  },
}

// Saved List endpoints
export const savedListApi = {
  getList: async (_cursor?: string, _limit = 20): Promise<SavedListResponse> => {
    const response = await apiClient.get('/savedList')
    return response.data.data
  },

  add: async (objectId: number): Promise<ObjectFeedItem> => {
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
  create: async (data: SwapData): Promise<SwapResponse> => {
    const response = await apiClient.post('/swaps', data)
    return response.data.data
  },

  getMySwaps: async (cursor?: string, limit = 20): Promise<SwapListResponse> => {
    const response = await apiClient.get('/swaps/my', { params: { cursor, limit } })
    return response.data.data
  },
  metrics: async (): Promise<SwapMetrics> => {
    const response = await apiClient.get('/swaps/metrics')
    return response.data.data
  },

  accept: async (swapId: number): Promise<SwapResponse> => {
    const response = await apiClient.post(`/swaps/${swapId}/accept`)
    return response.data.data
  },

  reject: async (swapId: number): Promise<SwapResponse> => {
    const response = await apiClient.post(`/swaps/${swapId}/reject`)
    return response.data.data
  },

  complete: async (swapId: number): Promise<SwapResponse> => {
    const response = await apiClient.post(`/swaps/${swapId}/complete`)
    return response.data.data
  },

  cancel: async (swapId: number): Promise<void> => {
    await apiClient.post(`/swaps/${swapId}/cancel`)
  },
}

export const notificationApi = {
  list: async (cursor?: string, limit = 20): Promise<NotificationListResponse> => {
    const response = await apiClient.get('/notifications', { params: { cursor, limit } })
    return response.data.data
  },
  markRead: async (id: number): Promise<void> => {
    await apiClient.post(`/notifications/${id}/read`)
  },
  markAllRead: async (): Promise<void> => {
    await apiClient.post('/notifications/read-all')
  },
}

// Company endpoints
export const companyApi = {
  getProfile: async (slug: string): Promise<{ company: Company }> => {
    const response = await apiClient.get(`/companies/${slug}`)
    return response.data.data
  },

  create: async (data: CompanyData): Promise<{ company: Company }> => {
    const response = await apiClient.post('/companies', data)
    return response.data.data
  },

  update: async (id: number, data: UpdateCompanyData): Promise<{ company: Company }> => {
    const response = await apiClient.put(`/companies/${id}`, data)
    return response.data.data
  },

  getDashboard: async (): Promise<{ company: CompanyDashboard }> => {
    const response = await apiClient.get('/companies/me/dashboard')
    return response.data.data
  },

  verify: async (id: number): Promise<{ company: Company }> => {
    const response = await apiClient.post(`/companies/${id}/verify`)
    return response.data.data
  },

  requestVerification: async (id: number): Promise<{ company: Company }> => {
    const response = await apiClient.post(`/companies/${id}/verify/request`)
    return response.data.data
  },

  getVerificationQueue: async (cursor?: string): Promise<ModerationQueueResponse<CompanyVerificationQueueItem>> => {
    const response = await apiClient.get('/companies/moderation/verifications', { params: { cursor } })
    const { companies, ...pagination } = response.data.data
    return { items: companies, ...pagination }
  },

  reviewVerification: async (id: number, decision: ModerationDecision): Promise<{ company: Company }> => {
    const response = await apiClient.post(`/companies/${id}/verification-review`, decision)
    return response.data.data
  },

  getRSCCertificate: async (id: number, period: string): Promise<Blob> => {
    const response = await apiClient.get(`/companies/${id}/rsc-certificate/${period}`, {
      responseType: 'blob',
    })
    return response.data
  },
}

export const moderationApi = {
  getBusinessExcessQueue: async (cursor?: string): Promise<ModerationQueueResponse<ObjectFeedItem>> => {
    const response = await apiClient.get('/objects/moderation/business-excess', { params: { cursor } })
    const { objects, ...pagination } = response.data.data
    return { items: objects, ...pagination }
  },

  reviewBusinessExcess: async (id: number, decision: ModerationDecision): Promise<void> => {
    await apiClient.post(`/objects/${id}/moderation-review`, decision)
  },
}

// Impact endpoints
export const impactApi = {
  getUserImpact: async (): Promise<ImpactMetrics> => {
    const response = await apiClient.get('/impact/user')
    return response.data.data
  },

  getCompanyImpact: async (companyId: number): Promise<ImpactMetrics> => {
    const response = await apiClient.get(`/impact/company/${companyId}`)
    return response.data.data
  },

  getGlobalImpact: async (): Promise<ImpactMetrics> => {
    const response = await apiClient.get('/impact/global')
    return response.data.data
  },

}

// Report endpoints
export const reportApi = {
  create: async (objectId: number, data: ReportData): Promise<unknown> => {
    const response = await apiClient.post(`/objects/${objectId}/report`, data)
    return response.data.data
  },

  getObjectReports: async (objectId: number, cursor?: string, limit = 20): Promise<unknown> => {
    const response = await apiClient.get(`/objects/${objectId}/reports`, { params: { cursor, limit } })
    return response.data.data
  },

  getMyReports: async (cursor?: string, limit = 20): Promise<unknown> => {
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
  moderation: moderationApi,
  impact: impactApi,
  notifications: notificationApi,
  reports: reportApi,
}