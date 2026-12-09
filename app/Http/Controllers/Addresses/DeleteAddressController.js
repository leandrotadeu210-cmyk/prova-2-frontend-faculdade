import AddressService from '../../../Services/AddressService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** DELETE /me/addresses/:id */
export default async function DeleteAddressController(request, response) {
    try {
        await AddressService.remove(request.userId, Number(request.params.id))

        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
