import React, { useState, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { usePaginated } from '../hooks/usePaginated.ts'
import { specialtiesApi } from '../api/specialtiesApi.ts'
import { requireAuth, getErrorMessage } from '../utils/auth.ts'
import type { Specialty } from '../types/index.ts'

requireAuth()

function SpecialtiesPage() {
  const { data, isLoading, error, page, next, prev } = usePaginated(specialtiesApi.list)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setSuccess('')
    setIsSaving(true)
    try {
      await specialtiesApi.create({ name, description })
      setSuccess('Especialidade criada! Recarregue para ver.')
      setName('')
      setDescription('')
    } catch (err) {
      setFormError(getErrorMessage(err))
    }
    setIsSaving(false)
  }

  const handleDelete = async (id: number) => {
    try {
      await specialtiesApi.remove(id)
      window.location.reload()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  return (
    <>
      <Header />
      <main style={{ padding: '24px' }}>
        <h2>Especialidades</h2>

        {isLoading && <p>Carregando...</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        {!isLoading && !error && (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ padding: '8px', textAlign: 'left' }}>ID</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Nome</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Descrição</th>
                <th style={{ padding: '8px' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {data?.data.map((specialty: Specialty) => (
                <tr key={specialty.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px' }}>{specialty.id}</td>
                  <td style={{ padding: '8px' }}>{specialty.name}</td>
                  <td style={{ padding: '8px' }}>{specialty.description ?? '—'}</td>
                  <td style={{ padding: '8px', textAlign: 'center' }}>
                    <button onClick={() => handleDelete(specialty.id)} style={{ background: '#e94560', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer' }}>
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
          <button onClick={prev} disabled={page <= 1} style={{ padding: '6px 14px' }}>Anterior</button>
          <span>Página {page}</span>
          <button onClick={next} disabled={!data?.next} style={{ padding: '6px 14px' }}>Próxima</button>
        </div>

        <h3>Nova Especialidade</h3>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
          <input type="text" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '8px' }} />
          <input type="text" placeholder="Descrição (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: '8px' }} />
          {formError && <p style={{ color: 'red' }}>{formError}</p>}
          {success && <p style={{ color: 'green' }}>{success}</p>}
          <button type="submit" disabled={isSaving} style={{ padding: '10px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isSaving ? 'Criando...' : 'Criar'}
          </button>
        </form>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<SpecialtiesPage />)
