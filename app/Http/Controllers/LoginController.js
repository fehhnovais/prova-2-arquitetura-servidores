import jwt from 'jsonwebtoken'
import { UserService } from '../../Services/UserService.js'
import 'dotenv/config'

export default async function LoginController(request, response) {
    const { email, password } = request.body
    if (!email || !password) {
        return response.status(400).json({ error: 'email e password são obrigatórios' })
    }
    const user = await UserService.findByEmail(email)
    if (!user) {
        return response.status(401).json({ error: 'Credenciais inválidas' })
    }
    const valid = await UserService.verifyPassword(user, password)
    if (!valid) {
        return response.status(401).json({ error: 'Credenciais inválidas' })
    }
    const expiresIn = Number(process.env.JWT_EXPIRES_IN) || 86400
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn })
    response.setHeader('Set-Cookie', `auth_token=${token}; Path=/; Max-Age=${expiresIn}; SameSite=Strict; HttpOnly`)
    return response.json({ token })
}
