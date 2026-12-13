import React, { useState, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { useAxios } from '../hooks/useAxios.ts'
import { meApi } from '../api/meApi.ts'
import { requireAuth, getErrorMessage } from '../utils/auth.ts'
import type { Doctor } from '../types/index.ts'

requireAuth()

function MyDoctorPage() {
  const { data: doctor, isLoading, error } = useAxios<Doctor>(meApi.getMyDoctor)
  const [name, setName] = useState('')
  const [crm, setCrm] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setSuccess('')
    setIsSaving(true)
    try {
      await meApi.createMyDoctor({ name, crm })
      setSuccess('Médico criado! Recarregue a página.')
    } catch (err) {
      setFormError(getErrorMessage(err))
    }
    setIsSaving(false)
  }

  if (isLoading) return <><Header /><p style={{ padding: '24px' }}>Carregando...</p></>

  return (
    <>
      <Header />
      <main style={{ maxWidth: '600px', margin: '40px auto', padding: '24px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>Meu Médico</h2>

        {doctor ? (
          <div>
            <p><strong>Nome:</strong> {doctor.name}</p>
            <p><strong>CRM:</strong> {doctor.crm}</p>
            <p><strong>Especialidades:</strong> {doctor.specialties?.map(s => s.name).join(', ') || 'Nenhuma'}</p>
            <p style={{ marginTop: '16px' }}>
              <a href="/enroll.html" style={{ background: '#1a1a2e', color: '#fff', padding: '8px 16px', borderRadius: '4px', textDecoration: 'none' }}>
                Gerenciar especialidades
              </a>
            </p>
          </div>
        ) : (
          <>
            {error && <p style={{ color: 'orange' }}>Nenhum médico cadastrado ainda.</p>}
            <h3>Criar perfil de médico</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Nome completo" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '8px' }} />
              <input type="text" placeholder="CRM (ex: CRM-SP-12345)" value={crm} onChange={(e) => setCrm(e.target.value)} required style={{ padding: '8px' }} />
              {formError && <p style={{ color: 'red' }}>{formError}</p>}
              {success && <p style={{ color: 'green' }}>{success}</p>}
              <button type="submit" disabled={isSaving} style={{ padding: '10px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                {isSaving ? 'Criando...' : 'Criar médico'}
              </button>
            </form>
          </>
        )}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<MyDoctorPage />)
