import React from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { usePaginated } from '../hooks/usePaginated.ts'
import { doctorsApi } from '../api/meApi.ts'
import { requireAuth } from '../utils/auth.ts'
import type { Doctor } from '../types/index.ts'

requireAuth()

function DoctorsPage() {
  const { data, isLoading, error, page, next, prev } = usePaginated(doctorsApi.list)

  return (
    <>
      <Header />
      <main style={{ padding: '24px' }}>
        <h2>Médicos</h2>
        {isLoading && <p>Carregando...</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {!isLoading && !error && (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f0f0f0' }}>
                  <th style={{ padding: '8px', textAlign: 'left' }}>ID</th>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Nome</th>
                  <th style={{ padding: '8px', textAlign: 'left' }}>CRM</th>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Especialidades</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((doc: Doctor) => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '8px' }}>{doc.id}</td>
                    <td style={{ padding: '8px' }}>{doc.name}</td>
                    <td style={{ padding: '8px' }}>{doc.crm}</td>
                    <td style={{ padding: '8px' }}>{doc.specialties?.map(s => s.name).join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', alignItems: 'center' }}>
              <button onClick={prev} disabled={page <= 1} style={{ padding: '6px 14px' }}>Anterior</button>
              <span>Página {page} / Total: {data?.total}</span>
              <button onClick={next} disabled={!data?.next} style={{ padding: '6px 14px' }}>Próxima</button>
            </div>
          </>
        )}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<DoctorsPage />)
