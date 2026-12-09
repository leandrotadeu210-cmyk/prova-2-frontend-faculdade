import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** POST /me/picture (multipart/form-data, campo "image"): o Service valida a extensão e grava no volume */
export default async function UploadPictureController(request, response) {
    try {
        return response.json(await UserService.setPicture(request.userId, request.files?.image))
    } catch (error) {
        return respondError(response, error)
    }
}
