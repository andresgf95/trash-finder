import { createContext } from 'react'
import type { AuthTokens, User } from '../types/api'

export interface RegisterData {
  userName: string
  email: string
  password: string
}

export interface ProfileUpdateData {
  userName?: string
  email?: string
}

export interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  refreshTokens: () => Promise<void>
  updateProfile: (data: ProfileUpdateData) => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)
