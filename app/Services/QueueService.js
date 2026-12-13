import amqplib from 'amqplib'
import 'dotenv/config'

let channel = null

async function getChannel() {
    if (channel) return channel
    const conn = await amqplib.connect(process.env.RABBITMQ_URL)
    channel = await conn.createChannel()
    return channel
}

export const QueueService = {
    async dispatch(queue, payload) {
        const ch = await getChannel()
        await ch.assertQueue(queue, { durable: true })
        ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), { persistent: true })
        console.log(`[Queue] Dispatched to ${queue}:`, payload)
    },
}
