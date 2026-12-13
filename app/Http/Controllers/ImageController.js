import { createReadStream, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import multer from 'multer'
import { UserService } from '../../Services/UserService.js'
import { DoctorService } from '../../Services/DoctorService.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const STORAGE = resolve(__dirname, '../../../storage')
const ALLOWED = ['jpg', 'jpeg', 'png', 'gif', 'webp']

export const upload = multer({
    dest: STORAGE,
    fileFilter: (_req, file, cb) => {
        const ext = file.originalname.split('.').pop()?.toLowerCase()
        if (!ALLOWED.includes(ext)) {
            return cb(new Error('Extensão inválida'))
        }
        return cb(null, true)
    },
})

export async function UploadUserPictureController(request, response) {
    if (!request.file) {
        return response.status(400).json({ error: 'Arquivo obrigatório' })
    }
    const user = await UserService.setPicture(request.userId, request.file.filename)
    return response.json(user)
}

export async function GetUserPictureController(request, response) {
    const user = await UserService.findById(request.userId)
    if (!user?.picture) {
        return response.status(404).json({ error: 'Imagem não encontrada' })
    }
    const filePath = resolve(STORAGE, user.picture)
    if (!existsSync(filePath)) {
        return response.status(404).json({ error: 'Arquivo não encontrado' })
    }
    return createReadStream(filePath).pipe(response)
}

export async function UploadDoctorPictureController(request, response) {
    if (!request.file) {
        return response.status(400).json({ error: 'Arquivo obrigatório' })
    }
    const doctor = await DoctorService.setPicture(
        Number(request.params.id),
        request.userId,
        request.file.filename
    )
    if (!doctor) {
        return response.status(404).json({ error: 'Médico não encontrado ou sem permissão' })
    }
    return response.json(doctor)
}

export async function GetDoctorPictureController(request, response) {
    const doctor = await DoctorService.findById(Number(request.params.id))
    if (!doctor?.picture) {
        return response.status(404).json({ error: 'Imagem não encontrada' })
    }
    const filePath = resolve(STORAGE, doctor.picture)
    if (!existsSync(filePath)) {
        return response.status(404).json({ error: 'Arquivo não encontrado' })
    }
    return createReadStream(filePath).pipe(response)
}
