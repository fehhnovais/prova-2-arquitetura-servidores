import React, { useState, FormEvent, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { useAxios } from '../hooks/useAxios.ts'
import { meApi } from '../api/meApi.ts'
import { requireAuth, getErrorMessage } from '../utils/auth.ts'
import type { User } from '../types/index.ts'

requireAuth()

function MePage() {
  const { data: user, isLoading, error } = useAxios<User>(meApi.get)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [success, setSuccess] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)

  if (isLoading) return <><Header /><p style={{ padding: '24px' }}>Carregando...</p></>
  if (error) return <><Header /><p style={{ padding: '24px', color: 'red' }}>{error}</p></>

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaveError('')
    setSuccess('')
    setIsSaving(true)
    try {
      await meApi.update({ name: name || user!.name, email: email || user!.email })
      setSuccess('Perfil atualizado!')
      nameRef.current?.focus()
    } catch (err) {
      setSaveError(getErrorMessage(err))
    }
    setIsSaving(false)
  }

  return (
    <>
      <Header />
      <main style={{ maxWidth: '500px', margin: '40px auto', padding: '24px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>Meu Perfil</h2>
        <p><strong>ID:</strong> {user?.id}</p>
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
          <input ref={nameRef} type="text" placeholder={user?.name} value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '8px' }} />
          <input type="email" placeholder={user?.email} value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '8px' }} />
          {saveError && <p style={{ color: 'red' }}>{saveError}</p>}
          {success && <p style={{ color: 'green' }}>{success}</p>}
          <button type="submit" disabled={isSaving} style={{ padding: '10px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isSaving ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<MePage />)
