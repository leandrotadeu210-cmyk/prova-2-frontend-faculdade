import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** GET /users/:id: dados públicos de um usuário (sem senha) */
export default async function ShowUserController(request, response) {
    try {
        return response.json(await UserService.find(Number(request.params.id)))
    } catch (error) {
        return respondError(response, error)
    }
}
