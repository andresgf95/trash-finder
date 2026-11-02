import axios from 'axios'
import type { ApiResponse } from '../types/api'

const FALLBACK_MESSAGE = 'Ha ocurrido un error. Inténtalo de nuevo.'

export function getApiErrorMessage(error: unknown, fallback = FALLBACK_MESSAGE): string {
  if (!axios.isAxiosError<ApiResponse>(error)) {
    return fallback
  }

  const response = error.response?.data
  return response?.error?.message || response?.message || error.message || fallback
}
