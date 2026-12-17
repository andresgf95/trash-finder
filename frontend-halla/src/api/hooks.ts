import {
  useInfiniteQuery,
  useQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
  type UseInfiniteQueryOptions,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import api from './endpoints'
import { queryKeys } from './queryKeys'
import type {
  AnyObject,
  AuthTokens,
  CreateObjectData,
  LoginData,
  ObjectFeedResponse,
  ObjectFeedItem,
  ReportData,
  RegisterData,
  SavedListResponse,
  SearchParams,
  SwapData,
  SwapRecord,
  UpdateObjectData,
  User,
  UploadedFile,
  SwapResponse,
  Company,
  CompanyData,
  CompanyDashboard,
  ImpactMetrics,
  SwapMetrics,
  NotificationPreferences,
  ModerationDecision,
} from '../types/api'

// Auth hooks
export function useLogin(options?: UseMutationOptions<{ user: User; tokens: AuthTokens }, Error, LoginData>) {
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

export function useRegister(options?: UseMutationOptions<{ user: User; tokens: AuthTokens }, Error, RegisterData>) {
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
type InfiniteObjectOptions = UseInfiniteQueryOptions<ObjectFeedResponse, Error, InfiniteData<ObjectFeedResponse, string | undefined>, readonly unknown[], string | undefined>

export function useFeed(params: { cursor?: string; limit?: number; userId?: number } = {}, options?: InfiniteObjectOptions, enabled = true) {
  return useInfiniteQuery({
    queryKey: ['feed', 'list', params],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.objects.getFeed({ ...params, cursor: pageParam as string | undefined }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useInfiniteFeed(params: { cursor?: string; limit?: number; userId?: number } = {}, options?: InfiniteObjectOptions) {
  return useInfiniteQuery({
    queryKey: ['feed', 'infinite', params],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.objects.getFeed({ ...params, cursor: pageParam as string | undefined }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 30 * 1000,
    ...options,
  })
}

// Search hooks
export function useSearch(params: SearchParams = {}, options?: InfiniteObjectOptions) {
  return useInfiniteQuery({
    queryKey: ['search', 'list', params],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.objects.search({ ...params, cursor: pageParam as string | undefined }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 30 * 1000,
    ...options,
  })
}

// Object hooks
export function useObject(id: number, userId?: number, options?: UseQueryOptions<{ object: AnyObject }, Error>) {
  return useQuery({
    queryKey: ['objects', 'detail', id],
    queryFn: () => api.objects.getById(id, userId),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useCreateObject(
  options?: UseMutationOptions<{ object: AnyObject }, Error, CreateObjectData>
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.objects.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
    ...options,
  })
}

export function useUpdateObject(
  options?: UseMutationOptions<
    { object: AnyObject },
    Error,
    { id: number; data: UpdateObjectData }
  >
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.objects.update(id, data),
    onSuccess: (_, variables) => {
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


// Saved List hooks
export function useSavedList(options?: UseQueryOptions<SavedListResponse, Error>) {
  return useQuery({
    queryKey: ['saved', 'list'],
    queryFn: () => api.savedList.getList(),
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useAddToSaved(options?: UseMutationOptions<ObjectFeedItem, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (objectId: number) => api.savedList.add(objectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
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
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
    ...options,
  })
}

export function useCheckSaved(objectId: number, options?: UseQueryOptions<{ isSaved: boolean }, Error>) {
  return useQuery({
    queryKey: ['saved', 'check', objectId],
    queryFn: () => api.savedList.check(objectId),
    enabled: !!objectId,
    staleTime: 30 * 1000,
    ...options,
  })
}

// Swap hooks
export function useCreateSwap(options?: UseMutationOptions<{ swap: SwapRecord }, Error, SwapData>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.swaps.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
    },
    ...options,
  })
}

export function useMySwaps(params: { limit?: number } = { limit: 20 }) {
  return useInfiniteQuery({
    queryKey: ['swaps', 'my', params],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.swaps.getMySwaps(pageParam, params.limit),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 30 * 1000,
  })
}

export function useSwapMetrics(options?: UseQueryOptions<SwapMetrics, Error>) {
  return useQuery({
    queryKey: ['swaps', 'metrics'],
    queryFn: () => api.swaps.metrics(),
    staleTime: 60 * 1000,
    ...options,
  })
}

export function useNotifications() {
  return useInfiniteQuery({
    queryKey: ['notifications'],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.notifications.list(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 30 * 1000,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.notifications.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.notifications.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

export function useAcceptSwap(options?: UseMutationOptions<SwapResponse, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (swapId: number) => api.swaps.accept(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
    },
    ...options,
  })
}

export function useRejectSwap(options?: UseMutationOptions<SwapResponse, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (swapId: number) => api.swaps.reject(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
    },
    ...options,
  })
}

export function useCompleteSwap(options?: UseMutationOptions<SwapResponse, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (swapId: number) => api.swaps.complete(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['impact'] })
    },
    ...options,
  })
}

export function useCancelSwap(options?: UseMutationOptions<void, Error, number>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (swapId: number) => api.swaps.cancel(swapId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swaps', 'my'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
    ...options,
  })
}

// Company hooks
export function useCompany(slug: string, options?: UseQueryOptions<{ company: Company }, Error>) {
  return useQuery({
    queryKey: ['companies', 'detail', slug],
    queryFn: () => api.companies.getProfile(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useCompanyDashboard(
  options?: Omit<UseQueryOptions<{ company: CompanyDashboard }, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: ['companies', 'dashboard'],
    queryFn: () => api.companies.getDashboard(),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useRequestCompanyVerification(
  options?: UseMutationOptions<{ company: Company }, Error, number>
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (companyId: number) => api.companies.requestVerification(companyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
    ...options,
  })
}

export function useCompanyVerificationQueue() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'company-verifications'],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.companies.getVerificationQueue(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 30 * 1000,
  })
}

export function useBusinessExcessModerationQueue() {
  return useInfiniteQuery({
    queryKey: ['moderation', 'business-excess'],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => api.moderation.getBusinessExcessQueue(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 30 * 1000,
  })
}

export function useReviewCompanyVerification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, decision }: { id: number; decision: ModerationDecision }) =>
      api.companies.reviewVerification(id, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['moderation', 'company-verifications'] }),
  })
}

export function useReviewBusinessExcess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, decision }: { id: number; decision: ModerationDecision }) =>
      api.moderation.reviewBusinessExcess(id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moderation', 'business-excess'] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
  })
}

