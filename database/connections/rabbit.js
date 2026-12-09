import { connect as amqpConnect } from 'amqplib'
import { sleep } from '../../utils/sleep.js'

/**
 * Conexão com o RabbitMQ. Duas formas de usar:
 * - fila nomeada (publish/consume): os Jobs, um worker por fila;
 * - exchange fanout (notify/subscribe): o websocket, com uma fila dinâmica por servidor.
 */
const options = {
    protocol: 'amqp',
    hostname: process.env.RABBITMQ_HOST ?? 'rabbitmq_host',
    port: Number(process.env.RABBITMQ_PORT ?? 5672),
    username: process.env.RABBITMQ_USER,
    password: process.env.RABBITMQ_PASSWORD
}

const MAX_ATTEMPTS = 15
const RETRY_SECONDS = 4

const state = { connection: null, connecting: null, channel: null }

/**
 * Uma conexão por processo: quem chegar enquanto ela abre espera a MESMA promessa
 * (duas requisições ao mesmo tempo nunca abrem nem fecham conexões uma da outra).
 */
const connect = async () => {
    state.connecting = state.connecting ?? openConnection().catch((error) => {
        state.connecting = null
        throw error
    })

    state.connection = await state.connecting

    return state.connection
}

const openConnection = async () => {
    for (const attempt of Array.from({ length: MAX_ATTEMPTS }, (_, index) => index + 1)) {
        try {
            return await amqpConnect(options)
        } catch (error) {
            if (attempt === MAX_ATTEMPTS) {
                throw error
            }

            console.warn(`RabbitMQ indisponível (tentativa ${attempt}/${MAX_ATTEMPTS}), nova tentativa em ${RETRY_SECONDS}s...`)
            await sleep(RETRY_SECONDS)
        }
    }

    throw new Error('RabbitMQ indisponível')
}

const getChannel = async () => {
    state.channel = state.channel ?? connect().then((connection) => connection.createChannel()).catch((error) => {
        state.channel = null
        throw error
    })

    return state.channel
}

const isConnected = () => state.connecting !== null

/** Producer de Job: entrega a mensagem na fila nomeada (durável) */
const publish = async (queue, message) => {
    const channel = await getChannel()
    await channel.assertQueue(queue, { durable: true })

    return channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true })
}

/** Consumer de Job: um worker por fila; ack depois que o handler termina */
const consume = async (queue, onMessage) => {
    const channel = await getChannel()
    await channel.assertQueue(queue, { durable: true })
    await channel.prefetch(1)

    return channel.consume(queue, async (msg) => {
        if (!msg) {
            return
        }

        await onMessage(msg)
        channel.ack(msg)
    })
}

/** Websocket: publica um evento no exchange fanout; o fanout copia para TODAS as filas ligadas */
const notify = async (exchange, event, payload) => {
    const channel = await getChannel()
    await channel.assertExchange(exchange, 'fanout', { durable: false })

    return channel.publish(exchange, '', Buffer.from(JSON.stringify({ event, payload })))
}

/** Websocket: cria a fila DINÂMICA deste servidor (nome vazio, exclusive) e a liga ao exchange */
const subscribe = async (exchange, onNotification) => {
    const channel = await getChannel()
    await channel.assertExchange(exchange, 'fanout', { durable: false })

    const { queue } = await channel.assertQueue('', { exclusive: true })
    await channel.bindQueue(queue, exchange, '')

    return channel.consume(queue, (msg) => {
        if (!msg) {
            return
        }

        const { event, payload } = JSON.parse(msg.content.toString())
        onNotification(event, payload)
    }, { noAck: true })
}

const close = async () => {
    const channelPromise = state.channel
    const connectionPromise = state.connecting

    state.channel = null
    state.connecting = null
    state.connection = null

    if (channelPromise) {
        await (await channelPromise).close()
    }

    if (connectionPromise) {
        await (await connectionPromise).close()
    }
}

export default { connect, isConnected, publish, consume, notify, subscribe, close }
