import { createEvent } from '../../../utils/createEvent.js'
import { DoctorService } from '../../Services/DoctorService.js'

export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        if (!roomId) return

        // Verifica se a sala (médico) existe — a relação N×N é médico↔especialidade.
        // Apenas usuários autenticados (JWT válido no handshake) podem entrar.
        // O userId nunca vem do payload: vem do token (socket.data.userId).
        const doctor = await DoctorService.findById(roomId)
        if (!doctor) {
            socket.emit('chat:error', { message: 'Sala não encontrada' })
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
