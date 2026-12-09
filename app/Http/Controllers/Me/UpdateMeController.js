import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** PUT /me: antes era PUT /users/:id (o cliente dizia quem era); agora o cookie diz */
export default async function UpdateMeController(request, response) {
    try {
        const { name, email, password } = request.body ?? {}

        return response.json(await UserService.update(request.userId, { name, email, password }))
    } catch (error) {
        return respondError(response, error)
    }
}
