import { httpRequests, httpDuration } from '../../../utils/metrics.js'

/**
 * Mede cada requisição (método, rota e status). O label "route" é o PADRÃO da rota (/courses/:id),
 * nunca a URL com o id: cada valor novo de label vira uma série nova no Prometheus.
 */
export default function MetricsMiddleware(request, response, next) {
    const stopTimer = httpDuration.startTimer()

    response.on('finish', () => {
        const route = request.route ? `${request.baseUrl}${request.route.path}` : 'nao_encontrada'
        const labels = { method: request.method, route, status: String(response.statusCode) }

        httpRequests.inc(labels)
        stopTimer(labels)
    })

    return next()
}
