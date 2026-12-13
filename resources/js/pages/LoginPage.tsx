import React, { useState, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { authApi } from '../api/authApi.ts'
import { getErrorMessage } from '../utils/auth.ts'

function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      const { token } = await authApi.login(email, password)
      document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Strict`
      window.location.href = '/users.html'
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setIsLoading(false)
  }

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      await authApi.register({ name, email, password })
      setTab('login')
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setIsLoading(false)
  }

  return (
    <div style={{ maxWidth: '400px', margin: '80px auto', padding: '32px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2 style={{ textAlign: 'center' }}>Clínica</h2>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button onClick={() => setTab('login')} style={{ flex: 1, background: tab === 'login' ? '#1a1a2e' : '#eee', color: tab === 'login' ? '#fff' : '#000', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px' }}>
          Entrar
        </button>
        <button onClick={() => setTab('register')} style={{ flex: 1, background: tab === 'register' ? '#1a1a2e' : '#eee', color: tab === 'register' ? '#fff' : '#000', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px' }}>
          Criar conta
        </button>
      </div>

      {tab === 'login' && (
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '8px' }} />
          <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '8px' }} />
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit" disabled={isLoading} style={{ padding: '10px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      )}

      {tab === 'register' && (
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="text" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: '8px' }} />
          <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ padding: '8px' }} />
          <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ padding: '8px' }} />
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit" disabled={isLoading} style={{ padding: '10px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isLoading ? 'Criando...' : 'Criar conta'}
          </button>
        </form>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<LoginPage />)
