import bcrypt from 'bcrypt'
import User from '../Models/User.js'

export const UserService = {
    async create(data) {
        const hash = await bcrypt.hash(data.password, 10)
        const user = await User.create({ ...data, password: hash })
        const { password: _, ...safe } = user.toJSON()
        return safe
    },

    async findById(id) {
        const user = await User.findByPk(id, {
            attributes: { exclude: ['password'] },
        })
        return user
    },

    async findByEmail(email) {
        return User.findOne({ where: { email } })
    },

    async update(id, data) {
        const user = await User.findByPk(id)
        if (!user) return null
        const allowed = {}
        if (data.name) allowed.name = data.name
        if (data.email) allowed.email = data.email
        await user.update(allowed)
        const { password: _, ...safe } = user.toJSON()
        return safe
    },

    async list(page = 1, limit = 10) {
        const offset = (page - 1) * limit
        const { count, rows } = await User.findAndCountAll({
            attributes: { exclude: ['password'] },
            limit,
            offset,
            order: [['id', 'ASC']],
        })
        const next = offset + limit < count ? page + 1 : null
        return { page, limit, total: count, next, data: rows.map(r => r.toJSON()) }
    },

    async setPicture(id, filename) {
        const user = await User.findByPk(id)
        if (!user) return null
        await user.update({ picture: filename })
        const { password: _, ...safe } = user.toJSON()
        return safe
    },

    async verifyPassword(user, plain) {
        return bcrypt.compare(plain, user.password)
    },
}
