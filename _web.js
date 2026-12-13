import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import ParseCookiesMiddleware from './app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from './app/Http/Middlewares/AuthMiddleware.js'
import MetricsMiddleware from './app/Http/Middlewares/MetricsMiddleware.js'
import LoginController from './app/Http/Controllers/LoginController.js'
import { CreateUserController, ListUsersController } from './app/Http/Controllers/UsersController.js'
import { GetMeController, UpdateMeController, LogoutController } from './app/Http/Controllers/MeController.js'
import {
    ListDoctorsController, GetDoctorController,
    GetMyDoctorController, CreateMyDoctorController,
    UpdateMyDoctorController, DeleteMyDoctorController,
    AddSpecialtyController, RemoveSpecialtyController,
} from './app/Http/Controllers/DoctorsController.js'
import {
    ListSpecialtiesController, GetSpecialtyController,
    CreateSpecialtyController, UpdateSpecialtyController, DeleteSpecialtyController,
} from './app/Http/Controllers/SpecialtiesController.js'
import SearchDoctorsController from './app/Http/Controllers/SearchController.js'
import MetricsController from './app/Http/Controllers/MetricsController.js'
import { ListMessagesController } from './app/Http/Controllers/MessagesController.js'
import {
    upload,
    UploadUserPictureController, GetUserPictureController,
    UploadDoctorPictureController, GetDoctorPictureController,
} from './app/Http/Controllers/ImageController.js'

const app = express()

app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(ParseCookiesMiddleware)
app.use(MetricsMiddleware)

// Públicas
app.post('/login', LoginController)
app.post('/users', CreateUserController)

// Métricas (apenas rede interna, sem auth propositalmente para o Prometheus)
app.get('/metrics', MetricsController)

// Protegidas
app.use(AuthMiddleware)

app.get('/me', GetMeController)
app.put('/me', UpdateMeController)
app.post('/me/logout', LogoutController)
app.post('/me/picture', upload.single('picture'), UploadUserPictureController)
app.get('/me/picture', GetUserPictureController)

// Médicos do usuário autenticado
app.get('/me/doctors', GetMyDoctorController)
app.post('/me/doctors', CreateMyDoctorController)
app.put('/me/doctors/:id', UpdateMyDoctorController)
app.delete('/me/doctors/:id', DeleteMyDoctorController)
app.post('/me/doctors/:id/specialties', AddSpecialtyController)
app.delete('/me/doctors/:id/specialties/:specialtyId', RemoveSpecialtyController)
app.post('/me/doctors/:id/picture', upload.single('picture'), UploadDoctorPictureController)

// Listagens gerais
app.get('/users', ListUsersController)
app.get('/doctors', ListDoctorsController)
app.get('/doctors/:id', GetDoctorController)
app.get('/doctors/:id/picture', GetDoctorPictureController)
app.get('/specialties', ListSpecialtiesController)
app.get('/specialties/:id', GetSpecialtyController)
app.post('/specialties', CreateSpecialtyController)
app.put('/specialties/:id', UpdateSpecialtyController)
app.delete('/specialties/:id', DeleteSpecialtyController)

// Busca Elasticsearch
app.get('/search/doctors', SearchDoctorsController)

// Histórico de mensagens do chat
app.get('/doctors/:doctorId/messages', ListMessagesController)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`[web] Escutando na porta ${PORT}`))

// Middleware de erro global — captura exceções não tratadas nos controllers
// eslint-disable-next-line no-unused-vars
app.use((err, _request, response, _next) => {
    console.error('[web] Erro não tratado:', err)
    const status = err.status ?? err.statusCode ?? 500
    response.status(status).json({ error: err.message ?? 'Erro interno do servidor' })
})
