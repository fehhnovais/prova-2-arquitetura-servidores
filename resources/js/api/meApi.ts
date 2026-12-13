import clientApi from './_clientApi.ts'
import type { User, UserUpdate, Doctor, DoctorCreate, DoctorUpdate, Paginated } from '../types/index.ts'

export const meApi = {
  get: async (): Promise<User> => {
    const { data } = await clientApi.get<User>('/me')
    return data
  },

  update: async (body: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>('/me', body)
    return data
  },

  uploadPicture: async (file: File): Promise<User> => {
    const form = new FormData()
    form.append('picture', file)
    const { data } = await clientApi.post<User>('/me/picture', form)
    return data
  },

  getPictureBlob: async (): Promise<string> => {
    const { data } = await clientApi.get('/me/picture', { responseType: 'blob' })
    return URL.createObjectURL(data)
  },

  getMyDoctor: async (): Promise<Doctor> => {
    const { data } = await clientApi.get<Doctor>('/me/doctors')
    return data
  },

  createMyDoctor: async (body: DoctorCreate): Promise<Doctor> => {
    const { data } = await clientApi.post<Doctor>('/me/doctors', body)
    return data
  },

  updateMyDoctor: async (id: number, body: DoctorUpdate): Promise<Doctor> => {
    const { data } = await clientApi.put<Doctor>(`/me/doctors/${id}`, body)
    return data
  },

  deleteMyDoctor: async (id: number): Promise<void> => {
    await clientApi.delete(`/me/doctors/${id}`)
  },

  addSpecialty: async (doctorId: number, specialtyId: number): Promise<Doctor> => {
    const { data } = await clientApi.post<Doctor>(`/me/doctors/${doctorId}/specialties`, { specialtyId })
    return data
  },

  removeSpecialty: async (doctorId: number, specialtyId: number): Promise<void> => {
    await clientApi.delete(`/me/doctors/${doctorId}/specialties/${specialtyId}`)
  },

  uploadDoctorPicture: async (doctorId: number, file: File): Promise<Doctor> => {
    const form = new FormData()
    form.append('picture', file)
    const { data } = await clientApi.post<Doctor>(`/me/doctors/${doctorId}/picture`, form)
    return data
  },
}

export const doctorsApi = {
  list: async (page = 1, limit = 10): Promise<Paginated<Doctor>> => {
    const { data } = await clientApi.get<Paginated<Doctor>>('/doctors', { params: { page, limit } })
    return data
  },

  get: async (id: number): Promise<Doctor> => {
    const { data } = await clientApi.get<Doctor>(`/doctors/${id}`)
    return data
  },

  getPictureBlob: async (id: number): Promise<string> => {
    const { data } = await clientApi.get(`/doctors/${id}/picture`, { responseType: 'blob' })
    return URL.createObjectURL(data)
  },
}
