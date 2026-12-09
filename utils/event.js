/**
 * Fábrica de Event (unidade de execução do _websocket.js).
 * name: o nome que viaja pelo Socket.IO (chat:message...).
 * handle(payload, { socket, notify }): só enxerga o socket de quem enviou e o notify (publica no exchange).
 */
export function createEvent({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Event precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error('Event precisa receber um handle(payload, context) válido.')
    }

    return { name, handle }
}
