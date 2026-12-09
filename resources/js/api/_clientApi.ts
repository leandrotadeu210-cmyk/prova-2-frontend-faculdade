import axios, { isAxiosError } from "axios"
import { redirectToLogin } from "../utils/authCookie"

/**
 * O ÚNICO cliente HTTP do frontend.
 * baseURL "/api": o Nginx tira o prefixo e repassa ao Node.
 * withCredentials: o navegador manda o cookie auth_token sozinho (sem cabeçalho Authorization à mão).
 */
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
})

/** Todo 401 (token ausente, inválido ou expirado) apaga o cookie e volta ao login */
clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const isUnauthorized = isAxiosError(error) && error.response?.status === 401
        const isLoginPage = window.location.pathname.startsWith("/login")

        if (isUnauthorized && !isLoginPage) {
            redirectToLogin()
        }

        return Promise.reject(error)
    }
)

export default clientApi
