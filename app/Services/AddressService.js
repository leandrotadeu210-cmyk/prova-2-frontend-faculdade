import AddressModel from '../Models/AddressModel.js'
import HttpError from '../../utils/HttpError.js'

const FIELDS = ['label', 'street', 'district', 'city', 'state']

/** Só os campos conhecidos; o dono (id_user) NUNCA vem do corpo, vem do token */
const pickFields = (body = {}) => FIELDS
    .filter((field) => body[field] !== undefined)
    .reduce((data, field) => ({ ...data, [field]: String(body[field]).trim() }), {})

const validate = (data, isRequired) => {
    const missing = FIELDS.filter((field) => (isRequired || data[field] !== undefined) && !data[field])

    if (missing.length > 0) {
        throw new HttpError(422, `Preencha: ${missing.join(', ')}`)
    }

    if (data.state !== undefined && !/^[A-Za-z]{2}$/.test(data.state)) {
        throw new HttpError(422, 'A UF precisa ter 2 letras')
    }
}

/** Busca o endereço SÓ entre os do usuário: o de outra pessoa simplesmente "não existe" (404) */
const findOwnOrFail = async (userId, id) => {
    const address = await AddressModel.findOne({ where: { id, id_user: userId } })

    if (!address) {
        throw new HttpError(404, 'Endereço não encontrado')
    }

    return address
}

const listOf = async (userId) => (await AddressModel.findAll({ where: { id_user: userId }, order: [['id', 'ASC']] }))
    .map((address) => address.toJSON())

const create = async (userId, body) => {
    const data = pickFields(body)
    validate(data, true)

    const address = await AddressModel.create({ ...data, state: data.state.toUpperCase(), id_user: userId })

    return address.toJSON()
}

const update = async (userId, id, body) => {
    const data = pickFields(body)
    validate(data, false)

    const address = await findOwnOrFail(userId, id)
    const state = data.state?.toUpperCase() ?? address.state

    await address.update({ ...data, state })

    return address.toJSON()
}

const remove = async (userId, id) => {
    const address = await findOwnOrFail(userId, id)
    await address.destroy()
}

export default { listOf, create, update, remove }
