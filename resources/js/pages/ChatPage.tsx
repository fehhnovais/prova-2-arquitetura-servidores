import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { io, Socket } from 'socket.io-client'
import Header from '../components/Header.tsx'
import { useAxios } from '../hooks/useAxios.ts'
import { meApi } from '../api/meApi.ts'
import clientApi from '../api/_clientApi.ts'
import { requireAuth } from '../utils/auth.ts'
import type { Doctor, Message, ClientToServerEvents, ServerToClientEvents } from '../types/index.ts'

requireAuth()

type ChatMessage = { userId: number; text: string; createdAt: string; userName?: string }

function ChatPage() {
  const { data: doctor, isLoading } = useAxios<Doctor>(meApi.getMyDoctor)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [typingUsers, setTypingUsers] = useState<number[]>([])
  const [connected, setConnected] = useState(false)
  const [onlineUserIds, setOnlineUserIds] = useState<number[]>([])
  const [chatError, setChatError] = useState('')
  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Carrega histórico de mensagens ao entrar na sala
  useEffect(() => {
    if (!doctor) return
    clientApi.get<Message[]>(`/doctors/${doctor.id}/messages`).then(({ data }) => {
      setMessages(data.map((m) => ({
        userId: m.id_user,
        text: m.text,
        createdAt: m.createdAt,
        userName: m.user?.name,
      })))
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    }).catch(() => {/* histórico indisponível — ignora */})
  }, [doctor?.id])

  useEffect(() => {
    if (!doctor) return

    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io('/', { withCredentials: true })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('chat:join', { roomId: doctor.id })
    })

    socket.on('chat:join', (payload) => {
      setOnlineUserIds(payload.onlineUserIds)
    })

    socket.on('chat:error', (payload) => {
      setChatError(payload.message)
    })

    socket.on('chat:message', (payload) => {
      setMessages((prev) => [...prev, { userId: payload.userId, text: payload.text, createdAt: payload.createdAt }])
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    })

    socket.on('chat:typing', (payload) => {
      setTypingUsers((prev) => [...new Set([...prev, payload.userId])])
      setTimeout(() => {
        setTypingUsers((prev) => prev.filter((id) => id !== payload.userId))
      }, 2000)
    })

    socket.on('disconnect', () => setConnected(false))

    return () => {
      socket.disconnect()
    }
  }, [doctor?.id])

  const handleSend = () => {
    if (!text.trim() || !doctor) return
    socketRef.current?.emit('chat:message', { roomId: doctor.id, text })
    setText('')
  }

  const handleTyping = () => {
    if (!doctor) return
    socketRef.current?.emit('chat:typing', { roomId: doctor.id })
    if (typingTimer.current) clearTimeout(typingTimer.current)
  }

  if (isLoading) return <><Header /><p style={{ padding: '24px' }}>Carregando...</p></>
  if (!doctor) return <><Header /><p style={{ padding: '24px', color: 'orange' }}>Crie seu médico primeiro em "Meu Médico".</p></>

  return (
    <>
      <Header />
      <main style={{ maxWidth: '700px', margin: '24px auto', padding: '0 24px' }}>
        <h2>Chat da Sala: {doctor.name}</h2>
        <p style={{ color: connected ? 'green' : 'red' }}>{connected ? 'Conectado' : 'Desconectado'}</p>
        {chatError && <p style={{ color: 'red' }}>{chatError}</p>}
        <p>Online: {onlineUserIds.map((id) => `Usuário ${id}`).join(', ') || 'ninguém'}</p>

        <div style={{ height: '400px', overflowY: 'auto', border: '1px solid #ccc', borderRadius: '4px', padding: '12px', marginBottom: '12px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <strong>{msg.userName ?? `Usuário ${msg.userId}`}:</strong> {msg.text}
              <span style={{ fontSize: '11px', color: '#888', marginLeft: '8px' }}>{new Date(msg.createdAt).toLocaleTimeString()}</span>
            </div>
          ))}
          {typingUsers.length > 0 && (
            <p style={{ color: '#888', fontStyle: 'italic' }}>
              {typingUsers.map(id => `Usuário ${id}`).join(', ')} está digitando...
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={text}
            placeholder="Digite uma mensagem..."
            onChange={(e) => { setText(e.target.value); handleTyping() }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
            style={{ flex: 1, padding: '10px' }}
          />
          <button onClick={handleSend} style={{ padding: '10px 20px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Enviar
          </button>
        </div>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<ChatPage />)
