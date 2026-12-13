import 'dotenv/config'
import amqplib from 'amqplib'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { loadJobs } from './utils/loaders.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const JOBS_DIR = resolve(__dirname, 'app/Jobs')
const queue = process.argv.find(a => a.startsWith('--queue='))?.split('=')[1]

if (!queue) {
    console.error('[worker] Informe --queue=<nome>')
    process.exit(1)
}

const jobs = await loadJobs(JOBS_DIR)
const jobMap = Object.fromEntries(jobs.map(j => [j.name, j]))

console.log(`[worker] Aguardando jobs na fila "${queue}". Jobs disponíveis:`, Object.keys(jobMap))

const conn = await amqplib.connect(process.env.RABBITMQ_URL)
const ch = await conn.createChannel()
await ch.assertQueue(queue, { durable: true })
ch.prefetch(1)

ch.consume(queue, async (msg) => {
    if (!msg) return
    const payload = JSON.parse(msg.content.toString())
    const jobName = payload?.job ?? queue
    const job = jobMap[jobName] ?? jobMap[queue]

    if (!job) {
        console.error(`[worker] Job não encontrado para fila "${queue}"`)
        ch.nack(msg, false, false)
        return
    }

    try {
        console.log(`[worker] Executando ${job.name}`, payload)
        await job.handle(payload)
        ch.ack(msg)
        console.log(`[worker] ${job.name} concluído`)
    } catch (err) {
        console.error(`[worker] Erro em ${job.name}:`, err.message)
        ch.nack(msg, false, false)
    }
})
