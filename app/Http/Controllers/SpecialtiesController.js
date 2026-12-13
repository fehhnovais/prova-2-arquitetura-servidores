import { SpecialtyService } from '../../Services/SpecialtyService.js'

export async function ListSpecialtiesController(request, response) {
    const page = Number(request.query.page) || 1
    const limit = Number(request.query.limit) || 10
    const result = await SpecialtyService.list(page, limit)
    response.setHeader('X-Cache', result._cache ?? 'MISS')
    const { _cache: _, ...body } = result
    return response.json(body)
}

export async function GetSpecialtyController(request, response) {
    const specialty = await SpecialtyService.findById(Number(request.params.id))
    if (!specialty) {
        return response.status(404).json({ error: 'Especialidade não encontrada' })
    }
    return response.json(specialty)
}

export async function CreateSpecialtyController(request, response) {
    const { name, description } = request.body
    if (!name) {
        return response.status(400).json({ error: 'name é obrigatório' })
    }
    const specialty = await SpecialtyService.create({ name, description })
    return response.status(201).json(specialty)
}

export async function UpdateSpecialtyController(request, response) {
    const specialty = await SpecialtyService.update(Number(request.params.id), request.body)
    if (!specialty) {
        return response.status(404).json({ error: 'Especialidade não encontrada' })
    }
    return response.json(specialty)
}

export async function DeleteSpecialtyController(request, response) {
    const ok = await SpecialtyService.destroy(Number(request.params.id))
    if (!ok) {
        return response.status(404).json({ error: 'Especialidade não encontrada' })
    }
    return response.json({ ok: true })
}
