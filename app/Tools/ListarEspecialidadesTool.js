import { createTool } from '../../utils/createTool.js'
import { SpecialtyService } from '../Services/SpecialtyService.js'
import { z } from 'zod'

export default createTool({
    name: 'listar_especialidades',
    description: 'Lista todas as especialidades médicas disponíveis na clínica com paginação. Use quando o usuário quiser ver as especialidades existentes, como "quais especialidades vocês atendem?". Não use para buscar médicos (use buscar_medico) nem para mensagens (use ultimas_mensagens_da_sala).',
    schema: z.object({
        page: z.number().optional().describe('Página (padrão: 1)'),
        limit: z.number().optional().describe('Itens por página (padrão: 20)'),
    }),
    handle: async ({ page = 1, limit = 20 }) => {
        const result = await SpecialtyService.list(page, limit)
        const { _cache: _, ...clean } = result
        return clean
    },
})
