import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** DELETE /me: exclui a própria conta (endereços e matrículas caem junto, ON DELETE CASCADE) */
export default async function DeleteMeController(request, response) {
    try {
        await UserService.remove(request.userId)

        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
