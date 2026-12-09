import AddressService from '../../../Services/AddressService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** POST /me/addresses: o dono é o usuário do token (nunca vem no corpo) */
export default async function CreateAddressController(request, response) {
    try {
        return response.status(201).json(await AddressService.create(request.userId, request.body))
    } catch (error) {
        return respondError(response, error)
    }
}
