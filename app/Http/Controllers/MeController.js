import { UserService } from '../../Services/UserService.js'

export async function GetMeController(request, response) {
    const user = await UserService.findById(request.userId)
    if (!user) {
        return response.status(404).json({ error: 'Usuário não encontrado' })
    }
    return response.json(user)
}

export async function UpdateMeController(request, response) {
    const user = await UserService.update(request.userId, request.body)
    if (!user) {
        return response.status(404).json({ error: 'Usuário não encontrado' })
    }
    return response.json(user)
}

export async function LogoutController(_request, response) {
    response.setHeader('Set-Cookie', 'auth_token=; Path=/; Max-Age=0; SameSite=Strict; HttpOnly')
    return response.json({ ok: true })
}