export function useCreateCompany(
  options?: UseMutationOptions<{ company: Company }, Error, CompanyData>
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.companies.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
    ...options,
  })
}

// Impact hooks
export function useUserImpact(enabled = true, options?: UseQueryOptions<ImpactMetrics, Error>) {
  return useQuery({
    queryKey: ['impact', 'user'],
    queryFn: () => api.impact.getUserImpact(),
    enabled,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useCompanyImpact(companyId: number, options?: UseQueryOptions<ImpactMetrics, Error>) {
  return useQuery({
    queryKey: ['impact', 'company', companyId],
    queryFn: () => api.impact.getCompanyImpact(companyId),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export function useGlobalImpact(options?: UseQueryOptions<ImpactMetrics, Error>) {
  return useQuery({
    queryKey: ['impact', 'global'],
    queryFn: () => api.impact.getGlobalImpact(),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

// Report hooks
export function useCreateReport(objectId: number, options?: UseMutationOptions<unknown, Error, ReportData>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.reports.create(objectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', 'object', objectId] })
    },
    ...options,
  })
}

export function useObjectReports(objectId: number, params = { cursor: undefined, limit: 20 }, options?: UseQueryOptions<unknown, Error>) {
  return useQuery({
    queryKey: ['reports', 'object', objectId, params],
    queryFn: () => api.reports.getObjectReports(objectId, params.cursor, params.limit),
    enabled: !!objectId,
    staleTime: 30 * 1000,
    ...options,
  })
}

export function useMyReports(params = { cursor: undefined, limit: 20 }, options?: UseQueryOptions<unknown, Error>) {
  return useQuery({
    queryKey: ['reports', 'my', params],
    queryFn: () => api.reports.getMyReports(params.cursor, params.limit),
    staleTime: 30 * 1000,
    ...options,
  })
}

// File hooks
export function useFileUpload(options?: UseMutationOptions<UploadedFile[], Error, File[]>) {
  return useMutation({
    mutationFn: (files: File[]) => api.files.upload(files),
    ...options,
  })
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (notificationPreferences: NotificationPreferences) =>
      api.users.updateSettings({ notificationPreferences }),
    onSuccess: (user) => queryClient.setQueryData(queryKeys.auth.user(), user),
  })
}