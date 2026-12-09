/**
 * Erro de regra de negócio com o status HTTP certo. O Service lança; o Controller só repassa.
 */
export default class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

/** Resposta padrão de erro dos Controllers: HttpError vira o status dele; o resto vira 500 */
export const respondError = (response, error) => {
    if (error instanceof HttpError) {
        return response.status(error.status).json({ error: error.message })
    }

    console.error(error)

    return response.status(500).json({ error: 'Erro interno do servidor' })
}
