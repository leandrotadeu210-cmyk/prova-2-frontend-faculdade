import { createEvent } from '../../../utils/event.js'
import EnrollmentService from '../../Services/EnrollmentService.js'
import PresenceService from '../../Services/PresenceService.js'

/**
 * chat:join { roomId }: entra na sala de um curso. Quem é o usuário vem do token (socket.data.user),
 * nunca do payload. Só entra quem tem a relação N×N (matrícula), conferida pelo Service.
 * Não grava no banco: a presença fica no Redis e a lista vai para a sala pelo exchange.
 */
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const { user } = socket.data

        if (!Number.isInteger(roomId) || roomId <= 0) {
            return
        }

        const isEnrolled = await EnrollmentService.isEnrolled(user.id, roomId)

        if (!isEnrolled) {
            socket.emit('chat:error', { message: 'Você não está matriculado neste curso' })
            return
        }

        socket.join(`room:${roomId}`)
        socket.data.roomIds = [...new Set([...(socket.data.roomIds ?? []), roomId])]

        await PresenceService.join(roomId, socket.id, user)

        await notify('chat:presence', { roomId, users: await PresenceService.list(roomId) })
    }
})
