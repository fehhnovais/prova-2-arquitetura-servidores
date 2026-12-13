import Message from '../Models/Message.js'
import User from '../Models/User.js'

export const MessageService = {
    async save(text, userId, doctorId) {
        const message = await Message.create({ text, id_user: userId, id_doctor: doctorId })
        return message.toJSON()
    },

    async listByRoom(doctorId, limit = 20) {
        const messages = await Message.findAll({
            where: { id_doctor: doctorId },
            include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
            order: [['createdAt', 'DESC']],
            limit,
        })
        return messages.map(m => m.toJSON()).reverse()
    },
}
