import CourseService from '../../../Services/CourseService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** GET /courses/:id */
export default async function ShowCourseController(request, response) {
    try {
        return response.json(await CourseService.find(Number(request.params.id)))
    } catch (error) {
        return respondError(response, error)
    }
}
