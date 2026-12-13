import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { usePaginated } from '../hooks/usePaginated.ts'
import { usersApi } from '../api/specialtiesApi.ts'
import { requireAuth } from '../utils/auth.ts'

requireAuth()

function UsersPage() {
  const { data, isLoading, error, page, next, prev } = usePaginated(usersApi.list)

  if (isLoading) return <><Header /><p style={{ padding: '24px' }}>Carregando...</p></>
  if (error) return <><Header /><p style={{ padding: '24px', color: 'red' }}>{error}</p></>

  return (
    <>
      <Header />
      <main style={{ padding: '24px' }}>
        <h2>Usuários</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f0f0f0' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>ID</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Nome</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>E-mail</th>
            </tr>
          </thead>
          <tbody>
            {data?.data.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '8px' }}>{user.id}</td>
                <td style={{ padding: '8px' }}>{user.name}</td>
                <td style={{ padding: '8px' }}>{user.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', alignItems: 'center' }}>
          <button onClick={prev} disabled={page <= 1} style={{ padding: '6px 14px' }}>Anterior</button>
          <span>Página {page} / Total: {data?.total}</span>
          <button onClick={next} disabled={!data?.next} style={{ padding: '6px 14px' }}>Próxima</button>
        </div>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<UsersPage />)
