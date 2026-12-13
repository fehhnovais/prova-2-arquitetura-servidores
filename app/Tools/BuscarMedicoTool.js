import { createTool } from '../../utils/createTool.js'
import { ElasticService } from '../Services/ElasticService.js'
import { z } from 'zod'

export default createTool({
    name: 'buscar_medico',
    description: 'Busca médicos pelo nome, CRM ou especialidade usando Elasticsearch com tolerância a erros de digitação. Use esta tool quando o usuário quiser encontrar um médico específico ou médicos de uma especialidade. Não use para listar todas as especialidades (use listar_especialidades) nem para ver mensagens (use ultimas_mensagens_da_sala).',
    schema: z.object({
        q: z.string().describe('Termo de busca: nome, CRM ou especialidade do médico'),
        page: z.number().optional().describe('Página dos resultados (padrão: 1)'),
        limit: z.number().optional().describe('Quantidade por página (padrão: 10)'),
    }),
    handle: async ({ q, page = 1, limit = 10 }) => {
        const result = await ElasticService.search(q, page, limit)
        return result
    },
})
