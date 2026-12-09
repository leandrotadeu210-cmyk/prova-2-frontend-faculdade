import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Curso: cada curso também é uma SALA do chat (só entra quem está matriculado) */
const CourseModel = sequelize.define('CourseModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    professor: { type: DataTypes.STRING(120), allowNull: false },
    workload: { type: DataTypes.INTEGER, allowNull: false }
}, {
    tableName: 'courses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default CourseModel
