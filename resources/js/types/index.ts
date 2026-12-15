export type Specialty = {
  id: number
  name: string
  description: string | null
}

export type Doctor = {
  id: number
  name: string
  crm: string
  picture: string | null
  id_user: number
  specialties: Specialty[]
}

export type User = {
  id: number
  name: string
  email: string
  picture: string | null
}

export type Message = {
  id: number
  text: string
  id_user: number
  id_doctor: number
  createdAt: string
  user?: { id: number; name: string }
}

export type Paginated<T> = {
  page: number
  limit: number
  total: number
  next: number | null
  data: T[]
}

export type UserCreate = Omit<User, 'id' | 'picture'> & { password: string }
export type UserUpdate = Partial<Pick<User, 'name' | 'email'>>
export type DoctorCreate = Omit<Doctor, 'id' | 'picture' | 'id_user' | 'specialties'>
export type DoctorUpdate = Partial<Pick<Doctor, 'name' | 'crm'>>
export type SpecialtyCreate = Omit<Specialty, 'id'>
export type SpecialtyUpdate = Partial<Pick<Specialty, 'name' | 'description'>>

export interface ClientToServerEvents {
  'chat:join': (payload: { roomId: number }) => void
  'chat:message': (payload: { roomId: number; text: string }) => void
  'chat:typing': (payload: { roomId: number }) => void
}

export interface ServerToClientEvents {
  'chat:join': (payload: { roomId: number; userId: number; onlineUserIds: number[] }) => void
  'chat:message': (payload: { roomId: number; userId: number; text: string; createdAt: string }) => void
  'chat:typing': (payload: { roomId: number; userId: number }) => void
  'chat:error': (payload: { message: string }) => void
}
