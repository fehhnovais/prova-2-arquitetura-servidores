import amqplib from 'amqplib'
import 'dotenv/config'
import { jobsDispatchedTotal } from './MetricsService.js'

const state = { channel: null }

async function connect() {
    const conn = await amqplib.connect(process.env.RABBITMQ_URL)
    const ch = await conn.createChannel()
    // Invalida o canal em caso de erro para forçar reconexão no próximo dispatch
    conn.on('error', (err) => {
        console.error('[Queue] Conexão perdida, reconectando no próximo dispatch:', err.message)
        state.channel = null
    })
    conn.on('close', () => {
        console.warn('[Queue] Conexão fechada, reconectando no próximo dispatch')
        state.channel = null
    })
    state.channel = ch
    return ch
}

async function getChannel() {
    if (state.channel) return state.channel
    return connect()
}

export const QueueService = {
    async dispatch(queue, payload) {
        const ch = await getChannel()
        await ch.assertQueue(queue, { durable: true })
        ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), { persistent: true })
        jobsDispatchedTotal.inc({ queue })
        console.log(`[Queue] Dispatched to ${queue}:`, payload)
    },
}
