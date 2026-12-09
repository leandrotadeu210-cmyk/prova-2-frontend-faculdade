import AuthService from '../../Services/AuthService.js'

/** Lê o cabeçalho Cookie e deixa os valores em request.cookies */
export default function ParseCookiesMiddleware(request, response, next) {
    request.cookies = AuthService.parseCookies(request.headers.cookie)

    return next()
}
