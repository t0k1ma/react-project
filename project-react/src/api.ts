import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

export const API_BASE_URL = 'http://127.0.0.1:8000'
const TOKEN_KEY = 'token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})


api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: unknown) => Promise.reject(error),
)


api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const requestUrl = error.config?.url ?? ''
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (error.response?.status === 401 && !isAuthEndpoint) {
      removeToken()
      if (unauthorizedHandler) {
        unauthorizedHandler()
      }
    }

    return Promise.reject(error)
  },
)

interface FastAPIValidationErrorItem {
  msg?: string
}

interface FastAPIErrorBody {
  detail?: string | FastAPIValidationErrorItem[]
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Произошла ошибка при обращении к серверу',
): string {
  if (axios.isAxiosError<FastAPIErrorBody>(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string' && detail.trim().length > 0) {
      return detail
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const messages = detail
        .map((item) => item.msg)
        .filter((msg): msg is string => Boolean(msg))
      if (messages.length > 0) {
        return messages.join(', ')
      }
    }
    if (error.message) {
      return error.message
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
