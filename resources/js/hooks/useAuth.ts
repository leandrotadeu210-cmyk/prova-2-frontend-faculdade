import { useEffect } from "react"
import { useAxios } from "./useAxios"
import type { Me } from "../types/models"
import { redirectToLogin } from "../utils/authCookie"

/**
 * "Sem token, sem tela": toda view (menos o login) pergunta ao servidor quem é o usuário (GET /me).
 * Sem cookie, cookie inválido ou expirado: volta ao login.
 */
export function useAuth() {
    const { data: me, error, isLoading, refetch } = useAxios<Me>("/me")

    useEffect(() => {
        if (!error) {
            return
        }

        redirectToLogin()
    }, [error])

    return { me, isLoading, refetch }
}
