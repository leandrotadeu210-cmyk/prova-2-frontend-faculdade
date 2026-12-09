import type { CacheStatus } from "../types/models"

/** Lê o valor do cabeçalho X-Cache da resposta (HIT = Redis, MISS = Postgres) */
export const readCache = (header: unknown): CacheStatus => {
    const value = String(header ?? "").toUpperCase()

    if (value === "HIT" || value === "MISS") {
        return value
    }

    return null
}
