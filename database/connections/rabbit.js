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

const state = { connection: null, channel: null }

const connect = async () => {
    if (state.connection) {
        return state.connection
    }

    for (const attempt of Array.from({ length: MAX_ATTEMPTS }, (_, index) => index + 1)) {
        try {
            state.connection = await amqpConnect(options)
            return state.connection
        } catch (error) {
            if (attempt === MAX_ATTEMPTS) {
                throw error
            }

            console.warn(`RabbitMQ indisponível (tentativa ${attempt}/${MAX_ATTEMPTS}), nova tentativa em ${RETRY_SECONDS}s...`)
            await sleep(RETRY_SECONDS)
        }
    }

    return state.connection
}

const getChannel = async () => {
    if (state.channel) {
        return state.channel
    }

    const connection = await connect()
    state.channel = await connection.createChannel()

    return state.channel
}

const isConnected = () => state.connection !== null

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
    if (state.channel) {
        await state.channel.close()
        state.channel = null
    }

    if (state.connection) {
        await state.connection.close()
        state.connection = null
    }
}

export default { connect, isConnected, publish, consume, notify, subscribe, close }
