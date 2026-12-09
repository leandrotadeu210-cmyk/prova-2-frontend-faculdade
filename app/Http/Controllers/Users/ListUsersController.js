import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'
import { readPagination } from '../../../../utils/pagination.js'

/** GET /users?page=&limit=: diretório paginado, com cache-aside (cabeçalho X-Cache: HIT ou MISS) */
export default async function ListUsersController(request, response) {
    try {
        const { value, isHit } = await UserService.list(readPagination(request.query))

        response.set('X-Cache', isHit ? 'HIT' : 'MISS')
        return response.json(value)
    } catch (error) {
        return respondError(response, error)
    }
}
