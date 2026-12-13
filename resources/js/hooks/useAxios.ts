import { useState, useEffect, useRef } from 'react'

type State<T> = {
  data: T | null
  isLoading: boolean
  error: string
}

export function useAxios<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ data: null, isLoading: true, error: '' })
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    setState({ data: null, isLoading: true, error: '' })

    fetcher()
      .then((data) => {
        if (isMounted.current) setState({ data, isLoading: false, error: '' })
      })
      .catch((err) => {
        if (isMounted.current) {
          setState({ data: null, isLoading: false, error: err?.response?.data?.error ?? err.message })
        }
      })

    return () => {
      isMounted.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
