import clientApi from './_clientApi.ts'
import type { User, UserCreate } from '../types/index.ts'

export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string }> => {
    const body = new URLSearchParams({ email, password })
    const { data } = await clientApi.post<{ token: string }>('/login', body)
    return data
  },

  register: async (body: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>('/users', body)
    return data
  },

  logout: async (): Promise<void> => {
    await clientApi.post('/me/logout')
    document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Strict'
  },
}
