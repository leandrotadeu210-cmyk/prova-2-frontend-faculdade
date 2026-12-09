import AuthService from '../../Services/AuthService.js'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token, distingue token ausente, inválido e expirado (sempre 401)
 * e coloca o id do token em request.userId (é daí que as rotas /me tiram o usuário).
 */
export default function AuthMiddleware(request, response, next) {
    try {
        const { id, name } = AuthService.verify(request.cookies?.auth_token)

        request.userId = id
        request.userName = name

        return next()
    } catch (error) {
        return response.status(error.status ?? 401).json({ error: error.message })
    }
}
