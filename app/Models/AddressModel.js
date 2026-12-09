import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Endereço: pertence a um usuário (1×N pela chave estrangeira id_user) */
const AddressModel = sequelize.define('AddressModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING(60), allowNull: false },
    street: { type: DataTypes.STRING(180), allowNull: false },
    district: { type: DataTypes.STRING(120), allowNull: false },
    city: { type: DataTypes.STRING(120), allowNull: false },
    state: { type: DataTypes.CHAR(2), allowNull: false }
}, {
    tableName: 'addresses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default AddressModel
