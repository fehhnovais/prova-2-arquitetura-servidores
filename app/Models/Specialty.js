import { DataTypes } from 'sequelize'
import sequelize from '../database.js'

const Specialty = sequelize.define('Specialty', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
}, {
    tableName: 'specialties',
    timestamps: true,
})

export default Specialty
