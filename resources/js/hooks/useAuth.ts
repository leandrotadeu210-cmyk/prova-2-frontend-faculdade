import { useAxios } from "./useAxios"
import type { Me } from "../types/models"

/**
 * "Sem token, sem tela": toda view (menos o login) pergunta ao servidor quem é o usuário (GET /me).
 * Sem cookie, cookie inválido ou expirado (401): o interceptor do _clientApi apaga o cookie e volta ao login.
 * Qualquer outro erro (servidor fora do ar, 500): a tela mostra a mensagem e deixa tentar de novo.
 */
export function useAuth() {
    const { data: me, error, isLoading, refetch } = useAxios<Me>("/me")

    return { me, error, isLoading, refetch }
}
