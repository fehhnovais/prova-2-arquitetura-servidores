import { createEvent } from '../../../utils/createEvent.js'
import { DoctorService } from '../../Services/DoctorService.js'

// o userId vem do token (socket.data.userId); a relação com a sala é conferida pelo Service
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        if (!roomId) return
        const isAllowed = await DoctorService.canJoinRoom(socket.data.userId, roomId)
        if (!isAllowed) {
            socket.emit('chat:error', { message: 'Sem permissão para entrar nesta sala' })
            return
        }
        const room = `room:${roomId}`
        socket.join(room)
        socket.data.roomId = roomId
        const sockets = await socket.nsp.in(room).fetchSockets()
        const onlineUserIds = [...new Set(sockets.map(s => s.data.userId))]
        await notify('chat:join', { roomId, userId: socket.data.userId, onlineUserIds })
    },
})
