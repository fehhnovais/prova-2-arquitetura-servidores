import { DoctorService } from '../../Services/DoctorService.js'
import { QueueService } from '../../Services/QueueService.js'

export async function ListDoctorsController(request, response) {
    const page = Number(request.query.page) || 1
    const limit = Number(request.query.limit) || 10
    const result = await DoctorService.list(page, limit)
    response.setHeader('X-Cache', result._cache ?? 'MISS')
    const { _cache: _, ...body } = result
    return response.json(body)
}

export async function GetDoctorController(request, response) {
    const doctor = await DoctorService.findById(Number(request.params.id))
    if (!doctor) {
        return response.status(404).json({ error: 'Médico não encontrado' })
    }
    return response.json(doctor)
}

export async function GetMyDoctorController(request, response) {
    const doctor = await DoctorService.findByUserId(request.userId)
    if (!doctor) {
        return response.status(404).json({ error: 'Perfil de médico não encontrado' })
    }
    return response.json(doctor)
}

export async function CreateMyDoctorController(request, response) {
    const { name, crm } = request.body
    if (!name || !crm) {
        return response.status(400).json({ error: 'name e crm são obrigatórios' })
    }
    const doctor = await DoctorService.create(request.userId, { name, crm })
    await QueueService.dispatch('sync-elastic', { action: 'index', entity: 'doctor', id: doctor.id })
    return response.status(201).json(doctor)
}

export async function UpdateMyDoctorController(request, response) {
    const doctor = await DoctorService.update(Number(request.params.id), request.userId, request.body)
    if (!doctor) {
        return response.status(404).json({ error: 'Médico não encontrado ou sem permissão' })
    }
    await QueueService.dispatch('sync-elastic', { action: 'index', entity: 'doctor', id: doctor.id })
    return response.json(doctor)
}

export async function DeleteMyDoctorController(request, response) {
    const ok = await DoctorService.destroy(Number(request.params.id), request.userId)
    if (!ok) {
        return response.status(404).json({ error: 'Médico não encontrado ou sem permissão' })
    }
    await QueueService.dispatch('sync-elastic', { action: 'delete', entity: 'doctor', id: Number(request.params.id) })
    return response.json({ ok: true })
}

export async function AddSpecialtyController(request, response) {
    const doctor = await DoctorService.addSpecialty(
        Number(request.params.id),
        request.userId,
        Number(request.body.specialtyId)
    )
    if (!doctor) {
        return response.status(404).json({ error: 'Médico não encontrado ou sem permissão' })
    }
    await QueueService.dispatch('sync-elastic', { action: 'index', entity: 'doctor', id: Number(request.params.id) })
    return response.json(doctor)
}

export async function RemoveSpecialtyController(request, response) {
    const ok = await DoctorService.removeSpecialty(
        Number(request.params.id),
        request.userId,
        Number(request.params.specialtyId)
    )
    if (!ok) {
        return response.status(404).json({ error: 'Médico não encontrado ou sem permissão' })
    }
    await QueueService.dispatch('sync-elastic', { action: 'index', entity: 'doctor', id: Number(request.params.id) })
    return response.json({ ok: true })
}
