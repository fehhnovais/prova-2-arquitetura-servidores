import { UserService } from '../../Services/UserService.js'

export async function CreateUserController(request, response) {
    const { name, email, password } = request.body
    if (!name || !email || !password) {
        return response.status(400).json({ error: 'name, email e password são obrigatórios' })
    }
    const user = await UserService.create({ name, email, password })
    return response.status(201).json(user)
}

export async function ListUsersController(request, response) {
    const page = Number(request.query.page) || 1
    const limit = Number(request.query.limit) || 10
    const result = await UserService.list(page, limit)
    response.setHeader('X-Cache', result._cache ?? 'MISS')
    const { _cache: _, ...body } = result
    return response.json(body)
}
