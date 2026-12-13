import clientApi from './_clientApi.ts'
import type { Specialty, SpecialtyCreate, Paginated, User, Doctor } from '../types/index.ts'

export const specialtiesApi = {
  list: async (page = 1, limit = 10): Promise<Paginated<Specialty>> => {
    const { data } = await clientApi.get<Paginated<Specialty>>('/specialties', { params: { page, limit } })
    return data
  },

  get: async (id: number): Promise<Specialty> => {
    const { data } = await clientApi.get<Specialty>(`/specialties/${id}`)
    return data
  },

  create: async (body: SpecialtyCreate): Promise<Specialty> => {
    const { data } = await clientApi.post<Specialty>('/specialties', body)
    return data
  },

  remove: async (id: number): Promise<void> => {
    await clientApi.delete(`/specialties/${id}`)
  },
}

export const usersApi = {
  list: async (page = 1, limit = 10): Promise<Paginated<User>> => {
    const { data } = await clientApi.get<Paginated<User>>('/users', { params: { page, limit } })
    return data
  },
}

export const searchApi = {
  doctors: async (q: string, page = 1, limit = 10): Promise<Paginated<Doctor>> => {
    const { data } = await clientApi.get<Paginated<Doctor>>('/search/doctors', { params: { q, page, limit } })
    return data
  },
}
