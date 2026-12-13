import { DataTypes } from 'sequelize'
import sequelize from '../database.js'
import User from './User.js'
import Doctor from './Doctor.js'

const Message = sequelize.define('Message', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    text: { type: DataTypes.TEXT, allowNull: false },
    id_user: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
    },
    id_doctor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'doctors', key: 'id' },
    },
}, {
    tableName: 'messages',
    timestamps: true,
})

Message.belongsTo(User, { foreignKey: 'id_user', as: 'user' })
Message.belongsTo(Doctor, { foreignKey: 'id_doctor', as: 'doctor' })

export default Message
