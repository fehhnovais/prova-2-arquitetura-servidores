import { createJob } from '../../utils/createJob.js'
import { MessageService } from '../Services/MessageService.js'

export default createJob({
    name: 'save-message',
    handle: async (payload) => {
        const { text, userId, doctorId } = payload
        await MessageService.save(text, userId, doctorId)
        console.log(`[SaveMessageJob] Mensagem salva: userId=${userId} doctorId=${doctorId}`)
    },
})
