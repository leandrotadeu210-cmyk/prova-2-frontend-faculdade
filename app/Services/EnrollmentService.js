import CourseModel from '../Models/CourseModel.js'
import UserModel from '../Models/UserModel.js'
import UserCourseModel from '../Models/UserCourseModel.js'
import HttpError from '../../utils/HttpError.js'

/**
 * A relação N×N usuário ↔ curso (a matrícula). É também a regra de acesso ao chat:
 * só entra na sala de um curso quem está matriculado nele (isEnrolled).
 */
const coursesOf = async (userId) => {
    const user = await UserModel.findByPk(userId, {
        include: [{ model: CourseModel, as: 'courses', through: { attributes: [] } }],
        order: [[{ model: CourseModel, as: 'courses' }, 'name', 'ASC']]
    })

    if (!user) {
        throw new HttpError(404, 'Usuário não encontrado')
    }

    return user.courses.map((course) => course.toJSON())
}

/** Associa os cursos da lista (os que já existiam ficam como estão) */
const associate = async (userId, courseIds) => {
    if (!Array.isArray(courseIds)) {
        throw new HttpError(422, 'Envie course_ids como uma lista de números')
    }

    const ids = [...new Set(courseIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))]
    const existing = await CourseModel.count({ where: { id: ids } })

    if (existing !== ids.length) {
        throw new HttpError(422, 'Algum curso da lista não existe')
    }

    await UserCourseModel.bulkCreate(
        ids.map((id) => ({ id_user: userId, id_course: id })),
        { ignoreDuplicates: true }
    )

    return coursesOf(userId)
}

const dissociate = async (userId, courseId) => {
    const deleted = await UserCourseModel.destroy({ where: { id_user: userId, id_course: courseId } })

    if (deleted === 0) {
        throw new HttpError(404, 'Você não está matriculado neste curso')
    }
}

const isEnrolled = async (userId, courseId) => {
    const count = await UserCourseModel.count({ where: { id_user: userId, id_course: courseId } })

    return count > 0
}

/** Alunos de um curso (Tool alunos_do_curso): só id e nome, nunca senha */
const studentsOf = async (courseId) => {
    const course = await CourseModel.findByPk(courseId, {
        include: [{ model: UserModel, as: 'students', attributes: ['id', 'name'], through: { attributes: [] } }]
    })

    if (!course) {
        throw new HttpError(404, 'Curso não encontrado')
    }

    return { course: { id: course.id, name: course.name }, students: course.students.map((student) => student.toJSON()) }
}

export default { coursesOf, associate, dissociate, isEnrolled, studentsOf }
