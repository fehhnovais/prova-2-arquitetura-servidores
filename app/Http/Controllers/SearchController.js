import { ElasticService } from '../../Services/ElasticService.js'

export default async function SearchDoctorsController(request, response) {
    const q = request.query.q?.trim()
    if (!q) {
        return response.status(400).json({ error: 'Parâmetro q é obrigatório' })
    }
    const page = Number(request.query.page) || 1
    const limit = Number(request.query.limit) || 10
    const result = await ElasticService.search(q, page, limit)
    return response.json(result)
}
