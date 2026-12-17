export interface User {
  id: number
  userName: string
  email: string
  karma: number
  role?: 'user' | 'moderator' | 'admin'
  createdAt: string
  profile?: {
    theme: 'light' | 'dark'
    customization: Record<string, unknown>
    notificationPreferences?: NotificationPreferences
    profileImage?: {
      id: number
      filename: string
      path: string
      mimeType: string
      originalName: string
    } | null
  }
}

export interface NotificationPreferences {
  swap_created?: boolean
  swap_accepted?: boolean
  swap_rejected?: boolean
  swap_cancelled?: boolean
  swap_confirmation_pending?: boolean
  swap_completed?: boolean
  swap_expired?: boolean
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginResponse {
  user: User
  tokens: AuthTokens
}

export interface RegisterData {
  userName: string
  email: string
  password: string
}

export interface LoginData {
  email: string
  password: string
}

export interface RefreshTokenData {
  refreshToken: string
}

export interface Location {
  id: number
  objectId: number
  description: string
  latitude: number | null
  longitude: number | null
  createdAt: string
  updatedAt: string
}

export interface FileAsset {
  id: number
  objectId: number
  filename: string
  originalName: string
  mimeType: string
  size: number
  path: string
  createdAt: string
  updatedAt: string
}

export interface UploadedFile {
  id: number
  filename: string
  originalName: string
  mimeType: string
  size: number
  path: string
}

export type ObjectType = 'street_find' | 'giveaway' | 'swap' | 'business_excess'

export interface ObjectFile {
  id: number
  filename: string
  originalName: string
  mimeType: string
  path: string
}

export interface BaseObject {
  id: number
  type: ObjectType
  title: string
  description: string
  userId: number
  createdAt: string
  updatedAt: string
  availability?: 'available' | 'reserved' | 'transferred'
  moderationStatus?: 'pending' | 'approved' | 'rejected'
  moderationReviewNote?: string | null
  author: {
    id: number
    userName: string
    profile?: {
      profileImage?: {
        id: number
        filename: string
        path: string
        mimeType: string
        originalName: string
      } | null
    }
  }
  location: Location | null
  files: ObjectFile[]
  isSaved?: boolean
  distance?: number
}

export interface StreetFind extends BaseObject {
  type: 'street_find'
}

export interface Giveaway extends BaseObject {
  type: 'giveaway'
  pickupAddress: string
  pickupInstructions?: string
  availableFrom: string
  availableUntil?: string
}

export interface SwapItem {
  objectId: number
  title: string
  description: string
  images: string[]
}

export interface SwapWanted {
  description?: string
  tags: string[]
}

export interface Swap extends BaseObject {
  type: 'swap'
  offered: SwapItem
  wanted: SwapWanted
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled'
}

export interface BusinessExcess extends BaseObject {
  type: 'business_excess'
  companyId: number
  category: 'stock' | 'furniture' | 'materials' | 'packaging' | 'other'
  expiryDate: string | null
  company?: {
    id: number
    name: string
    slug: string
    logoUrl?: string
    verified: boolean
  }
}

export type AnyObject = StreetFind | Giveaway | Swap | BusinessExcess

export interface PaginatedResponse<T> {
  data: T[]
  nextCursor: string | null
  hasMore: boolean
}

export interface ObjectFeedItem {
  id: number
  type: ObjectType
  title: string
  description: string
  createdAt: string
  author: {
    id: number
    userName: string
    profileImage?: FileAsset | null
  }
  location: Location | null
  files: ObjectFile[]
  isSaved: boolean
  availability?: 'available' | 'reserved' | 'transferred'
  companyId?: number | null
  category?: 'stock' | 'furniture' | 'materials' | 'packaging' | 'other' | null
  expiryDate?: string | null
  moderationStatus?: 'pending' | 'approved' | 'rejected'
  moderationReviewNote?: string | null
  images?: string[]
  tags?: string[]
  company?: Company
  impact?: ImpactMetrics
}

export interface ObjectFeedResponse {
  objects: ObjectFeedItem[]
  nextCursor: string | null
  hasMore: boolean
}

export interface SavedListResponse {
  objects: ObjectFeedItem[]
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
  error?: {
    code: string
    message: string
    details?: unknown
  }
  meta?: {
    timestamp: string
    pagination?: {
      nextCursor: string | null
      hasMore: boolean
    }
  }
}

export interface PaginationParams {
  cursor?: string
  limit?: number
}

export interface SearchParams extends PaginationParams {
  q?: string
  latitude?: number
  longitude?: number
  radius?: number
  tags?: string
  type?: ObjectType
}

export interface FeedParams extends PaginationParams {
  cursor?: string
  limit?: number
  userId?: number
}

export interface CreateObjectData {
  title: string
  description: string
  location: {
    description: string
    latitude: number | null
    longitude: number | null
  }
  files: globalThis.File[]
  type?: 'street_find' | 'giveaway' | 'swap' | 'business_excess'
  companyId?: number
  category?: 'stock' | 'furniture' | 'materials' | 'packaging' | 'other'
  expiryDate?: string
}

export interface UpdateObjectData {
  title?: string
  description?: string
  location?: {
    description: string
    latitude: number | null
    longitude: number | null
  }
}

export interface SavedListItem {
  id: number
  title: string
  description: string
  createdAt: string
  author: {
    id: number
    userName: string
    profileImage?: {
      id: number
      filename: string
      path: string
      mimeType: string
      originalName: string
    } | null
  }
  location: Location | null
  files: FileAsset[]
  savedAt: string
}

export interface SwapData {
  offeredObjectId: number
  wantedObjectId?: number
  wantedDescription?: string
  wantedTags?: string[]
}

export interface SwapRecord {
  id: number
  proposerId: number
  receiverId: number | null
  offeredObjectId: number
  wantedObjectId: number | null
  wantedDescription: string | null
  wantedTags: string[] | null
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled'
  proposedAt: string
  acceptedAt: string | null
  proposerConfirmedAt?: string | null
  receiverConfirmedAt?: string | null
  completedAt: string | null
  cancelledAt?: string | null
}

export interface SwapResponse {
  swap: SwapRecord
}

export interface SwapMetrics {
  total: number
  pending: number
  accepted: number
  completed: number
  cancelled: number
  rejected: number
  completionRate: number
}

export interface Notification {
  id: number
  type: string
  title: string
  message: string
  swapId: number | null
  readAt: string | null
  createdAt: string
}

export interface NotificationListResponse {
  notifications: Notification[]
  unreadCount: number
  nextCursor: string | null
  hasMore: boolean
}

export interface SwapListResponse {
  swaps: SwapRecord[]
  nextCursor: string | null
  hasMore: boolean
}

export interface CompanyData {
  name: string
  slug: string
  logoUrl?: string
  websiteUrl?: string
  description?: string
  address?: string
}

export type UpdateCompanyData = Partial<CompanyData>

export type VerificationStatus = 'unrequested' | 'pending' | 'approved' | 'rejected'

export interface CompanyDashboard extends Company {
  impact?: ImpactMetrics
}

export interface Company {
  id: number
  name: string
  slug: string
  logoUrl?: string
  websiteUrl?: string
  description?: string
  address?: string
  verified: boolean
  proPlan: boolean
  totalDonatedKg: number
  totalCo2eKg: number
  totalObjects: number
  verificationStatus?: VerificationStatus
  verificationRequestedAt?: string | null
  verifiedAt?: string | null
  verificationReviewNote?: string | null
  verificationReviewedAt?: string | null
}

export type ModerationDecision =
  | { decision: 'approved' }
  | { decision: 'rejected'; reason: string }

export interface CompanyVerificationQueueItem extends Company {
  user: { id: number; userName: string; email: string } | null
}

export interface ModerationQueueResponse<T> {
  items: T[]
  nextCursor: string | null
  hasMore: boolean
}

export interface ImpactMetrics {
  objectsCount: number
  completedSwapsCount?: number
}

export interface ReportData {
  reason: string
  details?: string
}

export interface ApiError {
  code: string
  message: string
  details?: unknown
}