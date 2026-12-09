import { io, type Socket } from "socket.io-client"
import type { ClientToServerEvents, ServerToClientEvents } from "../types/chat"

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

/**
 * Abre o túnel do Socket.IO no mesmo domínio (o Nginx repassa /socket.io/ ao container do websocket).
 * withCredentials: o cookie auth_token vai no handshake, e é dele que o servidor tira quem é o usuário.
 */
export const createChatSocket = (): ChatSocket => io({ withCredentials: true })
