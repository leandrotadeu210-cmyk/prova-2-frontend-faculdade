import { createEvent } from '../../../utils/event.js'
import ChatService from '../../Services/ChatService.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

/**
 * chat:message { roomId, text }: publica no exchange (todos da sala veem na hora)
 * e despacha o SaveMessageJob na fila save-message. NÃO grava no banco: quem grava é o worker.
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = ChatService.cleanText(payload?.text)
        const { user } = socket.data

        if (!text) {
            return
        }

        // Só fala na sala quem passou pelo chat:join (que conferiu a matrícula)
        if (!socket.rooms.has(`room:${roomId}`)) {
            socket.emit('chat:error', { message: 'Entre na sala antes de mandar mensagens' })
            return
        }

        const sentAt = Date.now()

        await notify('chat:message', { roomId, userId: user.id, name: user.name, text, sentAt })
        await SaveMessageJob.dispatch({ courseId: roomId, userId: user.id, text, sentAt })
    }
})
