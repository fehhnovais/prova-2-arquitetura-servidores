import 'dotenv/config'
import { createServer } from 'http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { parse } from 'cookie'
import amqplib from 'amqplib'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { loadEvents } from './utils/loaders.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const EVENTS_DIR = resolve(__dirname, 'app/Events/Chat')
const EXCHANGE = process.argv.find(a => a.startsWith('--exchange='))?.split('=')[1] ?? 'notifications'

const httpServer = createServer()
const io = new Server(httpServer, { cors: { origin: true, credentials: true } })

// JWT no handshake via cookie
io.use((socket, next) => {
    const cookies = parse(socket.handshake.headers.cookie ?? '')
    const token = cookies.auth_token
    if (!token) return next(new Error('Token ausente'))
    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        socket.data.userId = id
        return next()
    } catch {
        return next(new Error('Token inválido'))
    }
})

// Setup RabbitMQ fanout exchange + fila dinâmica
const conn = await amqplib.connect(process.env.RABBITMQ_URL)
const ch = await conn.createChannel()
await ch.assertExchange(EXCHANGE, 'fanout', { durable: false })
const { queue: dynamicQueue } = await ch.assertQueue('', { exclusive: true })
await ch.bindQueue(dynamicQueue, EXCHANGE, '')

// Entrega mensagens do exchange para os clientes desta instância
ch.consume(dynamicQueue, (msg) => {
    if (!msg) return
    const { event, payload } = JSON.parse(msg.content.toString())
    const roomId = payload?.roomId
    if (roomId) {
        io.to(`room:${roomId}`).emit(event, payload)
    } else {
        io.emit(event, payload)
    }
}, { noAck: true })

// Carrega Events
const events = await loadEvents(EVENTS_DIR)

const notify = async (event, payload) => {
    ch.publish(EXCHANGE, '', Buffer.from(JSON.stringify({ event, payload })))
}

io.on('connection', (socket) => {
    console.log(`[ws] conectado userId=${socket.data.userId}`)
    for (const ev of events) {
        socket.on(ev.name, (payload) => ev.handle(payload, { socket, notify }))
    }
    socket.on('disconnect', () => {
        console.log(`[ws] desconectado userId=${socket.data.userId}`)
    })
})

const PORT = process.env.WS_PORT || 3001
httpServer.listen(PORT, () => console.log(`[websocket] Escutando na porta ${PORT}`))
