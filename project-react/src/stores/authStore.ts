import { create } from 'zustand'
import {
  api,
  getToken,
  removeToken,
  setToken,
  setUnauthorizedHandler,
} from '../api'
import type { LoginResponse, User, UserCreate } from '../types'

interface AuthStoreType {
  user: User | null
  authChecked: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<User>
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthStoreType>((set, get) => {
  setUnauthorizedHandler(() => {
    set({ user: null, authChecked: true })
  })

  return {
    user: null,
    authChecked: false,

    checkAuth: async () => {
      if (!getToken()) {
        set({ user: null, authChecked: true })
        return
      }

      try {
        const resp = await api.get<User>('/auth/me')
        set({ user: resp.data, authChecked: true })
      } catch {
        removeToken()
        set({ user: null, authChecked: true })
      }
    },

    login: async (username, password) => {
      const payload: UserCreate = { username, password }
      const resp = await api.post<LoginResponse>('/auth/login', payload)
      setToken(resp.data.access_token)
      await get().checkAuth()
    },

    register: async (username, password) => {
      const payload: UserCreate = { username, password }
      const resp = await api.post<User>('/auth/register', payload)
      return resp.data
    },

    logout: () => {
      removeToken()
      set({ user: null, authChecked: true })
    },
  }
})
