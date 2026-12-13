import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { searchApi } from '../api/specialtiesApi.ts'
import { requireAuth } from '../utils/auth.ts'
import type { Doctor, Paginated } from '../types/index.ts'

requireAuth()

function SearchPage() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Paginated<Doctor> | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!q.trim()) {
      setResults(null)
      return
    }
    const timer = setTimeout(async () => {
      setIsLoading(true)
      setError('')
      try {
        const data = await searchApi.doctors(q)
        setResults(data)
      } catch (err) {
        setError('Erro na busca')
      }
      setIsLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [q])

  return (
    <>
      <Header />
      <main style={{ padding: '24px' }}>
        <h2>Busca de Médicos</h2>
        <input
          type="text"
          placeholder="Buscar por nome, CRM ou especialidade..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ padding: '10px', width: '400px', fontSize: '16px' }}
        />
        {isLoading && <p>Buscando...</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {results && (
          <>
            <p style={{ marginTop: '16px' }}>{results.total} resultado(s)</p>
            {results.data.map((doctor: Doctor) => (
              <div key={doctor.id} style={{ padding: '12px', border: '1px solid #eee', borderRadius: '4px', marginTop: '8px' }}>
                <strong>{doctor.name}</strong> — {doctor.crm}
                <br />
                <small>{doctor.specialties?.map(s => s.name).join(', ')}</small>
              </div>
            ))}
          </>
        )}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<SearchPage />)
