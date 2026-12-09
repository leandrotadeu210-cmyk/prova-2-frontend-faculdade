import AddressService from '../../../Services/AddressService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** GET /me/addresses: só os endereços do usuário do token */
export default async function ListAddressesController(request, response) {
    try {
        return response.json(await AddressService.listOf(request.userId))
    } catch (error) {
        return respondError(response, error)
    }
}
