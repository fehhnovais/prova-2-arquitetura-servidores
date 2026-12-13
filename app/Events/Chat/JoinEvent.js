import { createEvent } from '../../../utils/createEvent.js'
import { DoctorService } from '../../Services/DoctorService.js'

export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        if (!roomId) return

        // Só entra quem tem relação N×N com o médico (é dono do médico)
        const doctor = await DoctorService.findByUserId(socket.data.userId)
        const hasRelation = doctor?.id === roomId

        if (!hasRelation) {
            socket.emit('chat:error', { message: 'Sem permissão para entrar nesta sala' })
            return
        }

        socket.join(`room:${roomId}`)
        socket.data.roomId = roomId

        await notify('chat:join', {
            roomId,
            userId: socket.data.userId,
            online: true,
        })
    },
})
