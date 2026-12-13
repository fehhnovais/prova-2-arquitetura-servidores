import clientApi from './_clientApi.ts'
import type { Paginated } from '../types/index.ts'

export const createCrudApi = <T extends { id: number }, TCreate>(resource: string) => ({
  list: async (page: number = 1, limit: number = 10): Promise<Paginated<T>> => {
    const { data } = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit } })
    return data
  },
  get: async (id: number): Promise<T> => {
    const { data } = await clientApi.get<T>(`/${resource}/${id}`)
    return data
  },
  create: async (body: TCreate): Promise<T> => {
    const { data } = await clientApi.post<T>(`/${resource}`, body)
    return data
  },
  update: async (id: number, body: Partial<TCreate>): Promise<T> => {
    const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
    return data
  },
  remove: async (id: number): Promise<void> => {
    await clientApi.delete(`/${resource}/${id}`)
  },
})
