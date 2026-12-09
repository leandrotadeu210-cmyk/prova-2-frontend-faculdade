import UserSearchService from '../../../Services/UserSearchService.js'
import { respondError } from '../../../../utils/HttpError.js'
import { readPagination } from '../../../../utils/pagination.js'

/** GET /search/users?q=: busca no Elasticsearch (multi_match + fuzziness), formato paginado */
export default async function SearchUsersController(request, response) {
    try {
        return response.json(await UserSearchService.search(request.query.q, readPagination(request.query)))
    } catch (error) {
        return respondError(response, error)
    }
}
