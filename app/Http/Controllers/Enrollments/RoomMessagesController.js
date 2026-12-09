import ChatService from '../../../Services/ChatService.js'
import { respondError } from '../../../../utils/HttpError.js'

/** GET /me/courses/:id/messages?limit=: histórico da sala (403 para quem não é matriculado) */
export default async function RoomMessagesController(request, response) {
    try {
        return response.json(await ChatService.historyFor(request.userId, Number(request.params.id), request.query.limit))
    } catch (error) {
        return respondError(response, error)
    }
}
