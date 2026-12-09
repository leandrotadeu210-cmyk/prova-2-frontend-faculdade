import EnrollmentService from '../../../Services/EnrollmentService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** POST /me/courses { course_ids: number[] }: associa (N×N) e devolve as matrículas atualizadas */
export default async function EnrollController(request, response) {
    try {
        return response.json(await EnrollmentService.associate(request.userId, request.body?.course_ids))
    } catch (error) {
        return respondError(response, error)
    }
}
