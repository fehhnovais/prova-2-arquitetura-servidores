import { CacheService } from '../../Services/CacheService.js'
import { cacheHitsTotal, cacheMissesTotal } from '../../Services/MetricsService.js'

export default function CacheMiddleware(ttl = 60) {
    return async (request, response, next) => {
        const key = `route:${request.originalUrl}`
        const cached = await CacheService.get(key)
        if (cached) {
            cacheHitsTotal.inc()
            response.setHeader('X-Cache', 'HIT')
            return response.json(cached)
        }
        cacheMissesTotal.inc()
        response.setHeader('X-Cache', 'MISS')
        const originalJson = response.json.bind(response)
        response.json = async (body) => {
            await CacheService.set(key, body, ttl)
            return originalJson(body)
        }
        return next()
    }
}
