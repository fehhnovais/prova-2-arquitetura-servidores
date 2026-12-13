import { createEvent } from '../../../utils/createEvent.js'
import { QueueService } from '../../Services/QueueService.js'

export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = payload?.text?.trim()
        if (!roomId || !text) return

        const userId = socket.data.userId

        // Publica no exchange para todos verem em tempo real
        await notify('chat:message', { roomId, userId, text, createdAt: new Date().toISOString() })

        // Trabalho pesado vai para o worker
        await QueueService.dispatch('save-message', { text, userId, doctorId: roomId })
    },
})
