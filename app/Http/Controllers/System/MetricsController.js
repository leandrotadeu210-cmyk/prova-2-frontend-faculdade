import { register } from '../../../../utils/metrics.js'

/**
 * GET /metrics: o texto que o Prometheus coleta pela data-network.
 * Não é alcançável pelo navegador: o Nginx responde 404 para /api/metrics e /metrics.
 */
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)

    return response.end(await register.metrics())
}
