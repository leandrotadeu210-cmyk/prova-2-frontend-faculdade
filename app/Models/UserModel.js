import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/**
 * Usuário (aluno). A senha é gravada com hash bcrypt e nunca sai da API:
 * o defaultScope tira o campo password de toda consulta; o login usa o scope "withPassword".
 */
const UserModel = sequelize.define('UserModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(100), allowNull: false },
    picture: { type: DataTypes.STRING(255), allowNull: true }
}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: { include: ['password'] } } }
})

/** Mesmo que alguém pegue a instância com senha, o JSON nunca leva o campo */
UserModel.prototype.toJSON = function toJSON() {
    const { password, ...values } = this.get()
    return values
}

export default UserModel
