import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client'

/**
 * Métricas no formato do Prometheus. Cada processo tem o seu registro;
 * o Prometheus coleta (pull) o GET /metrics do nodeweb pela data-network.
 */
export const register = new Registry()

collectDefaultMetrics({ register })

/** Requisições por método, rota (o padrão, nunca a URL com ids) e status */
export const httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Total de requisições HTTP',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

/** Cache-aside do Redis: acertos e erros por listagem */
export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Leituras de listagem atendidas pelo Redis',
    labelNames: ['entity'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Leituras de listagem que precisaram ir ao Postgres',
    labelNames: ['entity'],
    registers: [register]
})

/** Jobs entregues ao RabbitMQ, por Job */
export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs despachados para as filas do RabbitMQ',
    labelNames: ['job', 'queue'],
    registers: [register]
})

/** Métrica extra: uploads de imagem aceitos */
export const uploadsTotal = new Counter({
    name: 'uploads_total',
    help: 'Imagens enviadas com sucesso',
    registers: [register]
})
