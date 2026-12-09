/**
 * Eventos do websocket tipados: o Socket do Socket.IO recebe as duas interfaces
 * como parâmetros de tipo, então emit/on só aceitam os nomes e payloads daqui.
 */

export type OnlineUser = {
    id: number
    name: string
}

export type RoomPayload = {
    roomId: number
}

export type ChatMessagePayload = RoomPayload & {
    userId: number
    name: string
    text: string
    sentAt: number
}

export type TypingPayload = RoomPayload & {
    userId: number
    name: string
}

export type PresencePayload = RoomPayload & {
    users: OnlineUser[]
}

/** O que o navegador manda: o usuário NUNCA vai no payload (vem do cookie no handshake) */
export interface ClientToServerEvents {
    "chat:join": (payload: RoomPayload) => void
    "chat:message": (payload: RoomPayload & { text: string }) => void
    "chat:typing": (payload: RoomPayload) => void
}

/** O que o servidor entrega */
export interface ServerToClientEvents {
    "chat:presence": (payload: PresencePayload) => void
    "chat:message": (payload: ChatMessagePayload) => void
    "chat:typing": (payload: TypingPayload) => void
    "chat:error": (payload: { message: string }) => void
}
