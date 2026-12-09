import AddressService from '../../../Services/AddressService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** PUT /me/addresses/:id: só altera se o endereço for do usuário do token */
export default async function UpdateAddressController(request, response) {
    try {
        return response.json(await AddressService.update(request.userId, Number(request.params.id), request.body))
    } catch (error) {
        return respondError(response, error)
    }
}
