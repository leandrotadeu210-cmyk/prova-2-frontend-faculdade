import EnrollmentService from '../../../Services/EnrollmentService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** GET /me/courses: os cursos em que o usuário do token está matriculado */
export default async function ListMyCoursesController(request, response) {
    try {
        return response.json(await EnrollmentService.coursesOf(request.userId))
    } catch (error) {
        return respondError(response, error)
    }
}
