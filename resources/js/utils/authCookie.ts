/**
 * O JWT vive SÓ no cookie auth_token (nada de localStorage/sessionStorage).
 * O navegador manda o cookie sozinho em toda requisição (withCredentials) e no handshake do Socket.IO.
 */
const COOKIE_NAME = "auth_token"

export const saveAuthCookie = (token: string, expiresIn: number): void => {
    document.cookie = `${COOKIE_NAME}=${token}; path=/; max-age=${expiresIn}; SameSite=Strict`
}

export const clearAuthCookie = (): void => {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Strict`
}

export const redirectToLogin = (): void => {
    clearAuthCookie()
    window.location.href = "/login"
}
