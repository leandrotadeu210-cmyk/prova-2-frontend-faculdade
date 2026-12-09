import './bootstrap.js'
import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import loadEvents from './utils/loadEvents.js'
import rabbit from './database/connections/rabbit.js'
import AuthService from './app/Services/AuthService.js'
import PresenceService from './app/Services/PresenceService.js'
import { register } from './utils/metrics.js'

/**
 * Entrypoint websocket (Socket.IO). Unidade de execução: Event (app/Events/Chat).
 * Segura os túneis e DISTRIBUI pelo RabbitMQ: o Event publica no exchange fanout; cada servidor
 * websocket tem a sua fila dinâmica ligada a ele e entrega aos SEUS clientes a cópia que chegou.
 */
const program = new Command()
    .name('websocket')
    .option('--exchange <exchange>', 'Exchange fanout que este servidor assina', 'notifications')
    .option('--port <port>', 'Porta do servidor (só dentro da rede)', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app', 'Events')
const events = await loadEvents(folder)

/**
 * O mesmo servidor HTTP do Socket.IO responde GET /metrics para o Prometheus (pela data-network):
 * é aqui que aparecem os SaveMessageJob despachados pelo chat:message. O Nginx só repassa /socket.io/.
 */
const httpServer = createServer(async (request, response) => {
    if (request.url !== '/metrics' || request.headers['x-forwarded-for']) {
        response.writeHead(404).end()
        return
    }

    response.writeHead(200, { 'Content-Type': register.contentType })
    response.end(await register.metrics())
})
const io = new Server(httpServer, { serveClient: false })

await rabbit.connect()

/** O Event só enxerga notify: o exchange fica preso aqui */
const notify = (event, payload) => rabbit.notify(exchange, event, payload)

/**
 * JWT no handshake, vindo do cookie auth_token. Sem token válido a conexão nem abre.
 * O usuário fica em socket.data.user: o cliente NUNCA diz quem é.
 */
io.use((socket, next) => {
    try {
        const cookies = AuthService.parseCookies(socket.handshake.headers.cookie)
        socket.data.user = AuthService.verify(cookies.auth_token)
        return next()
    } catch (error) {
        return next(new Error(error.message))
    }
})

io.on('connection', (socket) => {
    console.log(`Conectado: ${socket.data.user.name} (${socket.id})`)

    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
            })
        })
    }

    // Saiu: tira da presença de cada sala e avisa a sala
    socket.on('disconnect', async () => {
        try {
            for (const roomId of socket.data.roomIds ?? []) {
                await PresenceService.leave(roomId, socket.id)
                await notify('chat:presence', { roomId, users: await PresenceService.list(roomId) })
            }
        } catch (error) {
            console.error('Erro ao atualizar a presença:', error)
        }
    })
})

/** Volta do exchange (fila dinâmica deste servidor): entrega só para quem está na sala */
await rabbit.subscribe(exchange, (event, payload) => {
    const roomId = Number(payload?.roomId)

    if (!roomId) {
        io.emit(event, payload)
        return
    }

    io.to(`room:${roomId}`).emit(event, payload)
})

const shutdown = async () => {
    console.log('\nEncerrando websocket...')
    io.close()
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(Number(port), () => {
    console.log(`Websocket iniciado na porta ${port}. Exchange: ${exchange}`)
})
