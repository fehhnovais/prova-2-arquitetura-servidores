import React, { useState, useRef, ChangeEvent } from 'react'
import { createRoot } from 'react-dom/client'
import Header from '../components/Header.tsx'
import { meApi } from '../api/meApi.ts'
import { requireAuth, getErrorMessage } from '../utils/auth.ts'

requireAuth()

const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'gif', 'webp']

function PicturePage() {
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [current, setCurrent] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setError('')
    const selected = event.target.files?.[0]
    if (!selected) return
    const ext = selected.name.split('.').pop()?.toLowerCase() ?? ''
    if (!ALLOWED_EXT.includes(ext)) {
      setError(`Extensão inválida. Permitidas: ${ALLOWED_EXT.join(', ')}`)
      return
    }
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  const handleUpload = async () => {
    if (!file) return
    setIsLoading(true)
    setError('')
    setSuccess('')
    try {
      await meApi.uploadPicture(file)
      const blob = await meApi.getPictureBlob()
      setCurrent(blob)
      setSuccess('Foto atualizada!')
      setPreview(null)
      setFile(null)
      if (fileRef.current) fileRef.current.value = ''
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setIsLoading(false)
  }

  const handleLoadCurrent = async () => {
    setIsLoading(true)
    try {
      const blob = await meApi.getPictureBlob()
      setCurrent(blob)
    } catch {
      setError('Sem foto cadastrada')
    }
    setIsLoading(false)
  }

  return (
    <>
      <Header />
      <main style={{ maxWidth: '500px', margin: '40px auto', padding: '24px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2>Minha Foto</h2>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          {current && <img src={current} alt="Foto atual" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '4px' }} />}
          {!current && <button onClick={handleLoadCurrent} style={{ padding: '8px 16px' }}>Ver foto atual</button>}
        </div>
        <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp" onChange={handleFileChange} />
        {preview && <img src={preview} alt="Preview" style={{ display: 'block', marginTop: '16px', width: '200px', borderRadius: '4px' }} />}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
        {file && (
          <button onClick={handleUpload} disabled={isLoading} style={{ marginTop: '16px', padding: '10px 20px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isLoading ? 'Enviando...' : 'Enviar foto'}
          </button>
        )}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<PicturePage />)
