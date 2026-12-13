import { DataTypes } from 'sequelize'
import sequelize from '../database.js'
import Doctor from './Doctor.js'
import Specialty from './Specialty.js'

const DoctorSpecialty = sequelize.define('DoctorSpecialty', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_doctor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'doctors', key: 'id' },
    },
    id_specialty: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'specialties', key: 'id' },
    },
}, {
    tableName: 'doctor_specialties',
    timestamps: true,
})

Doctor.belongsToMany(Specialty, {
    through: DoctorSpecialty,
    foreignKey: 'id_doctor',
    otherKey: 'id_specialty',
    as: 'specialties',
})

Specialty.belongsToMany(Doctor, {
    through: DoctorSpecialty,
    foreignKey: 'id_specialty',
    otherKey: 'id_doctor',
    as: 'doctors',
})

export default DoctorSpecialty
