import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** POST /users (público): cadastro; a senha vira hash bcrypt no Service */
export default async function RegisterController(request, response) {
    try {
        const { name, email, password } = request.body ?? {}
        const user = await UserService.create({ name, email, password })

        return response.status(201).json(user)
    } catch (error) {
        return respondError(response, error)
    }
}
