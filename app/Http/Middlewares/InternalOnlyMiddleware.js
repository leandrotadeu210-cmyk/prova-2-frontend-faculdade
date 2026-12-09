/**
 * Rotas internas (/metrics): só quem fala direto com o nodeweb pela rede interna (o Prometheus).
 * Tudo que passa pelo Nginx chega com X-Forwarded-For; isso recebe 404, como se a rota não existisse.
 */
export default function InternalOnlyMiddleware(request, response, next) {
    if (request.headers['x-forwarded-for']) {
        return response.status(404).json({ error: 'Rota não encontrada' })
    }

    return next()
}
