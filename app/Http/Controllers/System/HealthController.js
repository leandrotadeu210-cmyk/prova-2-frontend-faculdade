/** GET /health: usado pelo healthcheck do container */
export default function HealthController(request, response) {
    return response.json({ status: 'ok' })
}
