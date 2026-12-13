import { createCommand } from '../../utils/createCommand.js'
import Doctor from '../Models/Doctor.js'
import '../Models/DoctorSpecialty.js'
import { QueueService } from '../Services/QueueService.js'
import { ElasticService } from '../Services/ElasticService.js'
import sequelize from '../database.js'

export default createCommand({
    name: 'reindex',
    handle: async () => {
        console.log('[reindex] Despachando SyncElasticJob para todos os médicos...')
        await ElasticService.ensureIndex()
        const doctors = await Doctor.findAll()
        for (const doctor of doctors) {
            await QueueService.dispatch('sync-elastic', { action: 'index', entity: 'doctor', id: doctor.id })
        }
        console.log(`[reindex] ${doctors.length} jobs despachados. O worker fará a indexação.`)
        await sequelize.close()
    },
})
