import { createCommand } from '../../utils/createCommand.js'
import { UserService } from '../Services/UserService.js'
import { DoctorService } from '../Services/DoctorService.js'
import { SpecialtyService } from '../Services/SpecialtyService.js'
import { QueueService } from '../Services/QueueService.js'
import sequelize from '../database.js'
import '../Models/DoctorSpecialty.js'

export default createCommand({
    name: 'seed',
    handle: async () => {
        console.log('[seed] Populando banco...')

        const user = await UserService.create({
            name: 'Admin Clínica',
            email: 'admin@clinica.com',
            password: 'senha123',
        })
        console.log('[seed] Usuário criado:', user.email)

        const spec1 = await SpecialtyService.create({ name: 'Cardiologia', description: 'Coração e sistema circulatório' })
        const spec2 = await SpecialtyService.create({ name: 'Ortopedia', description: 'Ossos e articulações' })
        const spec3 = await SpecialtyService.create({ name: 'Neurologia', description: 'Sistema nervoso' })
        console.log('[seed] Especialidades criadas')

        const doctor = await DoctorService.create(user.id, { name: 'Dr. Teste Silva', crm: 'CRM-SP-12345' })
        console.log('[seed] Médico criado:', doctor.crm)

        await DoctorService.addSpecialty(doctor.id, user.id, spec1.id)
        await DoctorService.addSpecialty(doctor.id, user.id, spec2.id)
        console.log('[seed] Especialidades associadas ao médico')

        await QueueService.dispatch('sync-elastic', { action: 'index', entity: 'doctor', id: doctor.id })
        console.log('[seed] SyncElasticJob despachado')

        console.log('[seed] Seed concluído! Login: admin@clinica.com / senha123')
        await sequelize.close()
    },
})
