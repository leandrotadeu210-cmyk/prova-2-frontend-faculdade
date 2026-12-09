import { Op } from 'sequelize'
import CourseModel from '../Models/CourseModel.js'
import CacheService from './CacheService.js'
import HttpError from '../../utils/HttpError.js'
import { paginateModel } from '../../utils/pagination.js'

const pickFields = ({ name, professor, workload } = {}) => {
    const data = {}

    if (name !== undefined) {
        data.name = String(name).trim()
    }

    if (professor !== undefined) {
        data.professor = String(professor).trim()
    }

    if (workload !== undefined) {
        data.workload = Number(workload)
    }

    return data
}

const validate = (data, isRequired) => {
    if ((isRequired || data.name !== undefined) && (data.name ?? '').length < 2) {
        throw new HttpError(422, 'O nome do curso precisa ter pelo menos 2 letras')
    }

    if ((isRequired || data.professor !== undefined) && (data.professor ?? '').length < 2) {
        throw new HttpError(422, 'Informe o professor')
    }

    if ((isRequired || data.workload !== undefined) && !(Number.isInteger(data.workload) && data.workload > 0)) {
        throw new HttpError(422, 'A carga horária precisa ser um número inteiro maior que zero')
    }
}

const findOrFail = async (id) => {
    const course = await CourseModel.findByPk(id)

    if (!course) {
        throw new HttpError(404, 'Curso não encontrado')
    }

    return course
}

/** Listagem paginada com cache-aside; a busca por nome (Tool listar_cursos) não usa cache */
const list = ({ page, limit }) => CacheService.remember('courses', `page=${page}:limit=${limit}`,
    () => paginateModel(CourseModel, { page, limit }, { order: [['name', 'ASC']] }))

const listByName = async ({ name, limit }) => {
    const where = name ? { name: { [Op.iLike]: `%${name}%` } } : {}
    const courses = await CourseModel.findAll({ where, order: [['name', 'ASC']], limit })

    return courses.map((course) => course.toJSON())
}

const find = async (id) => (await findOrFail(id)).toJSON()

const create = async (body) => {
    const data = pickFields(body)
    validate(data, true)

    const course = await CourseModel.create(data)
    await CacheService.invalidate('courses')

    return course.toJSON()
}

const update = async (id, body) => {
    const data = pickFields(body)
    validate(data, false)

    const course = await findOrFail(id)
    await course.update(data)
    await CacheService.invalidate('courses')

    return course.toJSON()
}

const remove = async (id) => {
    const course = await findOrFail(id)
    await course.destroy()
    await CacheService.invalidate('courses')
}

export default { list, listByName, find, create, update, remove }
