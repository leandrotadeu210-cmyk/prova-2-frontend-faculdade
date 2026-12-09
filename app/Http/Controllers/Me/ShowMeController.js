import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** GET /me: o usuário do token, com endereços e cursos */
export default async function ShowMeController(request, response) {
    try {
        return response.json(await UserService.findMe(request.userId))
    } catch (error) {
        return respondError(response, error)
    }
}
