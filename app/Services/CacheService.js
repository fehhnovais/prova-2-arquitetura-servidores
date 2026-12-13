import { createClient } from 'redis'
import 'dotenv/config'

const client = createClient({ url: process.env.REDIS_URL })
client.on('error', err => console.error('[Redis]', err))
await client.connect()

export const CacheService = {
    async get(key) {
        const value = await client.get(key)
        if (!value) return null
        return JSON.parse(value)
    },

    async set(key, value, ttl = 60) {
        await client.set(key, JSON.stringify(value), { EX: ttl })
    },

    async del(...keys) {
        if (keys.length === 0) return
        await client.del(keys)
    },

    async delPattern(pattern) {
        const keys = await client.keys(pattern)
        if (keys.length === 0) return
        await client.del(keys)
    },
}
