import jwt from 'jsonwebtoken'
import HttpError from '../../utils/HttpError.js'

/**
 * Assinatura e leitura do JWT. Usado pelo login, pelo AuthMiddleware (HTTP) e pelo handshake do websocket:
 * a regra "quem é o usuário" fica num lugar só.
 */
const expiresIn = () => Number(process.env.JWT_EXPIRES_IN ?? 86400)

const sign = (user) => {
    const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET, { expiresIn: expiresIn() })

    return { token, expiresIn: expiresIn() }
}

/** Devolve { id, name } do token; distingue ausente, expirado e inválido (todos 401) */
const verify = (token) => {
    if (!token) {
        throw new HttpError(401, 'Token ausente')
    }

    try {
        const { id, name } = jwt.verify(token, process.env.JWT_SECRET)
        return { id: Number(id), name }
    } catch (error) {
        const message = error.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
        throw new HttpError(401, message)
    }
}

/** Cookie malformado não derruba a requisição: fica o valor cru (e o token inválido vira 401) */
const safeDecode = (value) => {
    try {
        return decodeURIComponent(value)
    } catch {
        return value
    }
}

/** Lê um cabeçalho Cookie cru ("a=1; auth_token=xyz") e devolve um objeto */
const parseCookies = (header = '') => header
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.includes('='))
    .reduce((cookies, part) => {
        const index = part.indexOf('=')
        const name = part.slice(0, index).trim()
        const raw = part.slice(index + 1).trim()

        return { ...cookies, [name]: safeDecode(raw) }
    }, {})

export default { sign, verify, parseCookies, expiresIn }
