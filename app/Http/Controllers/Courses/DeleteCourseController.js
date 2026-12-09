import CourseService from '../../../Services/CourseService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** DELETE /courses/:id */
export default async function DeleteCourseController(request, response) {
    try {
        await CourseService.remove(Number(request.params.id))

        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
