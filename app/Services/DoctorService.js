import Doctor from '../Models/Doctor.js'
import Specialty from '../Models/Specialty.js'
import DoctorSpecialty from '../Models/DoctorSpecialty.js'
import { CacheService } from './CacheService.js'
import { cacheHitsTotal, cacheMissesTotal } from './MetricsService.js'

const CACHE_KEY = 'doctors:list'

export const DoctorService = {
    async list(page = 1, limit = 10) {
        const key = `${CACHE_KEY}:${page}:${limit}`
        const cached = await CacheService.get(key)
        if (cached) {
            cacheHitsTotal.inc()
            return { ...cached, _cache: 'HIT' }
        }
        cacheMissesTotal.inc()

        const offset = (page - 1) * limit
        const { count, rows } = await Doctor.findAndCountAll({
            limit,
            offset,
            include: [{ model: Specialty, as: 'specialties', through: { attributes: [] } }],
            order: [['name', 'ASC']],
        })
        const next = offset + limit < count ? page + 1 : null
        const result = { page, limit, total: count, next, data: rows.map(r => r.toJSON()) }
        await CacheService.set(key, result, 60)
        return { ...result, _cache: 'MISS' }
    },

    async findById(id) {
        return Doctor.findByPk(id, {
            include: [{ model: Specialty, as: 'specialties', through: { attributes: [] } }],
        })
    },

    async canJoinRoom(userId, doctorId) {
        const room = await Doctor.findByPk(doctorId, {
            include: [{ model: Specialty, as: 'specialties', through: { attributes: [] } }],
        })
        if (!room) return false
        if (room.id_user === userId) return true
        const mine = await DoctorService.findByUserId(userId)
        const roomIds = room.specialties.map(s => s.id)
        return (mine?.specialties ?? []).some(s => roomIds.includes(s.id))
    },
    async findByUserId(userId) {
        return Doctor.findOne({
            where: { id_user: userId },
            include: [{ model: Specialty, as: 'specialties', through: { attributes: [] } }],
        })
    },

    async create(userId, data) {
        const doctor = await Doctor.create({ ...data, id_user: userId })
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return doctor.toJSON()
    },

    async update(id, userId, data) {
        const doctor = await Doctor.findOne({ where: { id, id_user: userId } })
        if (!doctor) return null
        await doctor.update(data)
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        const updated = await DoctorService.findById(id)
        return updated.toJSON()
    },

    async destroy(id, userId) {
        const doctor = await Doctor.findOne({ where: { id, id_user: userId } })
        if (!doctor) return false
        await doctor.destroy()
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return true
    },

    async setPicture(id, userId, filename) {
        const doctor = await Doctor.findOne({ where: { id, id_user: userId } })
        if (!doctor) return null
        await doctor.update({ picture: filename })
        return doctor.toJSON()
    },

    async addSpecialty(doctorId, userId, specialtyId) {
        const doctor = await Doctor.findOne({ where: { id: doctorId, id_user: userId } })
        if (!doctor) return null
        await DoctorSpecialty.findOrCreate({ where: { id_doctor: doctorId, id_specialty: specialtyId } })
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return DoctorService.findById(doctorId)
    },

    async removeSpecialty(doctorId, userId, specialtyId) {
        const doctor = await Doctor.findOne({ where: { id: doctorId, id_user: userId } })
        if (!doctor) return null
        await DoctorSpecialty.destroy({ where: { id_doctor: doctorId, id_specialty: specialtyId } })
        await CacheService.delPattern(`${CACHE_KEY}:*`)
        return true
    },
}
