import { createJob } from '../../utils/createJob.js'
import { ElasticService } from '../Services/ElasticService.js'
import { DoctorService } from '../Services/DoctorService.js'

export default createJob({
    name: 'sync-elastic',
    handle: async (payload) => {
        const { action, entity, id } = payload

        await ElasticService.ensureIndex()

        if (action === 'delete') {
            await ElasticService.delete(id)
            console.log(`[SyncElasticJob] Deletado: ${entity}#${id}`)
            return
        }

        if (entity === 'doctor') {
            const doctor = await DoctorService.findById(id)
            if (!doctor) return
            await ElasticService.index(doctor)
            console.log(`[SyncElasticJob] Indexado: doctor#${id}`)
        }
    },
})
