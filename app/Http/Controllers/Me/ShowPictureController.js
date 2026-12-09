import UserService from '../../../Services/UserService.js'
import { respondError } from '../../../../utils/HttpError.js'

/**
 * GET /me/picture: devolve o ARQUIVO da foto. A rota exige o cookie, então a view baixa com o Axios
 * (responseType: "blob") e mostra com URL.createObjectURL.
 */
export default async function ShowPictureController(request, response) {
    try {
        const filePath = await UserService.picturePath(request.userId)

        response.set('Cache-Control', 'no-store')
        return response.sendFile(filePath, (error) => {
            if (error && !response.headersSent) {
                response.status(404).json({ error: 'Arquivo da foto não encontrado' })
            }
        })
    } catch (error) {
        return respondError(response, error)
    }
}
