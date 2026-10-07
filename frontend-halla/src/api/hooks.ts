import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import { api } from './endpoints'
import type {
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
  User,
  AuthTokens,
  LoginData,
  RegisterData,
  RefreshTokenData,
} from '../types/api'
import { queryKeys } from './queryKeys'

// Auth hooks
export function useLogin(options?: UseMutationOptions<{ user: any; tokens: any }, Error, { email: string; password: string }>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.auth.login,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.auth.user(), data.user)
      queryClient.setQueryData(queryKeys.auth.tokens(), data.tokens)
    },
    ...options,
  })
}

export function useRegister(options?: UseMutationOptions<any, Error, { userName: string; email: string; password: string }>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.auth.register,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.auth.user(), data.user)
      queryClient.setQueryData(queryKeys.auth.tokens(), data.tokens)
    },
    ...options,
  })
}

export function useLogout(options?: UseMutationOptions<void, Error, void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.auth.logout(),
    onSuccess: () => {
      queryClient.clear()
    },
    ...options,
  })
}

export function useAuth() {
  const { data: user } = useQuery({
    queryKey: queryKeys.auth.user(),
    queryFn: () => api.auth.me(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  return {
    user: user ?? null,
    isAuthenticated: !!user,
    isLoading: false,
  }
}

// Feed hooks
export function useFeed(params: { cursor?: string; limit?: number; userId?: number } = {}, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['feed', 'list', params],
    queryFn: () => api.objects.getFeed(params),
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useInfiniteFeed(params: { cursor?: string; limit?: number; userId?: number } = {}, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['feed', 'infinite', params],
    queryFn: ({ pageParam }) => api.objects.getFeed({ ...params, cursor: pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 30 * 1000,
    ...options,
  })
}

// Search hooks
export function useSearch(params: { q?: string; latitude?: number; longitude?: number; radius?: number; tags?: string; cursor?: string; limit?: number } = {}, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['search', 'list', params],
    queryFn: () => api.objects.search(params),
    enabled: Object.keys(params).length > 0,
    staleTime: 30 * 1000,
    ...options,
  })
}

// Object hooks
export function useObject(id: number, userId?: number, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['objects', 'detail', id],
    queryFn: () => api.objects.getById(id, userId),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useCreateObject(options?: UseMutationOptions<any, Error, any>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.objects.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
    ...options,
  })
}

export function useUpdateObject(options?: UseMutationOptions<any, Error, { id: number; data: any }>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.objects.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['objects', 'detail', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
    ...options,
  })
}

export function useDeleteObject(options?: UseMutationOptions<void, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.objects.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
      queryClient.removeQueries({ queryKey: ['objects', 'detail', id] })
    },
    ...options,
  })
}

// File hooks
export function useFileUpload(options?: UseMutationOptions<string[], Error, File[]>) {
  return useMutation({
    mutationFn: (files: File[]) => api.files.upload(files),
    ...options,
  })
}

// Saved List hooks
export function useSavedList(params = { cursor: undefined, limit: 20 }, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['saved', 'list', params],
    queryFn: () => api.savedList.getList(params),
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useAddToSaved(options?: UseMutationOptions<any, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (objectId: number) => api.savedList.add(objectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
    ...options,
  })
}

export function useRemoveFromSaved(options?: UseMutationOptions<void, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (objectId: number) => api.savedList.remove(objectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
    ...options,
  })
}

export function useCheckSaved(objectId: number, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['saved', 'check', objectId],
    queryFn: () => api.savedList.check(objectId),
    enabled: !!objectId,
    staleTime: 30 * 1000,
    ...options,
  })
}

// Swap hooks
export function useCreateSwap(options?: UseMutationOptions<any, Error, any>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.swaps.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
    },
    ...options,
  })
}

export function useMySwaps(params = { cursor: undefined, limit: 20 }, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['swaps', 'my', params],
    queryFn: () => api.swaps.getMySwaps(params),
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useAcceptSwap(options?: UseMutationOptions<any, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (swapId: number) => api.swaps.accept(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
    },
    ...options,
  })
}

export function useRejectSwap(options?: UseMutationOptions<any, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (swapId: number) => api.swaps.reject(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
    },
    ...options,
  })
}

// Company hooks
export function useCompany(slug: string, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['companies', 'detail', slug],
    queryFn: () => api.companies.getProfile(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useCompanyDashboard(options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['companies', 'dashboard'],
    queryFn: () => api.companies.getDashboard(),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

// Impact hooks
export function useUserImpact(options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['impact', 'user'],
    queryFn: () => api.impact.getUserImpact(),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useCompanyImpact(companyId: number, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['impact', 'company', companyId],
    queryFn: () => api.impact.getCompanyImpact(companyId),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useGlobalImpact(options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['impact', 'global'],
    queryFn: () => api.impact.getGlobalImpact(),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useLeaderboard(type: 'users' | 'companies', period: 'week' | 'month' | 'year', limit = 10, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['impact', 'leaderboard', type, period, limit],
    queryFn: () => api.impact.getLeaderboard(type, period, limit),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

// Report hooks
export function useCreateReport(objectId: number, options?: UseMutationOptions<any, Error, any>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => api.reports.create(objectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', 'object', objectId] })
    },
    ...options,
  })
}

export function useObjectReports(objectId: number, params = { cursor: undefined, limit: 20 }, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['reports', 'object', objectId, params],
    queryFn: () => api.reports.getObjectReports(objectId, params),
    enabled: !!objectId,
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useMyReports(params = { cursor: undefined, limit: 20 }, options?: UseQueryOptions<any, Error>) {
  return useQuery({
    queryKey: ['reports', 'my', params],
    queryFn: () => api.reports.getMyReports(params),
    staleTime: 30 * 1000,
    ...options,
  })
}

// File hooks
export function useFileUpload(options?: UseMutationOptions<string[], Error, File[]>) {
  return useMutation({
    mutationFn: (files: File[]) => api.files.upload(files),
    ...options,
  })
}