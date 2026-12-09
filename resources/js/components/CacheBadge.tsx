import type { CacheStatus } from "../types/models"

/** Selo do cache: HIT veio do Redis, MISS veio do Postgres */
export function CacheBadge({ cache }: { cache: CacheStatus }) {
    if (cache === null) {
        return null
    }

    const color = cache === "HIT" ? "bg-success" : "bg-warning text-dark"

    return <span className={`badge ${color}`} title="Cabeçalho X-Cache da resposta">X-Cache: {cache}</span>
}
