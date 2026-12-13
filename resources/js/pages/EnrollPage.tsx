import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { useAxios } from '../hooks/useAxios.ts'
import { meApi } from '../api/meApi.ts'
import { specialtiesApi } from '../api/specialtiesApi.ts'
import { requireAuth, getErrorMessage } from '../utils/auth.ts'
import type { Doctor, Specialty } from '../types/index.ts'

requireAuth()

const toggleId = (ids: number[], id: number): number[] => {
  if (ids.includes(id)) return ids.filter((x) => x !== id)
  return [...ids, id]
}

function EnrollPage() {
  const { data: doctor, isLoading: loadingDoc, error: docError } = useAxios<Doctor>(meApi.getMyDoctor)
  const { data: allData, isLoading: loadingSpec } = useAxios(() => specialtiesApi.list(1, 50))
  const [selected, setSelected] = useState<number[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (doctor) {
      setSelected(doctor.specialties.map((s) => s.id))
    }
  }, [doctor])

  const handleSave = async () => {
    if (!doctor) return
    setError('')
    setSuccess('')
    setIsSaving(true)
    try {
      const current = doctor.specialties.map((s) => s.id)
      const toAdd = selected.filter((id) => !current.includes(id))
      const toRemove = current.filter((id) => !selected.includes(id))

      await Promise.all([
        ...toAdd.map((id) => meApi.addSpecialty(doctor.id, id)),
        ...toRemove.map((id) => meApi.removeSpecialty(doctor.id, id)),
      ])
      setSuccess('Especialidades atualizadas!')
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setIsSaving(false)
  }

  if (loadingDoc || loadingSpec) return <><Header /><p style={{ padding: '24px' }}>Carregando...</p></>
  if (docError) return <><Header /><p style={{ padding: '24px', color: 'orange' }}>Crie seu médico primeiro em "Meu Médico".</p></>

  return (
    <>
      <Header />
      <main style={{ maxWidth: '600px', margin: '40px auto', padding: '24px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>Especialidades do Médico: {doctor?.name}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '16px 0' }}>
          {allData?.data.map((spec: Specialty) => (
            <label key={spec.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={selected.includes(spec.id)}
                onChange={() => setSelected(toggleId(selected, spec.id))}
              />
              {spec.name}
            </label>
          ))}
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
        <button onClick={handleSave} disabled={isSaving} style={{ padding: '10px 20px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<EnrollPage />)
