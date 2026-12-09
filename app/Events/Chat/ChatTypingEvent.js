import { createEvent } from '../../../utils/event.js'

/**
 * chat:typing { roomId }: efêmero, não grava nada. Avisa a sala que alguém está digitando;
 * quem digita vem do token, não do payload.
 */
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const { user } = socket.data

        if (!socket.rooms.has(`room:${roomId}`)) {
            return
        }

        await notify('chat:typing', { roomId, userId: user.id, name: user.name })
    }
})
