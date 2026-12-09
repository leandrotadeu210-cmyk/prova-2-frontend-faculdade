import bcrypt from 'bcrypt'
import fs from 'node:fs/promises'
import path from 'node:path'
import UserModel from '../Models/UserModel.js'
import AddressModel from '../Models/AddressModel.js'
import CourseModel from '../Models/CourseModel.js'
import CacheService from './CacheService.js'
import AuthService from './AuthService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import HttpError from '../../utils/HttpError.js'
import { paginateModel } from '../../utils/pagination.js'
import { uploadsTotal } from '../../utils/metrics.js'

const SALT_ROUNDS = 10
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
const UPLOADS_DIR = path.resolve(process.cwd(), 'storage', 'uploads')

/** Valida os campos que vieram; required=true exige todos (cadastro) */
const validate = ({ name, email, password }, isRequired) => {
    if ((isRequired || name !== undefined) && String(name ?? '').trim().length < 2) {
        throw new HttpError(422, 'O nome precisa ter pelo menos 2 letras')
    }

    if ((isRequired || email !== undefined) && !EMAIL_PATTERN.test(String(email ?? ''))) {
        throw new HttpError(422, 'E-mail inválido')
    }

    if ((isRequired || password !== undefined) && String(password ?? '').length < 6) {
        throw new HttpError(422, 'A senha precisa ter pelo menos 6 caracteres')
    }
}

const ensureEmailIsFree = async (email, exceptId = 0) => {
    const owner = await UserModel.findOne({ where: { email } })

    if (owner && owner.id !== exceptId) {
        throw new HttpError(409, 'Já existe um usuário com este e-mail')
    }
}

/** Depois de toda escrita: a listagem em cache fica velha e o índice precisa ser refeito (pelo worker) */
const afterWrite = async (id) => {
    await CacheService.invalidate('users')
    await SyncElasticJob.dispatch({ id })
}

const findOrFail = async (id) => {
    const user = await UserModel.findByPk(id)

    if (!user) {
        throw new HttpError(404, 'Usuário não encontrado')
    }

    return user
}

const create = async ({ name, email, password }) => {
    validate({ name, email, password }, true)

    const cleanEmail = String(email).trim().toLowerCase()
    await ensureEmailIsFree(cleanEmail)

    const user = await UserModel.create({
        name: String(name).trim(),
        email: cleanEmail,
        password: await bcrypt.hash(String(password), SALT_ROUNDS)
    })

    await afterWrite(user.id)

    return user.toJSON()
}

/** Login: confere a senha com bcrypt.compare e assina o JWT */
const authenticate = async ({ email, password }) => {
    if (!email || !password) {
        throw new HttpError(422, 'Informe e-mail e senha')
    }

    const user = await UserModel.scope('withPassword').findOne({ where: { email: String(email).trim().toLowerCase() } })
    const isValid = user ? await bcrypt.compare(String(password), user.password) : false

    if (!isValid) {
        throw new HttpError(401, 'E-mail ou senha inválidos')
    }

    return AuthService.sign(user)
}

/** Listagem paginada com cache-aside (o controller devolve o X-Cache) */
const list = ({ page, limit }) => CacheService.remember('users', `page=${page}:limit=${limit}`,
    () => paginateModel(UserModel, { page, limit }))

const find = async (id) => (await findOrFail(id)).toJSON()

/** GET /me: o próprio usuário, com os endereços (1×N) e os cursos (N×N) */
const findMe = async (id) => {
    const user = await UserModel.findByPk(id, {
        include: [
            { model: AddressModel, as: 'addresses' },
            { model: CourseModel, as: 'courses', through: { attributes: [] } }
        ],
        order: [[{ model: AddressModel, as: 'addresses' }, 'id', 'ASC'], [{ model: CourseModel, as: 'courses' }, 'name', 'ASC']]
    })

    if (!user) {
        throw new HttpError(404, 'Usuário não encontrado')
    }

    return user.toJSON()
}

const update = async (id, { name, email, password }) => {
    validate({ name, email, password }, false)

    const user = await findOrFail(id)
    const changes = {}

    if (name !== undefined) {
        changes.name = String(name).trim()
    }

    if (email !== undefined) {
        changes.email = String(email).trim().toLowerCase()
        await ensureEmailIsFree(changes.email, user.id)
    }

    if (password !== undefined) {
        changes.password = await bcrypt.hash(String(password), SALT_ROUNDS)
    }

    await user.update(changes)
    await afterWrite(user.id)

    return user.toJSON()
}

const remove = async (id) => {
    const user = await findOrFail(id)
    const { picture } = user

    await user.destroy()
    await afterWrite(id)

    if (picture) {
        await fs.rm(path.join(UPLOADS_DIR, picture), { force: true })
    }
}

/** Upload: valida a extensão, grava no volume storage/uploads e guarda o nome no usuário */
const setPicture = async (id, image) => {
    if (!image || Array.isArray(image)) {
        throw new HttpError(422, 'Envie um único arquivo no campo "image"')
    }

    const extension = path.extname(image.name).toLowerCase()

    if (!IMAGE_EXTENSIONS.includes(extension)) {
        throw new HttpError(422, `Extensão inválida. Aceitas: ${IMAGE_EXTENSIONS.join(', ')}`)
    }

    const user = await findOrFail(id)
    const fileName = `user-${user.id}-${Date.now()}${extension}`

    await fs.mkdir(UPLOADS_DIR, { recursive: true })
    await image.mv(path.join(UPLOADS_DIR, fileName))

    const oldPicture = user.picture
    await user.update({ picture: fileName })

    if (oldPicture) {
        await fs.rm(path.join(UPLOADS_DIR, oldPicture), { force: true })
    }

    uploadsTotal.inc()
    await afterWrite(user.id)

    return user.toJSON()
}

/** Caminho absoluto da foto (o Controller devolve o arquivo) */
const picturePath = async (id) => {
    const user = await findOrFail(id)

    if (!user.picture) {
        throw new HttpError(404, 'Este usuário não tem foto')
    }

    return path.join(UPLOADS_DIR, path.basename(user.picture))
}

/** Usado pelo reindex: só os ids, em ordem */
const allIds = async () => (await UserModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })).map((user) => user.id)

export default { create, authenticate, list, find, findMe, update, remove, setPicture, picturePath, allIds }
