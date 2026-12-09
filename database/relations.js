import UserModel from '../app/Models/UserModel.js'
import AddressModel from '../app/Models/AddressModel.js'
import CourseModel from '../app/Models/CourseModel.js'
import UserCourseModel from '../app/Models/UserCourseModel.js'
import MessageModel from '../app/Models/MessageModel.js'

/** Relacionamentos entre os Models: importado uma vez por cada entrypoint */
const state = { isReady: false }

export default function initRelations() {
    if (state.isReady) {
        return
    }

    // 1×N: um usuário tem muitos endereços
    UserModel.hasMany(AddressModel, { foreignKey: 'id_user', as: 'addresses', onDelete: 'CASCADE' })
    AddressModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })

    // N×N: usuário ↔ curso pela pivô user_courses
    UserModel.belongsToMany(CourseModel, { through: UserCourseModel, foreignKey: 'id_user', otherKey: 'id_course', as: 'courses' })
    CourseModel.belongsToMany(UserModel, { through: UserCourseModel, foreignKey: 'id_course', otherKey: 'id_user', as: 'students' })

    // Mensagens do chat: de um curso (a sala) e de um usuário
    MessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })
    MessageModel.belongsTo(CourseModel, { foreignKey: 'id_course', as: 'course' })
    CourseModel.hasMany(MessageModel, { foreignKey: 'id_course', as: 'messages' })

    state.isReady = true
}
