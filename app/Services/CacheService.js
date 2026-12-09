import connectRedis from '../../database/connections/redis.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'

const TTL_SECONDS = 60

/** O conjunto que guarda as chaves de uma listagem (para apagar todas na invalidação) */
const keysSetOf = (entity) => `cache:${entity}:keys`

/**
 * Cache-aside: procura no Redis (HIT); se não achar (MISS), chama o loader (Postgres),
 * grava com TTL e devolve. isHit vira o cabeçalho X-Cache.
 */
const remember = async (entity, key, loader, ttlSeconds = TTL_SECONDS) => {
    const fullKey = `cache:${entity}:${key}`
    const redis = await connectRedis()
    const cached = await redis.get(fullKey)

    if (cached) {
        cacheHits.inc({ entity })
        return { value: JSON.parse(cached), isHit: true }
    }

    cacheMisses.inc({ entity })

    const value = await loader()

    await redis.set(fullKey, JSON.stringify(value), { expiration: { type: 'EX', value: ttlSeconds } })
    await redis.sAdd(keysSetOf(entity), fullKey)

    return { value, isHit: false }
}

/** Invalidação: todo POST/PUT/DELETE apaga as chaves da listagem afetada */
const invalidate = async (entity) => {
    const redis = await connectRedis()
    const keys = await redis.sMembers(keysSetOf(entity))

    await redis.del([...keys, keysSetOf(entity)])
}

export default { remember, invalidate, TTL_SECONDS }
