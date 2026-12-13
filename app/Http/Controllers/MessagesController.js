import { MessageService } from '../../Services/MessageService.js'
import { DoctorService } from '../../Services/DoctorService.js'

export async function ListMessagesController(request, response) {
    const doctorId = Number(request.params.doctorId)
    const limit = Math.min(Number(request.query.limit) || 20, 100)

    const doctor = await DoctorService.findById(doctorId)
    if (!doctor) {
        return response.status(404).json({ error: 'Sala não encontrada' })
    }

    const messages = await MessageService.listByRoom(doctorId, limit)
    return response.json(messages)
}
