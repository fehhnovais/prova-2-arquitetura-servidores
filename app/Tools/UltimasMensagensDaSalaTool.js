import { createTool } from '../../utils/createTool.js'
import { MessageService } from '../Services/MessageService.js'
import { z } from 'zod'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description: 'Retorna as últimas mensagens do chat de uma sala de médico. Use quando o usuário quiser ver o histórico de conversa de uma consulta ou sala específica, informando o ID do médico (roomId). Não use para buscar médicos (use buscar_medico) nem para listar especialidades (use listar_especialidades).',
    schema: z.object({
        roomId: z.number().describe('ID do médico (sala do chat)'),
        limit: z.number().optional().describe('Quantidade de mensagens (padrão: 20)'),
    }),
    handle: async ({ roomId, limit = 20 }) => {
        const messages = await MessageService.listByRoom(roomId, limit)
        return messages
    },
})
