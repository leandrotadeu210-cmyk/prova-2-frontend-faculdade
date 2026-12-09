import connectRedis from '../../database/connections/redis.js'

/**
 * Quem está online em cada sala, guardado no Redis (vale para qualquer réplica do websocket).
 * Um hash por sala: campo = id do socket, valor = { id, name } do usuário.
 */
const keyOf = (roomId) => `presence:room:${roomId}`
const ONE_DAY_SECONDS = 86400

const join = async (roomId, socketId, user) => {
    const redis = await connectRedis()

    await redis.hSet(keyOf(roomId), socketId, JSON.stringify({ id: user.id, name: user.name }))
    await redis.expire(keyOf(roomId), ONE_DAY_SECONDS)
}

const leave = async (roomId, socketId) => {
    const redis = await connectRedis()
    await redis.hDel(keyOf(roomId), socketId)
}

/** Lista sem repetição: o mesmo usuário em duas abas aparece uma vez */
const list = async (roomId) => {
    const redis = await connectRedis()
    const entries = Object.values(await redis.hGetAll(keyOf(roomId)))
    const users = entries.map((entry) => JSON.parse(entry))
    const unique = new Map(users.map((user) => [user.id, user]))

    return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export default { join, leave, list }
