import { createEvent } from '../../../utils/createEvent.js'

// Efêmero: não grava nada, só avisa a sala
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        if (!roomId) return
        await notify('chat:typing', { roomId, userId: socket.data.userId })
    },
})
