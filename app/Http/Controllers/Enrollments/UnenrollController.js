import EnrollmentService from '../../../Services/EnrollmentService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** DELETE /me/courses/:id: desassocia um curso (N×N) */
export default async function UnenrollController(request, response) {
    try {
        await EnrollmentService.dissociate(request.userId, Number(request.params.id))

        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
