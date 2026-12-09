import CourseService from '../../../Services/CourseService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** PUT /courses/:id */
export default async function UpdateCourseController(request, response) {
    try {
        return response.json(await CourseService.update(Number(request.params.id), request.body))
    } catch (error) {
        return respondError(response, error)
    }
}
