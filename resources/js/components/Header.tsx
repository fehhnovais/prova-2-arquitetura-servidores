import React from 'react'
import { authApi } from '../api/authApi.ts'

export default function Header() {
  const handleLogout = async () => {
    await authApi.logout()
    window.location.href = '/login.html'
  }

  return (
    <header style={{ padding: '12px 24px', background: '#1a1a2e', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <nav style={{ display: 'flex', gap: '16px' }}>
        <a href="/users.html" style={{ color: '#fff' }}>Usuários</a>
        <a href="/doctors.html" style={{ color: '#fff' }}>Médicos</a>
        <a href="/specialties.html" style={{ color: '#fff' }}>Especialidades</a>
        <a href="/me.html" style={{ color: '#fff' }}>Meu Perfil</a>
        <a href="/my-doctor.html" style={{ color: '#fff' }}>Meu Médico</a>
        <a href="/enroll.html" style={{ color: '#fff' }}>Especialidades (N×N)</a>
        <a href="/search.html" style={{ color: '#fff' }}>Busca</a>
        <a href="/chat.html" style={{ color: '#fff' }}>Chat</a>
      </nav>
      <button onClick={handleLogout} style={{ background: '#e94560', color: '#fff', border: 'none', padding: '6px 16px', borderRadius: '4px', cursor: 'pointer' }}>
        Sair
      </button>
    </header>
  )
}
