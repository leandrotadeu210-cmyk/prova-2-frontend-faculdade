import { createClient } from 'redis'

/**
 * Cliente do Redis (cache e presença do chat). Sem porta no host: só a data-network alcança redis_host:6379.
 * Conecta no primeiro uso; uma conexão por processo, reaproveitada por todos.
 */
const client = createClient({
    url: `redis://${process.env.REDIS_HOST ?? 'redis_host'}:${process.env.REDIS_PORT ?? 6379}`
})

client.on('error', (error) => {
    console.error('Redis:', error.message)
})

const state = { connecting: null }

export const connectRedis = async () => {
    state.connecting = state.connecting ?? client.connect().catch((error) => {
        state.connecting = null
        throw error
    })

    await state.connecting

    return client
}

export const closeRedis = async () => {
    if (!state.connecting) {
        return
    }

    await client.quit()
    state.connecting = null
}

export default connectRedis
