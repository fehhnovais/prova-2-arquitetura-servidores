import { useState } from 'react'
import { useAxios } from './useAxios.ts'
import type { Paginated } from '../types/index.ts'

export function usePaginated<T>(fetcher: (page: number) => Promise<Paginated<T>>) {
  const [page, setPage] = useState(1)
  const state = useAxios<Paginated<T>>(() => fetcher(page), [page])

  const next = () => {
    if (state.data?.next) setPage(state.data.next)
  }

  const prev = () => {
    if (page > 1) setPage(page - 1)
  }

  return { ...state, page, next, prev }
}
