import { createCommand } from '../../utils/createCommand.js'
import sequelize from '../database.js'
import '../Models/User.js'
import '../Models/Doctor.js'
import '../Models/Specialty.js'
import '../Models/DoctorSpecialty.js'
import '../Models/Message.js'

export default createCommand({
    name: 'migrate',
    handle: async () => {
        console.log('[migrate] Criando tabelas...')
        await sequelize.sync({ force: false, alter: true })
        console.log('[migrate] Tabelas criadas com sucesso.')
        await sequelize.close()
    },
})
