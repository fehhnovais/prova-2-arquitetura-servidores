import Specialty from '../Models/Specialty.js'
import { CacheService } from './CacheService.js'
import { cacheHitsTotal, cacheMissesTotal } from './MetricsService.js'

const CACHE_KEY = 'specialties:list'

export const SpecialtyService = {
    async list(page = 1, limit = 10) {
        const key = `${CACHE_KEY}:${page}:${limit}`
        const cached = await CacheService.get(key)
        if (cached) {
            cacheHitsTotal.inc()
            return { ...cached, _cache: 'HIT' }
        }
        cacheMissesTotal.inc()

        const offset = (page - 1) * limit
        const { count, rows } = await Specialty.findAndCountAll({ limit, offset, order: [['name', 'ASC']] })
        const next = offset + limit < count ? page + 1 : null
        const result = { page, limit, total: count, next, data: rows.map(r => r.toJSON()) }
        await CacheService.set(key, result, 60)
        return { ...result, _cache: 'MISS' }
    },

    async findById(id) {
        return Specialty.findByPk(id)
    },

    async create(data) {
        const specialty = await Specialty.create(data)
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return specialty.toJSON()
    },

    async update(id, data) {
        const specialty = await Specialty.findByPk(id)
        if (!specialty) return null
        await specialty.update(data)
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return specialty.toJSON()
    },

    async destroy(id) {
        const specialty = await Specialty.findByPk(id)
        if (!specialty) return false
        await specialty.destroy()
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return true
    },
}
