import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Pivô da N×N usuário ↔ curso (a matrícula) */
const UserCourseModel = sequelize.define('UserCourseModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    id_course: { type: DataTypes.INTEGER, allowNull: false }
}, {
    tableName: 'user_courses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
})

export default UserCourseModel
