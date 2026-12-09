import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** POST /login (público): e-mail e senha → { token, expiresIn }. O frontend grava o cookie auth_token. */
export default async function LoginController(request, response) {
    try {
        const { email, password } = request.body ?? {}
        const { token, expiresIn } = await UserService.authenticate({ email, password })

        return response.json({ token, expiresIn })
    } catch (error) {
        return respondError(response, error)
    }
}
