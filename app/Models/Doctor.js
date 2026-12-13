import { DataTypes } from 'sequelize'
import sequelize from '../database.js'
import User from './User.js'

const Doctor = sequelize.define('Doctor', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    crm: { type: DataTypes.STRING, allowNull: false, unique: true },
    picture: { type: DataTypes.STRING, allowNull: true },
    id_user: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
    },
}, {
    tableName: 'doctors',
    timestamps: true,
})

Doctor.belongsTo(User, { foreignKey: 'id_user', as: 'user' })
User.hasMany(Doctor, { foreignKey: 'id_user', as: 'doctors' })

export default Doctor
