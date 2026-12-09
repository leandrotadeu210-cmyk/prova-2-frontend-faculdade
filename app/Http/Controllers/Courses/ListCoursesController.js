import CourseService from '../../../Services/CourseService.js'
import { respondError } from '../../../../utils/HttpError.js'
import { readPagination } from '../../../../utils/pagination.js'

/** GET /courses?page=&limit=: paginado, com cache-aside (X-Cache) */
export default async function ListCoursesController(request, response) {
    try {
        const { value, isHit } = await CourseService.list(readPagination(request.query))

        response.set('X-Cache', isHit ? 'HIT' : 'MISS')
        return response.json(value)
    } catch (error) {
        return respondError(response, error)
    }
}
