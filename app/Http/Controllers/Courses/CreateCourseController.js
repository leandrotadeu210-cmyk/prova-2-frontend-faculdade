import CourseService from '../../../Services/CourseService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** POST /courses: cria e invalida o cache da listagem (no Service) */
export default async function CreateCourseController(request, response) {
    try {
        return response.status(201).json(await CourseService.create(request.body))
    } catch (error) {
        return respondError(response, error)
    }
}
